// Per-tenant keys and encrypted per-tenant secrets.
// - deriveKey(): a separate key per tenant and purpose (token signing, OTP hashing, secrets), derived from the
//   master key with HKDF, so one tenant's key never works for another and nothing has to be stored.
// - Secrets (a tenant's own Interakt key, lead webhook URL, reCAPTCHA secret) are stored AES-256-GCM encrypted
//   in data/tenants/<id>/secrets.json and are never returned by any HTTP endpoint.
import crypto from "node:crypto";
import { masterKey } from "./config.js";
import { assertTenantId, readJson, tenantPath, withFileLock, writeJsonAtomic } from "./store.js";

export const SECRET_KINDS = ["interaktApiKey", "leadWebhookUrl", "leadWebhookToken", "recaptchaSecret", "leadDb"];

export function deriveKey(purpose, tenantId) {
  assertTenantId(tenantId);
  return Buffer.from(crypto.hkdfSync("sha256", masterKey(), Buffer.from(`monogram:${purpose}`), Buffer.from(tenantId), 32));
}

function encrypt(tenantId, kind, value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveKey("secrets", tenantId), iv);
  cipher.setAAD(Buffer.from(`${tenantId}:${kind}`)); // a ciphertext copied to another tenant or kind won't decrypt
  const ct = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return { iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), ct: ct.toString("base64") };
}

function decrypt(tenantId, kind, box) {
  const decipher = crypto.createDecipheriv("aes-256-gcm", deriveKey("secrets", tenantId), Buffer.from(box.iv, "base64"));
  decipher.setAAD(Buffer.from(`${tenantId}:${kind}`));
  decipher.setAuthTag(Buffer.from(box.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(box.ct, "base64")), decipher.final()]).toString("utf8");
}

const file = (tenantId) => tenantPath(tenantId, "secrets.json");

export function getSecret(tenantId, kind) {
  const box = readJson(file(tenantId), {})[kind];
  if (!box) return "";
  try {
    return decrypt(tenantId, kind, box);
  } catch {
    throw new Error(`Secret ${kind} for ${tenantId} could not be decrypted (wrong MONOGRAM_MASTER_KEY?)`);
  }
}

export async function setSecret(tenantId, kind, value) {
  if (!SECRET_KINDS.includes(kind)) throw new Error(`Unknown secret kind. Use one of: ${SECRET_KINDS.join(", ")}`);
  await withFileLock(file(tenantId), async () => {
    const all = readJson(file(tenantId), {});
    if (value === "" || value == null) delete all[kind];
    else all[kind] = encrypt(tenantId, kind, value);
    await writeJsonAtomic(file(tenantId), all);
  });
}

export function listSecretKinds(tenantId) {
  return Object.keys(readJson(file(tenantId), {}));
}
