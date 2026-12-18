// Chat API + widget host.  Start: node server.js
import "./env.js";
import express from "express";
import fs from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { loadSite, loadPinned, search } from "./retrieve.js";
import { instructions } from "./persona.js";
import { normalizePhone, sendOtp, verifyOtp, saveLead } from "./otp.js";
import { checkChatToken, tokenSecretConfigured } from "./chat-token.js";

const PORT = Number(process.env.PORT || 8787);
const MODEL = process.env.CHAT_MODEL || "claude-opus-5-5";
const EFFORT = process.env.CHAT_EFFORT || "low"; // chat answers are short; low keeps it fast
const ALLOW_LOCALHOST = process.env.ALLOW_LOCALHOST === "1";
const sites = JSON.parse(fs.readFileSync(new URL("./sites.json", import.meta.url), "utf8"));
const client = new Anthropic(); // reads ANTHROPIC_API_KEY

const app = express();
app.set("trust proxy", true);
app.use(express.json({ limit: "256kb" })); // a 20-question chat sends its whole history
app.use(express.static(new URL("./public/", import.meta.url).pathname, { maxAge: "1h" }));

// --- per-site origin check (CORS) ---
function originAllowed(site, origin) {
  if (!origin) return false;
  if (ALLOW_LOCALHOST && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return (site.allowedOrigins || []).includes(origin);
}

// --- per-session question counter (sessions idle 2 hours are forgotten) ---
const sessions = new Map();
setInterval(() => { const now = Date.now(); for (const [k, v] of sessions) if (now - v.t > 2 * 3600_000) sessions.delete(k); }, 15 * 60_000).unref();

// --- simple in-memory rate limit: 20 messages / minute / IP ---
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 20;
}
setInterval(() => hits.clear(), 10 * 60_000).unref();

app.use("/api", (req, res, next) => {
  if (req.method !== "OPTIONS") return next();
  const site = sites[req.query.site];
  if (site && originAllowed(site, req.get("origin"))) {
    res.set({ "Access-Control-Allow-Origin": req.get("origin"), "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
  }
  res.sendStatus(204);
});

app.post("/api/chat", async (req, res) => {
  const siteId = req.query.site;
  const site = sites[siteId];
  const origin = req.get("origin");
  if (!site) return res.status(404).json({ error: "unknown site" });
  if (!originAllowed(site, origin)) return res.status(403).json({ error: "origin not allowed" });
  res.set({ "Access-Control-Allow-Origin": origin, Vary: "Origin" });
  if (rateLimited(req.ip)) return res.status(429).json({ error: "Too many messages. Please wait a minute." });

  // Sites with requireVerification answer only visitors who verified their number on the website
  // (public/api/chat.php issues the signed token), so the sign-in step can't be skipped.
  let verified = null;
  if (site.requireVerification) {
    if (!tokenSecretConfigured && !site.verifyUrl) {
      console.error(`chat refused for ${siteId}: requireVerification needs CHAT_TOKEN_SECRET or verifyUrl in sites.json`);
      return res.status(503).json({ error: "Chat verification is not configured yet." });
    }
    verified = await checkChatToken(req.body?.token, site.verifyUrl);
    if (verified === "unavailable") return res.status(503).json({ error: "Sorry, the chat is briefly unavailable. Please try again in a moment." });
    if (!verified) return res.status(401).json({ error: "verify" });
  }

  // Validate the conversation: alternating user/assistant text, ending with the user.
  // Session limit: count this visitor's questions on the server (by session id and IP), not only from what the browser sends.
  const maxQ = site.maxMessages ?? 10, askAt = site.askContactAt ?? 8;
  const sid = `${siteId}:${String(req.body?.sessionId || "").slice(0, 64)}:${req.ip}`;
  const userCount = Array.isArray(req.body?.messages) ? req.body.messages.filter((m) => m?.role === "user").length : 0;
  const turn = Math.max((sessions.get(sid)?.n || 0) + 1, userCount);
  if (turn > maxQ) return res.status(429).json({ error: "limit", limit: maxQ });
  sessions.set(sid, { n: turn, t: Date.now() });

  const raw = Array.isArray(req.body?.messages) ? req.body.messages.slice(-12) : [];
  const messages = raw
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages.at(-1).role !== "user") return res.status(400).json({ error: "bad messages" });

  let entry;
  try {
    entry = loadSite(siteId);
  } catch {
    return res.status(503).json({ error: "This site has not been crawled yet." });
  }

  const lead = verified
    ? { name: String(verified.n || "").slice(0, 80), verified: true, declined: false }
    : req.body?.lead && typeof req.body.lead === "object" ? { name: String(req.body.lead.name || ""), verified: !!req.body.lead.verified, declined: !!req.body.lead.declined } : null;
  const system = [{ type: "text", text: instructions(site, lead, { turn, maxQ, askAt }) }];
  const pinned = loadPinned(siteId).text;
  if (entry.mode === "full" && entry.fullText) {
    system.unshift({ type: "text", text: `<website_content crawled="${entry.crawledAt}">\n${entry.fullText}\n</website_content>`, cache_control: { type: "ephemeral" } });
  }
  if (pinned) system.unshift({ type: "text", text: `<core_knowledge note="Always true, verified by ${site.name}. Prefer it over crawled pages if they disagree.">\n${pinned}\n</core_knowledge>`, cache_control: { type: "ephemeral" } });
  if (entry.mode !== "full") {
    // (persona varies with lead state; search-mode context goes in the user turn)
    const recentUser = messages.filter((m) => m.role === "user").slice(-2).map((m) => m.content).join(" ");
    const hits = search(entry, recentUser);
    const ctx = hits.map((c) => `<page url="${c.url}" title="${c.title}">\n${c.text}\n</page>`).join("\n\n") || "(no matching content found)";
    const last = messages.at(-1);
    last.content = `<website_content>\n${ctx}\n</website_content>\n\nVisitor's question: ${last.content}`;
  }

  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", "X-Accel-Buffering": "no" });
  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 4000,
    system,
    messages,
    output_config: { effort: EFFORT },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // if a safety classifier declines, retry on a fallback model
  });
  res.on("close", () => { if (!res.writableEnded) stream.abort(); }); // visitor closed the page

  try {
    for await (const ev of stream) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") send({ t: ev.delta.text });
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") send({ t: "\n\nSorry, I can't help with that one. Please reach out through our contact page." });
    if (process.env.LOG_USAGE === "1") console.log(siteId, final.usage);
    send({ done: true });
  } catch (err) {
    if (!res.writableEnded) {
      console.error("chat error:", err?.status || "", err?.message);
      send({ error: "Sorry, something went wrong. Please try again in a moment." });
    }
  }
  res.end();
});

// --- WhatsApp OTP lead capture ---
function guard(req, res) {
  const site = sites[req.query.site];
  const origin = req.get("origin");
  if (!site) { res.status(404).json({ error: "unknown site" }); return null; }
  if (!originAllowed(site, origin)) { res.status(403).json({ error: "origin not allowed" }); return null; }
  res.set({ "Access-Control-Allow-Origin": origin, Vary: "Origin" });
  if (rateLimited("otp:" + req.ip)) { res.status(429).json({ error: "Too many attempts. Please wait a minute." }); return null; }
  return site;
}

app.post("/api/otp/send", async (req, res) => {
  if (!guard(req, res)) return;
  const name = String(req.body?.name || "").trim().slice(0, 80);
  const phone = normalizePhone(req.body?.phone);
  if (name.length < 2) return res.status(400).json({ error: "Please enter your name." });
  if (!phone) return res.status(400).json({ error: "Please enter a valid mobile number." });
  if (req.body?.consent !== true) return res.status(400).json({ error: "Please tick the consent box." });
  try {
    const r = await sendOtp({ phone, name, siteId: req.query.site });
    res.status(r.ok ? 200 : 429).json(r.ok ? { ok: true, phone: `+${phone}` } : { error: r.error });
  } catch (e) {
    console.error("otp send failed:", e.message);
    res.status(502).json({ error: "Couldn't send the WhatsApp code right now. Please try again shortly." });
  }
});

app.post("/api/otp/verify", async (req, res) => {
  if (!guard(req, res)) return;
  const phone = normalizePhone(req.body?.phone);
  if (!phone) return res.status(400).json({ error: "Please enter a valid mobile number." });
  try {
    const r = await verifyOtp({ phone, code: req.body?.code });
    if (!r.ok) return res.status(400).json({ error: r.error });
    const convo = Array.isArray(req.body?.messages) ? req.body.messages.filter((m) => m.role === "user" && typeof m.content === "string").map((m) => m.content.slice(0, 500)).slice(-6) : [];
    await saveLead({ siteId: r.siteId, name: r.name, phone, page: String(req.body?.page || "").slice(0, 300), questions: convo });
    res.json({ ok: true, name: r.name });
  } catch (e) {
    console.error("otp verify failed:", e.message);
    res.status(502).json({ error: "Couldn't check the code right now. Please try again." });
  }
});

app.get("/health", (_, res) => res.json({ ok: true }));
app.listen(PORT, () => console.log(`Chatbot API on http://localhost:${PORT}  (model ${MODEL})`));
