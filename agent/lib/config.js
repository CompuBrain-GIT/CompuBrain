// Paths and platform-wide settings. Everything tenant-specific lives under data/ (registry: data/tenants.json) and knowledge/.
import "../env.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, "data"));
export const TENANTS_FILE = path.resolve(process.env.TENANTS_FILE || path.join(DATA_DIR, "tenants.json"));
export const KNOWLEDGE_DIR = path.resolve(process.env.KNOWLEDGE_DIR || path.join(ROOT, "knowledge"));

// Public address of this backend (the "Monogram URL" in the tenant embed code).
export const PUBLIC_URL = (process.env.PUBLIC_URL || "https://agent.compubrain.net.in").replace(/\/+$/, "");

export const IS_PRODUCTION = process.env.NODE_ENV === "production";

/**
 * The platform master key (MONOGRAM_MASTER_KEY, 32+ random bytes as hex or base64). Every per-tenant key is
 * derived from it (token signing, OTP hashing, secrets encryption). There is deliberately no fallback:
 * without it the server refuses to start rather than run with a guessable key.
 */
export function masterKey() {
  const raw = (process.env.MONOGRAM_MASTER_KEY || "").trim();
  if (!raw) throw new Error("MONOGRAM_MASTER_KEY is not set. Generate one with: node admin.js keygen");
  const buf = /^[0-9a-f]+$/i.test(raw) && raw.length % 2 === 0 ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
  if (buf.length < 32) throw new Error("MONOGRAM_MASTER_KEY must be at least 32 random bytes (64 hex characters).");
  return buf;
}

/**
 * True when this file is the program being run (node server.js, or pm2 start server.js), false when a test
 * imports it. pm2 starts scripts through its own wrapper, so argv[1] is pm2's file; it names the real
 * script in pm_exec_path instead.
 */
export function isEntryPoint(metaUrl) {
  const self = fileURLToPath(metaUrl);
  return [process.argv[1], process.env.pm_exec_path].some((p) => p && path.resolve(p) === self);
}
