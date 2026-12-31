// Staff admin panel: /admin (page) and /admin/api/* (JSON). Staff-only.
// - Login: email + password (scrypt); rate limited per IP and per email.
// - Session cookie: random id, HttpOnly, SameSite=Strict, Secure on HTTPS, Path=/admin; idle 1 h, max 8 h.
// - Changes need same-origin requests with the X-Requested-With header (CSRF protection).
// - Optional ADMIN_ALLOWED_IPS="1.2.3.4,5.6.7.8": everyone else gets a 404.
// - Every change and every lead view is written to data/audit.jsonl with the staff member's email.
import express from "express";
import path from "node:path";
import { ROOT } from "./config.js";
import { listTenants, getTenant } from "./tenants.js";
import { allow } from "./ratelimit.js";
import { checkLogin, createSession, getSession, endSession, hasStaff, POLICY } from "./staff.js";
import { checkLeadDb } from "./tenant-db.js";
import { InputError, audit, quickRegister, updateTenantSettings, setTenantStatus, rotateKey, deleteTenant, requestCrawl, tenantSummary, tenantDetails, tenantLeads } from "./tenant-admin.js";
import { log } from "./log.js";

const COOKIE = "mg_admin";
const ADMIN_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

function readCookie(req, name) {
  for (const part of String(req.headers.cookie || "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return "";
}

function setCookie(req, res, value, maxAgeSec) {
  const secure = req.secure || process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.append("Set-Cookie", `${COOKIE}=${encodeURIComponent(value)}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secure}`);
}

/** False when ADMIN_ALLOWED_IPS is set and this client isn't on it (the panel then doesn't exist for them). */
const allowedIpList = () => String(process.env.ADMIN_ALLOWED_IPS || "").split(",").map((s) => s.trim()).filter(Boolean);
export function adminIpAllowed(req) {
  const allowedIps = allowedIpList();
  return !allowedIps.length || allowedIps.includes(req.ip);
}

export function adminRouter() {
  const r = express.Router();

  r.use((req, res, next) => {
    if (!adminIpAllowed(req)) return res.status(404).json({ error: "Not found." });
    res.set({ "Content-Security-Policy": ADMIN_CSP, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" });
    next();
  });

  r.use("/assets", express.static(path.join(ROOT, "public", "admin"), { index: false, maxAge: 0 }));
  r.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(ROOT, "public", "admin", "index.html")));

  const api = express.Router();
  api.use(express.json({ limit: "64kb" }));
  // CSRF: state-changing requests must be same-origin and carry a header a cross-site form can't set.
  api.use((req, res, next) => {
    if (req.method === "GET") return next();
    const origin = req.get("origin");
    const self = `${req.protocol}://${req.get("host")}`;
    if (req.get("x-requested-with") !== "monogram-admin" || (origin && origin !== self)) return res.status(403).json({ error: "Request refused." });
    next();
  });

  api.get("/me", (req, res) => {
    const s = getSession(readCookie(req, COOKIE));
    res.json({ signedIn: Boolean(s), email: s?.email || null, setupNeeded: !hasStaff() });
  });

  // The sign-in and security rules, shown on the "Terms and conditions" page (readable before sign-in).
  api.get("/policy", (req, res) => {
    res.json({ ...POLICY, ipAllowList: allowedIpList().length > 0 });
  });

  api.post("/login", async (req, res) => {
    if (!hasStaff()) return res.status(503).json({ error: "No staff accounts yet. On the server run: node admin.js staff:add you@example.com" });
    const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 200);
    const win = POLICY.attemptWindowMin * 60_000;
    if (!allow(`admin-login-ip:${req.ip}`, POLICY.attemptsPerIp, win) || !allow(`admin-login-email:${email}`, POLICY.attemptsPerEmail, win)) {
      return res.status(429).json({ error: `Too many sign-in attempts. Try again in ${POLICY.attemptWindowMin} minutes.` });
    }
    const who = await checkLogin(email, req.body?.password);
    if (!who) {
      log.warn("admin login failed", { email, ip: req.ip });
      return res.status(401).json({ error: "Wrong email or password." });
    }
    const sid = createSession(who);
    setCookie(req, res, sid, POLICY.maxSessionHours * 3600);
    await audit(who, "admin:login", null, { ip: req.ip });
    res.json({ ok: true, email: who });
  });

  api.post("/logout", (req, res) => {
    endSession(readCookie(req, COOKIE));
    setCookie(req, res, "", 0);
    res.json({ ok: true });
  });

  // Everything below needs a signed-in staff member.
  api.use((req, res, next) => {
    const s = getSession(readCookie(req, COOKIE));
    if (!s) return res.status(401).json({ error: "Please sign in." });
    req.staff = s.email;
    next();
  });

  const wrap = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      if (e instanceof InputError) return res.status(422).json({ error: e.message, field: e.field || null });
      log.error("admin action failed", { staff: req.staff, path: req.path, error: e.message });
      res.status(500).json({ error: e.message.startsWith("Tenant \"") ? e.message : "Something went wrong. Check the server log." });
    }
  };
  const found = (res, d) => (d ? res.json(d) : res.status(404).json({ error: "Unknown tenant." }));

  api.get("/tenants", wrap(async (req, res) => res.json({ tenants: listTenants().map(tenantSummary) })));
  api.post("/tenants", wrap(async (req, res) => res.status(201).json(await quickRegister(req.body || {}, req.staff))));
  api.get("/tenants/:id", wrap(async (req, res) => found(res, tenantDetails(req.params.id))));
  api.put("/tenants/:id", wrap(async (req, res) => found(res, await updateTenantSettings(req.params.id, req.body || {}, req.staff))));
  api.post("/tenants/:id/pause", wrap(async (req, res) => found(res, await setTenantStatus(req.params.id, "paused", req.staff))));
  api.post("/tenants/:id/resume", wrap(async (req, res) => found(res, await setTenantStatus(req.params.id, "active", req.staff))));
  api.delete("/tenants/:id", wrap(async (req, res) => res.json(await deleteTenant(req.params.id, req.body?.confirm, req.staff))));
  api.post("/tenants/:id/rotate-key", wrap(async (req, res) => found(res, await rotateKey(req.params.id, req.staff))));
  api.post("/tenants/:id/crawl", wrap(async (req, res) => { await requestCrawl(req.params.id, req.staff); found(res, tenantDetails(req.params.id)); }));
  api.post("/tenants/:id/db-check", wrap(async (req, res) => {
    const t = getTenant(req.params.id);
    if (!t) return res.status(404).json({ error: "Not found" });
    await audit(req.staff, "leads:db-check", t.id);
    res.json(await checkLeadDb(t));
  }));
  api.get("/tenants/:id/leads", wrap(async (req, res) => {
    if (!tenantDetails(req.params.id)) return res.status(404).json({ error: "Unknown tenant." });
    await audit(req.staff, "leads:view", req.params.id);
    res.json({ leads: tenantLeads(req.params.id) });
  }));

  r.use("/api", api);
  return r;
}
