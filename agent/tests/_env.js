// Test environment: a throwaway data folder, registry and knowledge folder, with two fixture tenants whose
// content carries unique canary strings, so any cross-tenant leak is detectable. Import this FIRST.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "monogram-test-"));
process.env.DATA_DIR = path.join(dir, "data");
process.env.TENANTS_FILE = path.join(dir, "tenants.json");
process.env.KNOWLEDGE_DIR = path.join(dir, "knowledge");
process.env.MONOGRAM_MASTER_KEY = crypto.randomBytes(32).toString("hex");
process.env.OTP_PROVIDER = "console";
process.env.TRUST_PROXY = "false";
process.env.PUBLIC_URL = "https://monogram.test";
delete process.env.ALLOW_LOCALHOST;
process.env.DIGIDEND_BASE = ""; // tests never post to the real Digidend (tests/digidend.test.js uses a local stand-in)
delete process.env.INTERAKT_API_KEY;

export const TMP = dir;
export const CANARY = { alpha: "CANARY-ALPHA-7f3e", beta: "CANARY-BETA-91c2" };
export const ALPHA_KEY = "pk_alphaAAAAAAAAAAAAAAAAAAAAAAAA";
export const BETA_KEY = "pk_betaBBBBBBBBBBBBBBBBBBBBBBBBB";

fs.writeFileSync(
  process.env.TENANTS_FILE,
  JSON.stringify({
    tenants: {
      alpha: { name: "Alpha Ltd", publicKey: ALPHA_KEY, tenantUrl: "https://alpha.example", visitor: { mode: "open", maxQuestions: 3, askAt: 2 } },
      beta: {
        name: "Beta Co",
        publicKey: BETA_KEY,
        tenantUrl: "https://beta.example",
        allowedOrigins: ["https://www.beta.example"],
        visitor: { mode: "required_otp", maxQuestions: 20, askAt: 18, allowedCountryCodes: ["91"] },
      },
    },
  }),
);
for (const [id, canary] of Object.entries(CANARY)) {
  fs.mkdirSync(path.join(process.env.KNOWLEDGE_DIR, id), { recursive: true });
  fs.writeFileSync(path.join(process.env.KNOWLEDGE_DIR, id, "facts.md"), `Pinned fact for ${id}: ${canary}-PINNED`);
  const snapDir = path.join(process.env.DATA_DIR, "tenants", id, "snapshots");
  fs.mkdirSync(snapDir, { recursive: true });
  const sid = "s20260101000000-abcdef";
  fs.writeFileSync(
    path.join(snapDir, `${sid}.json`),
    JSON.stringify({ id: sid, tenant: id, createdAt: "2026-01-01T00:00:00Z", pages: [{ url: `https://${id}.example/`, title: id, description: "", text: `Home page of ${id}. Secret word ${canary}-PAGE.`, hash: "x", missed: 0 }] }),
  );
  fs.writeFileSync(path.join(process.env.DATA_DIR, "tenants", id, "live.json"), JSON.stringify({ snapshotId: sid }));
}

process.on("exit", () => fs.rmSync(dir, { recursive: true, force: true }));
