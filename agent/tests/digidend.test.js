import { ALPHA_KEY } from "./_env.js";
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import { getTenant } from "../lib/tenants.js";
import { upsertLead } from "../lib/leads.js";
import { getOrCreateConversation, recordExchange } from "../lib/conversations.js";
import { queueFinishedVisits, sendInquiry, digidendUrl, VISIT_IDLE_MS, DIGIDEND_DEFAULT_BASE } from "../lib/digidend.js";
import { drainOutbox } from "../lib/outbox.js";
import { tenantPath } from "../lib/store.js";
import { safeRequest } from "../lib/ssrf.js";

// A local stand-in for Digidend's form API: parses multipart/form-data like PHP's $_POST.
function digidendStub() {
  const got = [];
  let fail = false;
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      if (fail) { res.writeHead(503); return res.end("down"); }
      const boundary = /boundary=(.+)$/.exec(req.headers["content-type"] || "")?.[1];
      const fields = {};
      for (const part of raw.split(`--${boundary}`)) {
        const m = /name="([^"]+)"\r\n\r\n([\s\S]*)\r\n$/.exec(part);
        if (m) fields[m[1]] = m[2];
      }
      got.push({ path: req.url, type: req.headers["content-type"], fields });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end('{"status":true}');
    });
  });
  return new Promise((r) => server.listen(0, "127.0.0.1", () => r({ server, got, setFail: (v) => (fail = v), base: `http://127.0.0.1:${server.address().port}/api/submitform/` })));
}
// Sends like the worker does; waits while a send started by sendInquiry still holds the outbox lock.
async function drain(t) {
  for (let i = 0; i < 100; i++) {
    const r = await drainOutbox(t);
    if (!r.busy) return r;
    await new Promise((res) => setTimeout(res, 20));
  }
  throw new Error("outbox stayed busy");
}
const until = async (fn, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 20))) if (fn()) return true; return fn(); };

test("the Digidend address is fixed in the agent: the client is the domain without dots", () => {
  const saved = process.env.DIGIDEND_BASE;
  delete process.env.DIGIDEND_BASE;
  try {
    assert.equal(DIGIDEND_DEFAULT_BASE, "https://demo.compubrain.com:3003/api/submitform/");
    assert.equal(digidendUrl({ id: "compubrain.com" }), "https://demo.compubrain.com:3003/api/submitform/compubraincom", "same as thankyou.php");
    assert.equal(digidendUrl({ id: "rajoo.com" }), "https://demo.compubrain.com:3003/api/submitform/rajoocom");
  } finally {
    process.env.DIGIDEND_BASE = saved;
  }
});

test("other ports are refused unless allowed, and private addresses stay blocked even then", async () => {
  await assert.rejects(safeRequest("https://example.com:3003/x"), /Port not allowed: 3003/);
  await assert.rejects(safeRequest("https://127.0.0.1:3003/x", { allowAnyPort: true }), /Address not allowed/);
});

test("every inquiry goes to Digidend at once, and each chat after the visit, as a form like thankyou.php", async () => {
  const t = getTenant("alpha");
  const stub = await digidendStub();
  process.env.DIGIDEND_BASE = stub.base;
  process.env.ALLOW_PRIVATE_DIGIDEND = "1"; // the stand-in runs on 127.0.0.1
  try {
    const asked = await upsertLead("alpha", { phone: "919800011111", name: "Only Asked", page: "https://alpha.example/", consentVersion: "1", ip: "203.0.113.10" });
    await sendInquiry(t, "UNVERIFIED", asked);
    assert.ok(await until(() => stub.got.length === 1), "posted right away");
    assert.equal(stub.got[0].path, "/api/submitform/alpha");
    assert.ok(stub.got[0].type.startsWith("multipart/form-data"));
    assert.deepEqual(stub.got[0].fields, { name: "Only Asked", phone: "+919800011111", verified: "NO", conversations: "", page: "https://alpha.example/", ip: "203.0.113.10", type_of_form: "chatbot" });

    const lead = await upsertLead("alpha", { phone: "919812345678", name: "Neha Shah", page: "https://alpha.example/pricing", consentVersion: "1", verified: true, ip: "203.0.113.9" });
    await sendInquiry(t, "VERIFIED", lead);
    assert.ok(await until(() => stub.got.length === 2));
    assert.equal(stub.got[1].fields.verified, "YES");

    const convo = getOrCreateConversation("alpha", null);
    convo.leadId = lead.id;
    await recordExchange(convo, { question: "Price?", answer: "Plans:\n- Basic\n- Pro", page: lead.page });
    await recordExchange(convo, { question: "Thanks", answer: "You're welcome", page: lead.page });
    assert.equal(await queueFinishedVisits(t), 0, "the visitor is still chatting");
    const later = Date.now() + VISIT_IDLE_MS + 1000;
    assert.equal(await queueFinishedVisits(t, later), 1, "the chat, once the visitor has been quiet for 30 minutes");
    assert.equal(await queueFinishedVisits(t, later), 0, "never queued twice");
    await drain(t);
    assert.equal(stub.got[2].fields.conversations, "**User:**\n- Price?\n\n**Agent:**\n- Plans:\n- Basic\n- Pro\n\n**User:**\n- Thanks\n\n**Agent:**\n- You're welcome", "same text as the lead database");

    // Digidend down: kept and retried, nothing lost.
    stub.setFail(true);
    await sendInquiry(t, "UNVERIFIED", asked);
    assert.ok(await until(() => fs.readdirSync(tenantPath("alpha", "outbox")).some((n) => JSON.parse(fs.readFileSync(tenantPath("alpha", "outbox", n), "utf8")).attempts === 1)), "the failed try is recorded");
    await drain(t); // let the background send finish
    stub.setFail(false);
    const file = fs.readdirSync(tenantPath("alpha", "outbox"))[0];
    const item = JSON.parse(fs.readFileSync(tenantPath("alpha", "outbox", file), "utf8"));
    fs.writeFileSync(tenantPath("alpha", "outbox", file), JSON.stringify({ ...item, nextAt: 0 })); // retry time reached
    assert.equal((await drain(t)).delivered, 1, "delivered on retry");
    assert.equal(stub.got.length, 4);
    assert.equal(fs.readdirSync(tenantPath("alpha", "outbox")).length, 0);
  } finally {
    process.env.DIGIDEND_BASE = "";
    delete process.env.ALLOW_PRIVATE_DIGIDEND;
    stub.server.close();
  }
});
