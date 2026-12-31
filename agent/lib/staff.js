// Staff accounts for the admin panel: email + scrypt-hashed password, and server-side sessions.
// The admin account comes from .env (ADMIN_EMAIL, ADMIN_PASSWORD) and is synced on every server start
// (syncEnvAdmin). Extra accounts can still be added with: node admin.js staff:add <email>
import crypto from "node:crypto";
import { platformPath, readJson, withFileLock, writeJsonAtomic } from "./store.js";

const FILE = () => platformPath("staff.json");
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export const isEmail = (v) => typeof v === "string" && EMAIL.test(v);

/** Sign-in and session rules. The admin API enforces these and the Terms page shows the same numbers. */
export const POLICY = Object.freeze({
  minPasswordLength: 6,
  attemptsPerEmail: 5,
  attemptsPerIp: 10,
  attemptWindowMin: 15,
  idleTimeoutMin: 60,
  maxSessionHours: 8,
});

function scrypt(password, salt) {
  return new Promise((resolve, reject) =>
    crypto.scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, key) => (e ? reject(e) : resolve(key))),
  );
}

export function listStaff() {
  return Object.values(readJson(FILE(), { staff: {} }).staff).map(({ email, createdAt, fromEnv }) => ({ email, createdAt, fromEnv: Boolean(fromEnv) }));
}

export function hasStaff() {
  return listStaff().length > 0;
}

export async function addStaff(email, password, { fromEnv = false } = {}) {
  email = String(email).trim().toLowerCase();
  if (!isEmail(email)) throw new Error("Enter a valid email address.");
  if (typeof password !== "string" || password.length < POLICY.minPasswordLength) throw new Error(`The password must be at least ${POLICY.minPasswordLength} characters.`);
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt);
  await withFileLock(FILE(), async () => {
    const data = readJson(FILE(), { staff: {} });
    data.staff[email] = { email, salt: salt.toString("base64"), hash: hash.toString("base64"), createdAt: data.staff[email]?.createdAt || new Date().toISOString(), ...(fromEnv ? { fromEnv: true } : {}) };
    if (fromEnv) for (const [k, r] of Object.entries(data.staff)) if (k !== email && r.fromEnv) delete data.staff[k]; // ADMIN_EMAIL changed: the old .env admin loses access
    await writeJsonAtomic(FILE(), data);
  });
  return { email };
}

export async function removeStaff(email) {
  await withFileLock(FILE(), async () => {
    const data = readJson(FILE(), { staff: {} });
    delete data.staff[String(email).trim().toLowerCase()];
    await writeJsonAtomic(FILE(), data);
  });
}

/**
 * Makes the .env admin (ADMIN_EMAIL + ADMIN_PASSWORD) a staff account with exactly that password.
 * Called at server start, so editing .env and restarting changes the admin login. The password is only
 * ever stored as a scrypt hash. Returns { status: "unset" | "ok" | "unchanged" | "error", email, error }.
 */
export async function syncEnvAdmin(env = process.env) {
  const email = String(env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = env.ADMIN_PASSWORD ?? "";
  if (!email && !password) return { status: "unset" };
  if (!email || !password) return { status: "error", email, error: "Set both ADMIN_EMAIL and ADMIN_PASSWORD in .env." };
  if (!isEmail(email)) return { status: "error", email, error: "ADMIN_EMAIL is not a valid email address." };
  if (password.length < POLICY.minPasswordLength) return { status: "error", email, error: `ADMIN_PASSWORD must be at least ${POLICY.minPasswordLength} characters (it has ${password.length}). The admin login was not changed.` };
  const rec = readJson(FILE(), { staff: {} }).staff[email];
  if (rec?.fromEnv && (await checkLogin(email, password))) return { status: "unchanged", email };
  await addStaff(email, password, { fromEnv: true });
  return { status: "ok", email };
}

const DUMMY_SALT = crypto.randomBytes(16);

/** The staff email when the password is right, else null. Constant work either way (no hint whether the email exists). */
export async function checkLogin(email, password) {
  const rec = readJson(FILE(), { staff: {} }).staff[String(email || "").trim().toLowerCase()];
  const got = await scrypt(String(password || ""), rec ? Buffer.from(rec.salt, "base64") : DUMMY_SALT);
  const want = rec ? Buffer.from(rec.hash, "base64") : crypto.randomBytes(64);
  return crypto.timingSafeEqual(got, want) && rec ? rec.email : null;
}

// ---- sessions (in memory: a restart signs staff out) ----
const sessions = new Map(); // sid -> { email, createdAt, lastAt }
const IDLE_MS = POLICY.idleTimeoutMin * 60_000;
const MAX_MS = POLICY.maxSessionHours * 3600_000;

export function createSession(email) {
  const sid = crypto.randomBytes(32).toString("base64url");
  sessions.set(sid, { email, createdAt: Date.now(), lastAt: Date.now() });
  return sid;
}

export function getSession(sid) {
  if (typeof sid !== "string" || !sid) return null;
  const s = sessions.get(sid);
  if (!s) return null;
  const now = Date.now();
  if (now - s.lastAt > IDLE_MS || now - s.createdAt > MAX_MS || !readJson(FILE(), { staff: {} }).staff[s.email]) {
    sessions.delete(sid);
    return null;
  }
  s.lastAt = now;
  return s;
}

export function endSession(sid) {
  sessions.delete(sid);
}

setInterval(() => { for (const sid of sessions.keys()) getSession(sid); }, 10 * 60_000).unref();
