// Tenant lead database (table `chatbot`). Runs against real MySQL/MariaDB when TEST_MYSQL is set, e.g.
//   TEST_MYSQL=127.0.0.1:3307 TEST_MYSQL_USER=tenant TEST_MYSQL_PASSWORD=… TEST_MYSQL_DB=tenantdb npm test
// (optional TEST_MYSQL_RO_USER / TEST_MYSQL_RO_PASSWORD: a SELECT-only user, for the permission check);
// otherwise against the in-memory stand-in in tests/_fakedb.js.
import "./_env.js";
import test from "node:test";
import assert from "node:assert/strict";
import mysql from "mysql2/promise";
import { getTenant } from "../lib/tenants.js";
import { parseDbInput, testDbConfig, saveDbConfig, writeLeadEvent, drainLeadQueue, dbSummary, bullets, setTestConnector, DbConfigError } from "../lib/tenant-db.js";
import { fakeMysql } from "./_fakedb.js";

const REAL = process.env.TEST_MYSQL || "";
const fake = REAL ? null : fakeMysql();
const [rhost, rport] = REAL.split(":");
const cfg = REAL
  ? { host: rhost, port: Number(rport || 3306), user: process.env.TEST_MYSQL_USER, password: process.env.TEST_MYSQL_PASSWORD, database: process.env.TEST_MYSQL_DB }
  : { host: "db.example.com", port: 3306, user: "tenant", password: "secret", database: "tenantdb" };
const run = Date.now().toString().slice(-7); // unique phone numbers per run, so a real table can be reused
const phone = (n) => `+9198${run}${n}`;

let reader = null;
async function rowsFor(p) {
  if (fake) return fake.rows.filter((r) => r.phone === p);
  reader ||= await mysql.createConnection({ ...cfg, charset: "utf8mb4" });
  const [rows] = await reader.execute("SELECT * FROM `chatbot` WHERE `phone` = ? ORDER BY `id`", [p]);
  return rows;
}
test.after(() => reader?.end());

test("the four registration fields are validated", () => {
  const ok = { db_server: "DB.Example.com:3310", db_username: "u", db_password: "p", db_database: "leads_1" };
  assert.deepEqual(parseDbInput(ok), { host: "db.example.com", port: 3310, user: "u", password: "p", database: "leads_1" });
  assert.equal(parseDbInput({ ...ok, db_server: "10.1.2.3" }).port, 3306);
  for (const [k, v] of [["db_server", ""], ["db_server", "db example.com"], ["db_server", "x:99999"], ["db_username", ""], ["db_password", ""], ["db_database", ""], ["db_database", "a;drop"]]) {
    assert.throws(() => parseDbInput({ ...ok, [k]: v }), (e) => e instanceof DbConfigError && e.field === k, `${k}=${v}`);
  }
  assert.equal(parseDbInput({ ...ok, db_password: "" }, { password: "kept" }).password, "kept", "blank password keeps the saved one");
});

test("transcripts use the same bullet format as chat.php", () => {
  assert.equal(bullets("Hello there"), "- Hello there");
  assert.equal(bullets("## Plans\n1. Basic\n  - small\n\n---\nThanks"), "- **Plans**\n- Basic\n  - small\n- Thanks");
  assert.equal(bullets("```\ncode\n```"), "  code");
  assert.equal(bullets(""), "- …");
});

test("private and internal database addresses are refused", async () => {
  if (!fake) {
    const saved = process.env.ALLOW_PRIVATE_DB;
    delete process.env.ALLOW_PRIVATE_DB;
    await assert.rejects(testDbConfig({ ...cfg, host: "127.0.0.1" }), (e) => e.field === "db_server" && /public address/.test(e.message));
    await assert.rejects(testDbConfig({ ...cfg, host: "169.254.169.254" }), (e) => e.field === "db_server");
    process.env.ALLOW_PRIVATE_DB = saved;
    return;
  }
  setTestConnector(null);
  await assert.rejects(testDbConfig({ ...cfg, host: "10.0.0.5" }), (e) => e.field === "db_server" && /public address/.test(e.message));
  setTestConnector(fake.connect);
});

test("connection test creates the agent table and explains login problems", async () => {
  const r = await testDbConfig(cfg);
  assert.equal(r.ok, true);
  await assert.rejects(testDbConfig({ ...cfg, password: "wrong" }), (e) => e.field === "db_password");
  if (!fake && process.env.TEST_MYSQL_RO_USER) {
    await assert.rejects(testDbConfig({ ...cfg, user: process.env.TEST_MYSQL_RO_USER, password: process.env.TEST_MYSQL_RO_PASSWORD }), (e) => /CREATE|access|exist/i.test(e.message));
  }
});

test("leads and chats are written exactly like chat.php", async () => {
  const t = getTenant("alpha");
  await saveDbConfig("alpha", cfg);
  const p = phone(1);
  await writeLeadEvent(t, { type: "unverified", name: "Asha Rao", phone: p, page: "https://alpha.example/pricing", ip: "203.0.113.5" });
  let rows = await rowsFor(p);
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].name, rows[0].verified, rows[0].page, rows[0].ip, rows[0].conversations], ["Asha Rao", "NO", "https://alpha.example/pricing", "203.0.113.5", ""]);
  assert.ok(rows[0].datetime, "datetime is set when the row is created, as in thankyou.php");

  await writeLeadEvent(t, { type: "unverified", name: "Asha R", phone: p, page: "https://alpha.example/", ip: "203.0.113.6" });
  rows = await rowsFor(p);
  assert.equal(rows.length, 1, "one row per mobile number");
  assert.equal(rows[0].name, "Asha R");

  await writeLeadEvent(t, { type: "exchange", phone: p, session: "s1", question: "ignored", answer: "not verified yet" });
  assert.equal((await rowsFor(p))[0].conversations, "", "unverified rows get no chat");

  await writeLeadEvent(t, { type: "verified", name: "Asha Rao", phone: p, page: "https://alpha.example/", ip: "203.0.113.6" });
  await writeLeadEvent(t, { type: "exchange", phone: p, session: "c1", question: "Price?", answer: "Plans:\n- Basic\n- Pro" });
  await writeLeadEvent(t, { type: "exchange", phone: p, session: "c1", question: "Thanks", answer: "You're welcome" });
  await writeLeadEvent(t, { type: "exchange", phone: p, session: "c2", question: "Back again", answer: "Hello" });
  rows = await rowsFor(p);
  assert.equal(rows[0].verified, "YES");
  assert.equal(rows[0].last_session, "c2");
  assert.equal(
    rows[0].conversations,
    "**User:**\n- Price?\n\n**Agent:**\n- Plans:\n- Basic\n- Pro\n\n**User:**\n- Thanks\n\n**Agent:**\n- You're welcome\n\n---\n\n**User:**\n- Back again\n\n**Agent:**\n- Hello",
  );

  const q = phone(2);
  await writeLeadEvent(t, { type: "verified", name: "Direct Verify", phone: q, page: "https://alpha.example/x", ip: "198.51.100.1" });
  rows = await rowsFor(q);
  assert.deepEqual([rows.length, rows[0].verified, rows[0].page], [1, "YES", "https://alpha.example/x"], "verify without an earlier row inserts YES");
  assert.ok(dbSummary("alpha").lastOkAt);
  assert.ok(!JSON.stringify(dbSummary("alpha")).includes(cfg.password), "the summary never shows the password");
});

test("when the database is down, writes wait in order and the worker delivers them", { skip: !fake && "uses the fake to simulate an outage" }, async () => {
  const t = getTenant("alpha");
  const p = phone(3);
  fake.down = true;
  await writeLeadEvent(t, { type: "unverified", name: "Later Lead", phone: p, page: "https://alpha.example/", ip: "1.1.1.1" });
  await writeLeadEvent(t, { type: "verified", name: "Later Lead", phone: p, page: "https://alpha.example/", ip: "1.1.1.1" });
  await writeLeadEvent(t, { type: "exchange", phone: p, session: "z", question: "Hi", answer: "Hello" });
  assert.equal(dbSummary("alpha").queued, 3);
  assert.match(dbSummary("alpha").lastError, /couldn't reach/);
  assert.equal((await rowsFor(p)).length, 0);
  fake.down = false;
  const r = await drainLeadQueue(t);
  assert.deepEqual([r.written, r.left], [3, 0]);
  const rows = await rowsFor(p);
  assert.deepEqual([rows[0].verified, rows[0].conversations], ["YES", "**User:**\n- Hi\n\n**Agent:**\n- Hello"]);
  assert.equal(dbSummary("alpha").lastError, "");
});

test("tenants without a database configured write nothing", async () => {
  const before = fake ? fake.statements.length : 0;
  assert.equal(await writeLeadEvent(getTenant("beta"), { type: "unverified", name: "X Y", phone: phone(4), page: "", ip: "" }), false);
  if (fake) assert.equal(fake.statements.length, before);
});

if (fake) setTestConnector(fake.connect);
