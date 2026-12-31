// Monogram chat backend (multi-tenant). Start: node server.js
//
// Tenant endpoints (the widget gets them from the embed code: tenantKey + monogramUrl):
//   GET  /v1/t/<publicKey>/config        widget settings
//   POST /v1/t/<publicKey>/otp/send      { name, phone, consent: true, page?, recaptchaToken? }
//   POST /v1/t/<publicKey>/otp/verify    { phone, code }  → { token, expiresAt, name }
//   POST /v1/t/<publicKey>/chat          { message, conversationId?, token?, page?, declined? }  → SSE stream
// Every request must carry a public key AND come from one of that tenant's allowed origins.
import "./env.js";
import express from "express";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { masterKey, ROOT, PUBLIC_URL, isEntryPoint } from "./lib/config.js";
import { resolveRequest, publicConfig, originOf, listTenants } from "./lib/tenants.js";
import { allow, retryAfter } from "./lib/ratelimit.js";
import { normalizePhone, sendOtp, verifyOtp, OtpError } from "./lib/otp.js";
import { issueToken, verifyToken } from "./lib/tokens.js";
import { upsertLead, getLead } from "./lib/leads.js";
import { notifyTeam } from "./lib/notify.js";
import { sendInquiry } from "./lib/digidend.js";
import { writeLeadEvent } from "./lib/tenant-db.js";
import { searchDirectory } from "./lib/directory.js";
import { getOrCreateConversation, recordExchange } from "./lib/conversations.js";
import { recordUsage, quotaProblem, flushUsage } from "./lib/usage.js";
import { recaptchaProblem } from "./lib/recaptcha.js";
import { buildPrompt } from "./lib/prompt.js";
import { log, maskPhone } from "./lib/log.js";
import { syncEnvAdmin } from "./lib/staff.js";
import { adminRouter, adminIpAllowed } from "./lib/admin-api.js";

const LEAD_MARK = /\n?\[\[LEAD_FORM\]\]\s*$/;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const clean = (v, max) => (typeof v === "string" ? v.replace(CONTROL, "").trim().slice(0, max) : "");

function parseTrustProxy(v) {
  if (v === undefined || v === "") return "loopback";
  if (v === "false" || v === "0") return false;
  if (/^\d+$/.test(v)) return Number(v);
  return v; // "loopback", an IP, a subnet, or a comma-separated list
}

function securityHeaders(req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  });
  if (req.secure) res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
}

function corsFor(res, origin) {
  res.set({
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  });
}

export function createApp({ anthropic = new Anthropic(), now = () => Date.now() } = {}) {
  masterKey(); // refuse to start without the master key
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", parseTrustProxy(process.env.TRUST_PROXY));
  app.use(securityHeaders);

  // Widget script and logo: public, cacheable for 5 minutes, loadable from any site.
  app.use(
    "/v1",
    express.static(path.join(ROOT, "public", "v1"), {
      maxAge: "5m",
      setHeaders: (res, file) => {
        res.set({ "Cross-Origin-Resource-Policy": "cross-origin", "Content-Security-Policy": "default-src 'none'" });
        // Web fonts are fetched in CORS mode by the tenant's page; they're public and immutable.
        if (file.endsWith(".woff2")) res.set({ "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=31536000, immutable" });
      },
    }),
  );
  // https://agent.compubrain.net.in opens the admin panel (same rule as /admin: hidden from IPs not allowed).
  app.get("/", (req, res) => (adminIpAllowed(req) ? res.redirect(302, "/admin") : res.status(404).json({ error: "Not found." })));
  app.get("/bot", (req, res) =>
    res.type("text/plain").send(`MonogramBot crawls a website only when that website's owner has added it to the ${PUBLIC_URL} assistant platform, respects robots.txt (user-agent token "MonogramBot") and paces its requests.`),
  );
  app.get("/health", (req, res) => res.json({ ok: true }));
  app.use("/admin", adminRouter()); // staff panel: register tenants and get their embed code

  // ---------- tenant API ----------
  const t = express.Router({ mergeParams: true });
  t.use((req, res, next) => {
    // Browsers omit Origin only on same-origin GETs (a page served by this backend itself);
    // that origin is this backend's own, which is never in a real tenant's allowed list.
    const origin = req.get("origin") || (req.method === "GET" && req.get("sec-fetch-site") === "same-origin" ? `${req.protocol}://${req.get("host")}` : undefined);
    const r = resolveRequest(req.params.key, origin);
    if (r.error === 403) return res.status(403).json({ error: "This website is not allowed to use this assistant." });
    corsFor(res, origin);
    res.set("Cache-Control", "no-store");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    if (r.error === 423) return res.status(423).json({ error: "paused", message: "The assistant is unavailable right now." });
    req.tenant = r.tenant;
    req.clientIp = req.ip || "unknown";
    next();
  });
  t.use(express.json({ limit: "16kb" }));

  t.get("/config", (req, res) => {
    const tenant = req.tenant;
    const claimed = typeof req.query.tenantUrl === "string" ? originOf(req.query.tenantUrl) : "";
    if (req.query.tenantUrl !== undefined && !tenant.allowedOrigins.includes(claimed)) {
      return res.status(403).json({ error: "tenantUrl in the embed code does not match this assistant's website." });
    }
    res.set("Cache-Control", "private, max-age=60");
    res.json(publicConfig(tenant));
  });

  // Site Directory tab: search the tenant's own pages.
  t.get("/search", (req, res) => {
    if (!allow(`search:${req.tenant.id}:${req.clientIp}`, 120, 60_000)) return res.status(429).json({ error: "Please wait a moment." });
    res.set("Cache-Control", "private, max-age=60");
    res.json(searchDirectory(req.tenant.id, clean(req.query.q, 200)));
  });

  t.post("/otp/send", async (req, res) => {
    const tenant = req.tenant;
    if (tenant.visitor.mode === "open") return res.status(400).json({ error: "This assistant doesn't use sign-in." });
    const name = clean(req.body?.name, 80).replace(/\s+/g, " ");
    const phone = normalizePhone(req.body?.phone, tenant.visitor.defaultCountryCode);
    // Same rule and wording as compubrain.com's sign-in (src/lib/validation.ts checkName).
    if (!name) return res.status(422).json({ error: "Enter your name.", fields: { name: true } });
    if (name.length < 2 || name.length > 60 || !/^\p{L}[\p{L}\p{M} .'-]*$/u.test(name)) return res.status(422).json({ error: "Enter your full name (letters only).", fields: { name: true } });
    if (!phone) return res.status(422).json({ error: "Please enter a valid mobile number.", fields: { phone: true } });
    if (req.body?.consent !== true) return res.status(422).json({ error: "Please tick the box so we're allowed to contact you.", fields: { consent: true } });
    if (req.body?.website) return res.json({ ok: true, expiresIn: tenant.visitor.otpTtlSeconds, resendIn: 30 }); // honeypot
    const captcha = await recaptchaProblem(tenant, req.body?.recaptchaToken, req.clientIp);
    if (captcha) return res.status(captcha === "low_score" ? 403 : 400).json({ error: "Please try again.", recaptcha: captcha });
    try {
      const r = await sendOtp(tenant, { phone, ip: req.clientIp });
      recordUsage(tenant.id, { otpSent: 1 });
      const page = clean(req.body?.page, 300) || tenant.tenantUrl;
      const lead = await upsertLead(tenant.id, { phone, name, page, consentVersion: tenant.visitor.consentVersion, ip: req.clientIp });
      notifyTeam(tenant, "UNVERIFIED", { name, phone, page, message: "This inquiry came from the chatbot." }).catch(() => {});
      writeLeadEvent(tenant, { type: "unverified", name, phone: `+${phone}`, page, ip: req.clientIp });
      sendInquiry(tenant, "UNVERIFIED", lead); // every inquiry also goes to Digidend, as compubrain.com's forms do
      log.info("otp sent", { tenant: tenant.id, phone: maskPhone(phone), lead: lead.id });
      res.json({ ok: true, phone: `+${phone}`, ...r });
    } catch (e) {
      if (e instanceof OtpError) {
        if (e.extra.retryAfter) res.set("Retry-After", String(e.extra.retryAfter));
        return res.status(e.status).json({ error: e.message, ...e.extra });
      }
      log.error("otp send failed", { tenant: tenant.id, phone: maskPhone(phone), error: e.message });
      res.status(502).json({ error: "We couldn't send the WhatsApp code right now. Check the number is on WhatsApp and try again." });
    }
  });

  t.post("/otp/verify", async (req, res) => {
    const tenant = req.tenant;
    if (tenant.visitor.mode === "open") return res.status(400).json({ error: "This assistant doesn't use sign-in." });
    const phone = normalizePhone(req.body?.phone, tenant.visitor.defaultCountryCode);
    if (!phone) return res.status(422).json({ error: "Please enter a valid mobile number." });
    if (!allow(`otp-verify-ip:${tenant.id}:${req.clientIp}`, 30, 3600_000)) return res.status(429).json({ error: "Too many attempts. Please try again later." });
    try {
      verifyOtp(tenant, { phone, code: req.body?.code });
    } catch (e) {
      if (e instanceof OtpError) return res.status(e.status).json({ error: e.message, ...e.extra });
      throw e;
    }
    const lead = await upsertLead(tenant.id, { phone, verified: true, ip: req.clientIp });
    notifyTeam(tenant, "VERIFIED", { name: lead.name, phone, page: lead.page, message: "This inquiry came from the chatbot." }).catch(() => {});
    writeLeadEvent(tenant, { type: "verified", name: lead.name, phone: `+${phone}`, page: lead.page, ip: req.clientIp });
    sendInquiry(tenant, "VERIFIED", lead);
    const { token, expiresAt } = issueToken(tenant, { leadId: lead.id, name: lead.name }, now());
    log.info("visitor verified", { tenant: tenant.id, lead: lead.id });
    res.json({ ok: true, name: lead.name, token, expiresAt });
  });

  t.post("/chat", async (req, res) => {
    const tenant = req.tenant;
    const question = clean(req.body?.message, 2000);
    if (!question) return res.status(400).json({ error: "Please type a question." });
    if (!chatRateOk(tenant, req, res)) return;

    const claims = req.body?.token ? verifyToken(tenant, req.body.token, now()) : null;
    const lead = claims ? getLead(tenant.id, claims.lid) : null;
    const verified = Boolean(claims && lead?.verified);
    if (tenant.visitor.mode === "required_otp" && !verified) return res.status(401).json({ error: "verify" });

    let convo = getOrCreateConversation(tenant.id, req.body?.conversationId);
    if (convo.leadId && convo.leadId !== (verified ? lead.id : null)) convo = getOrCreateConversation(tenant.id, null);
    if (verified) convo.leadId = lead.id;

    await answer({
      tenant,
      convo,
      question,
      lead: verified ? { name: lead.name, phone: lead.phone, verified: true } : { declined: req.body?.declined === true },
      page: clean(req.body?.page, 300),
      res,
      tokenInvalid: Boolean(req.body?.token && !verified),
    });
  });

  app.use("/v1/t/:key", t);

  app.use((req, res) => res.status(404).json({ error: "Not found." }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON." });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request too large." });
    log.error("unhandled error", { tenant: req.tenant?.id, path: req.path, error: err.message });
    if (!res.headersSent) res.status(500).json({ error: "Something went wrong." });
  });

  function chatRateOk(tenant, req, res) {
    const ip = req.clientIp;
    const minuteKey = `chat-ip:${tenant.id}:${ip}`;
    const dayKey = `chat-ip-day:${tenant.id}:${ip}`;
    if (!allow(minuteKey, 20, 60_000)) {
      res.set("Retry-After", String(retryAfter(minuteKey)));
      res.status(429).json({ error: "Too many messages. Please wait a minute." });
      return false;
    }
    if (!allow(dayKey, tenant.limits.questionsPerIpPerDay, 86_400_000)) {
      res.status(429).json({ error: "You've reached today's question limit. Please contact us directly." });
      return false;
    }
    return true;
  }

  /** Streams one answer. Both routes share it; only the event format differs. */
  async function answer({ tenant, convo, question, lead, page, res, tokenInvalid = false }) {
    const maxQ = tenant.visitor.maxQuestions;
    const quota = quotaProblem(tenant);
    if (quota) {
      log.warn("quota reached", { tenant: tenant.id, reason: quota });
      return res.status(429).json({ error: "The assistant is very busy right now. Please try again later or use our contact page.", contactUrl: tenant.assistant.contactUrl });
    }
    if (convo.busy) return res.status(409).json({ error: "Please wait for the previous answer to finish." });
    const turn = convo.turns + 1;
    if (turn > maxQ) return res.status(429).json({ error: "limit", limit: maxQ });

    const session = { turn, maxQ, askAt: tenant.visitor.askAt, mode: tenant.visitor.mode };
    const { system, messages, hasContent } = buildPrompt(tenant, { history: convo.history, question, lead, session });
    if (!hasContent) return res.status(503).json({ error: "The assistant is still learning about this website. Please try again later." });

    convo.busy = true;
    convo.turns = turn; // counted before streaming so parallel requests can't exceed the limit
    res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", "X-Accel-Buffering": "no" });
    const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
    send({ meta: { conversationId: convo.id, turn, maxQuestions: maxQ, verified: Boolean(lead?.verified), tokenInvalid } });

    const model = tenant.assistant.model || process.env.CHAT_MODEL || "claude-opus-5-5";
    const effort = tenant.assistant.effort || process.env.CHAT_EFFORT || "low";
    let text = "";
    let stream;
    try {
      stream = anthropic.beta.messages.stream({
        model,
        max_tokens: 4000,
        system,
        messages,
        output_config: { effort },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
      res.on("close", () => { if (!res.writableEnded) stream.abort?.(); });
      for await (const ev of stream) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
          text += ev.delta.text;
          send({ t: ev.delta.text });
        }
      }
      const final = await stream.finalMessage();
      if (final.stop_reason === "refusal") {
        const extra = `\n\nSorry, I can't help with that one. Please reach out through our contact page: ${tenant.assistant.contactUrl}`;
        text += extra;
        send({ t: extra });
      }
      const u = final.usage || {};
      const usage = { inputTokens: u.input_tokens || 0, outputTokens: u.output_tokens || 0, cacheReadTokens: u.cache_read_input_tokens || 0, cacheWriteTokens: u.cache_creation_input_tokens || 0 };
      recordUsage(tenant.id, { questions: 1, ...usage });
      const stored = text.replace(LEAD_MARK, "").trim() || "…";
      await recordExchange(convo, { question, answer: stored, page, model, usage }).catch((e) => log.error("transcript write failed", { tenant: tenant.id, error: e.message }));
      if (lead?.verified && lead.phone) writeLeadEvent(tenant, { type: "exchange", phone: `+${lead.phone}`, session: convo.id, question, answer: stored });
      const askLead = tenant.visitor.mode !== "open" && !lead?.verified && (LEAD_MARK.test(text) || turn >= tenant.visitor.askAt);
      send({ done: true, turn, remaining: maxQ - turn, askLead });
    } catch (err) {
      if (!text) convo.turns = turn - 1; // a failed answer doesn't use up a question
      log.error("chat error", { tenant: tenant.id, status: err?.status, error: err?.message });
      if (!res.writableEnded) send({ error: `Sorry, I can't answer right now. Please try again in a moment, or contact us: ${tenant.assistant.contactUrl}` });
    } finally {
      convo.busy = false;
      res.end();
    }
  }

  return app;
}

// ---------- start ----------
if (isEntryPoint(import.meta.url)) {
  const PORT = Number(process.env.PORT || 8787);
  const admin = await syncEnvAdmin(); // admin login from .env (ADMIN_EMAIL / ADMIN_PASSWORD)
  if (admin.status === "error") log.error("admin login from .env not applied", { email: admin.email, error: admin.error });
  else if (admin.status !== "unset") log.info("admin login from .env", { email: admin.email, changed: admin.status === "ok" });
  const app = createApp();
  const server = app.listen(PORT, () => log.info("Monogram backend listening", { port: PORT, tenants: listTenants().length, publicUrl: PUBLIC_URL }));
  const flush = setInterval(() => flushUsage().catch((e) => log.error("usage flush failed", { error: e.message })), 30_000);
  flush.unref();
  const stop = async () => {
    server.close();
    await flushUsage().catch(() => {});
    process.exit(0);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}
