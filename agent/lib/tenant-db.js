// Leads in the tenant's own MySQL database, in table `chatbot` (every tenant): the same columns and row behaviour as
// compubrain.com's public/api/chat.php, so every tenant gets identical output.
//
// - One row per mobile number ("+91…"): requesting a code saves/updates it as verified = 'NO', entering the
//   code sets 'YES'. A number that was verified before stays 'YES'.
// - Each answered question is appended to `conversations` as "**User:** … **Agent:** …" bullet blocks, with a
//   "---" line when a new conversation (page load) starts. Verified rows only.
// - Credentials are stored encrypted (secret kind "leadDb"); the password never leaves the server.
// - Writes never slow the visitor down and are never lost: when the database can't be reached they wait, in
//   order, in data/tenants/<id>/db-queue.jsonl and the worker retries them every minute.
// - The DB host must resolve to a public address (no internal network access), unless ALLOW_PRIVATE_DB=1.
import dns from "node:dns/promises";
import net from "node:net";
import mysql from "mysql2/promise";
import { getSecret, setSecret } from "./secrets.js";
import { isBlockedAddress } from "./ssrf.js";
import { readJson, readLines, tenantPath, withFileLock, writeJsonAtomic, appendLine } from "./store.js";
import { log, maskPhone } from "./log.js";

const LEAD_TABLE = "chatbot"; // the same table name in every tenant's database
const QUEUE = (id) => tenantPath(id, "db-queue.jsonl");
const DEAD = (id) => tenantPath(id, "db-dead.jsonl");
const STATUS = (id) => tenantPath(id, "db-status.json");
const GIVE_UP_DAYS = 14;

// The columns of chat_table() in public/api/chat.php, plus `datetime` (when the visitor first enquired) as in
// thankyou.php's tables.
const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS \`${LEAD_TABLE}\` (
  \`id\` int(11) unsigned NOT NULL AUTO_INCREMENT,
  \`name\` varchar(100) NOT NULL,
  \`phone\` varchar(20) NOT NULL,
  \`verified\` varchar(3) NOT NULL DEFAULT 'NO',
  \`page\` text NOT NULL,
  \`ip\` varchar(45) NOT NULL DEFAULT '',
  \`conversations\` longtext NOT NULL,
  \`last_session\` varchar(64) NOT NULL DEFAULT '',
  \`datetime\` datetime NOT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`phone\` (\`phone\`)
) DEFAULT CHARSET=utf8mb4`;

export class DbConfigError extends Error {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}

/** Validates the four registration fields into a stored config. A blank password keeps `existing`'s. */
export function parseDbInput(input, existing = null) {
  const s = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const server = s(input.db_server, 255);
  const user = s(input.db_username, 80);
  const password = typeof input.db_password === "string" && input.db_password !== "" ? input.db_password.slice(0, 200) : existing?.password || "";
  const database = s(input.db_database, 64);
  const m = server.match(/^([a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?)(?::(\d{1,5}))?$/i);
  if (!server) throw new DbConfigError("Enter the database server (host name or IP).", "db_server");
  if (!m) throw new DbConfigError("Database server must be a host name or IP, optionally with :port (e.g. db.example.com:3306).", "db_server");
  const port = m[2] ? Number(m[2]) : 3306;
  if (port < 1 || port > 65535) throw new DbConfigError("Database port must be 1–65535.", "db_server");
  if (!user) throw new DbConfigError("Enter the database username.", "db_username");
  if (!password) throw new DbConfigError("Enter the database password.", "db_password");
  if (!database) throw new DbConfigError("Enter the database name.", "db_database");
  if (!/^[A-Za-z0-9_$-]{1,64}$/.test(database)) throw new DbConfigError("Database name may only contain letters, digits, _, $ and -.", "db_database");
  return { host: m[1].toLowerCase(), port, user, password, database };
}

export const getDbConfig = (tenantId) => {
  const raw = getSecret(tenantId, "leadDb");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
};

export const saveDbConfig = (tenantId, cfg) => setSecret(tenantId, "leadDb", JSON.stringify(cfg));

/** Where leads go, without the password (for the admin panel). */
export function dbSummary(tenantId) {
  const cfg = getDbConfig(tenantId);
  if (!cfg) return null;
  return {
    server: cfg.port === 3306 ? cfg.host : `${cfg.host}:${cfg.port}`,
    username: cfg.user,
    database: cfg.database,
    table: LEAD_TABLE,
    queued: readLines(QUEUE(tenantId)).length,
    ...readJson(STATUS(tenantId), {}),
  };
}

async function resolveHost(host) {
  const addrs = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true, verbatim: true }).catch(() => [])).map((a) => a.address);
  if (!addrs.length) throw new DbConfigError(`The database server "${host}" doesn't resolve to an address.`, "db_server");
  const ok = process.env.ALLOW_PRIVATE_DB === "1" ? addrs : addrs.filter((a) => !isBlockedAddress(a));
  if (!ok.length) throw new DbConfigError("The database server must have a public address (private and internal addresses aren't allowed).", "db_server");
  return ok[0]; // connect to the checked address itself, so DNS can't be switched in between
}

function friendly(e) {
  if (e instanceof DbConfigError) return e;
  const code = e?.code || "";
  if (code === "ER_ACCESS_DENIED_ERROR") return new DbConfigError("The database refused the username or password (also check that this user may connect from our server's IP).", "db_password");
  if (code === "ER_BAD_DB_ERROR") return new DbConfigError("That database doesn't exist on the server.", "db_database");
  if (code === "ER_DBACCESS_DENIED_ERROR") return new DbConfigError("This user has no access to that database.", "db_database");
  if (code === "ER_TABLEACCESS_DENIED_ERROR" || code === "ER_SPECIFIC_ACCESS_DENIED_ERROR")
    return new DbConfigError("This user may not create or write the `chatbot` table. Grant CREATE, SELECT, INSERT, UPDATE on the database.", "db_username");
  if (["ETIMEDOUT", "ECONNREFUSED", "EHOSTUNREACH", "ENETUNREACH", "ECONNRESET", "PROTOCOL_CONNECTION_LOST"].includes(code))
    return new DbConfigError("We couldn't reach the database server. Check the host and port, and that its firewall allows remote MySQL connections from our server.", "db_server");
  return new DbConfigError(`Database error: ${e?.message || e}`, "db_server");
}

let testConnector = null;
/** Tests only: replaces the MySQL connection (see tests/_fakedb.js). */
export function setTestConnector(fn) {
  testConnector = fn;
}

async function connect(cfg) {
  if (testConnector) {
    try { return await testConnector(cfg); } catch (e) { throw friendly(e); }
  }
  const host = await resolveHost(cfg.host);
  try {
    return await mysql.createConnection({
      host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      charset: "utf8mb4",
      connectTimeout: 10_000,
      multipleStatements: false,
    });
  } catch (e) {
    throw friendly(e);
  }
}

const exec = (conn, sql, values = []) => conn.execute({ sql, timeout: 15_000 }, values);

/** Creates `chatbot` if missing and adds `last_session` / `datetime` to older tables. */
async function ensureTable(conn) {
  await conn.query({ sql: CREATE_TABLE, timeout: 15_000 });
  const [cols] = await conn.query({ sql: `SHOW COLUMNS FROM \`${LEAD_TABLE}\` LIKE 'last_session'`, timeout: 15_000 });
  if (!cols.length) await conn.query({ sql: `ALTER TABLE \`${LEAD_TABLE}\` ADD COLUMN \`last_session\` varchar(64) NOT NULL DEFAULT ''`, timeout: 15_000 });
  const [dt] = await conn.query({ sql: `SHOW COLUMNS FROM \`${LEAD_TABLE}\` LIKE 'datetime'`, timeout: 15_000 });
  if (!dt.length) await conn.query({ sql: `ALTER TABLE \`${LEAD_TABLE}\` ADD COLUMN \`datetime\` datetime NOT NULL DEFAULT '2000-01-01 00:00:00'`, timeout: 15_000 });
}

/** Connects, creates the table and checks it can be read. Throws DbConfigError with the field to fix. */
export async function testDbConfig(cfg) {
  const conn = await connect(cfg);
  try {
    await ensureTable(conn);
    const [rows] = await exec(conn, `SELECT COUNT(*) AS n FROM \`${LEAD_TABLE}\``);
    return { ok: true, rows: Number(rows[0].n) };
  } catch (e) {
    throw friendly(e);
  } finally {
    conn.end().catch(() => {});
  }
}

/** Message → bullet lines; a port of chat_bullets() in chat.php so transcripts look identical. */
export function bullets(text) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim().split("\n");
  const out = [];
  let fence = false;
  for (let line of lines) {
    line = line.replace(/\s+$/, "");
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (line.trim() === "" || /^\s*(?:[-*_]\s*){3,}$/.test(line)) continue;
    if (fence) { out.push("  " + line); continue; }
    let m = line.match(/^(\s*)(?:[-*•]|\d+[.)])\s+(.*)$/u);
    if (m) {
      const depth = Math.min(Math.floor(m[1].replace(/\t/g, "  ").length / 2), 3);
      out.push("  ".repeat(depth) + "- " + m[2]);
      continue;
    }
    m = line.match(/^\s*#{1,6}\s+(.*)$/u);
    if (m) { out.push("- **" + m[1].replace(/\*\*/g, "") + "**"); continue; }
    out.push("- " + line.trim());
  }
  return out.length ? out.join("\n") : "- …";
}

async function findRow(conn, phone) {
  const [rows] = await exec(conn, `SELECT \`id\`, \`verified\` FROM \`${LEAD_TABLE}\` WHERE \`phone\` = ? ORDER BY \`id\` DESC LIMIT 1`, [phone]);
  return rows[0] || null;
}

/** Applies one event exactly as chat.php's send / verify / log actions do. */
async function applyEvent(conn, ev) {
  const name = String(ev.name || "").slice(0, 100);
  const phone = String(ev.phone || "").slice(0, 20);
  const page = String(ev.page || "").slice(0, 300);
  const ip = String(ev.ip || "").slice(0, 45);
  const row = await findRow(conn, phone);
  if (ev.type === "unverified") {
    if (row) await exec(conn, `UPDATE \`${LEAD_TABLE}\` SET \`name\` = ?, \`page\` = ?, \`ip\` = ? WHERE \`id\` = ?`, [name, page, ip, row.id]);
    else await exec(conn, `INSERT INTO \`${LEAD_TABLE}\` (\`name\`, \`phone\`, \`verified\`, \`page\`, \`ip\`, \`conversations\`, \`datetime\`) VALUES (?, ?, 'NO', ?, ?, '', NOW())`, [name, phone, page, ip]);
    return;
  }
  if (ev.type === "verified") {
    if (row) await exec(conn, `UPDATE \`${LEAD_TABLE}\` SET \`name\` = ?, \`verified\` = 'YES' WHERE \`id\` = ?`, [name, row.id]);
    else await exec(conn, `INSERT INTO \`${LEAD_TABLE}\` (\`name\`, \`phone\`, \`verified\`, \`page\`, \`ip\`, \`conversations\`, \`datetime\`) VALUES (?, ?, 'YES', ?, ?, '', NOW())`, [name, phone, page, ip]);
    return;
  }
  if (ev.type === "exchange") {
    if (!row) return; // never verified in this database: nothing to attach the chat to (as in chat.php)
    const session = String(ev.session || "none").replace(/[^\w-]/g, "").slice(0, 64) || "none";
    const block = `**User:**\n${bullets(String(ev.question || "").slice(0, 2000))}\n\n**Agent:**\n${bullets(String(ev.answer || "").slice(0, 20000))}`;
    await exec(
      conn,
      `UPDATE \`${LEAD_TABLE}\` SET
        \`conversations\` = CASE
          WHEN \`conversations\` = '' THEN ?
          WHEN \`last_session\` = ? THEN CONCAT(\`conversations\`, '\n\n', ?)
          ELSE CONCAT(\`conversations\`, '\n\n---\n\n', ?)
        END,
        \`last_session\` = ?
      WHERE \`id\` = ? AND \`verified\` = 'YES'`,
      [block, session, block, block, session, row.id],
    );
    return;
  }
  throw new Error(`unknown lead DB event ${ev.type}`);
}

async function setStatus(tenantId, patch) {
  const cur = readJson(STATUS(tenantId), {});
  await writeJsonAtomic(STATUS(tenantId), { ...cur, ...patch });
}

/** Applies queued events in order; stops at the first failure so rows never get out of order. */
async function drainLocked(tenantId, cfg) {
  const pending = readLines(QUEUE(tenantId));
  if (!pending.length) return { written: 0, left: 0 };
  let done = 0;
  let conn = null;
  let error = null;
  try {
    conn = await connect(cfg);
    await ensureTable(conn);
    for (const ev of pending) {
      await applyEvent(conn, ev);
      done++;
    }
  } catch (e) {
    error = friendly(e).message;
  } finally {
    if (conn) conn.end().catch(() => {});
  }
  let left = pending.slice(done);
  const cutoff = Date.now() - GIVE_UP_DAYS * 86400_000;
  if (error && left.length && Date.parse(left[0].at) < cutoff) {
    // Two weeks of failures: park the oldest event so the rest can move again, and keep it for replay.
    await appendLine(DEAD(tenantId), { ...left[0], error });
    left = left.slice(1);
  }
  await writeJsonAtomic(QUEUE(tenantId), left.map((l) => JSON.stringify(l)).join("\n") + (left.length ? "\n" : ""));
  await setStatus(tenantId, error ? { lastErrorAt: new Date().toISOString(), lastError: error } : { lastOkAt: new Date().toISOString(), lastError: "" });
  return { written: done, left: left.length, error };
}

const chains = new Map(); // tenantId -> promise: one write at a time per tenant in this process

/**
 * Records a lead event in the tenant's database (if one is configured). Resolves when written or queued;
 * never throws, so a database problem can't break sign-in or chat.
 */
export function writeLeadEvent(tenant, event) {
  const cfg = getDbConfig(tenant.id);
  if (!cfg) return Promise.resolve(false);
  const ev = { ...event, at: new Date().toISOString() };
  const run = async () => {
    try {
      await withFileLock(QUEUE(tenant.id), async () => {
        await appendLine(QUEUE(tenant.id), ev);
        const r = await drainLocked(tenant.id, cfg);
        if (r.error) log.warn("lead DB write queued", { tenant: tenant.id, type: ev.type, phone: maskPhone(String(ev.phone || "").replace(/\D/g, "")), queued: r.left, error: r.error });
      });
    } catch (e) {
      log.error("lead DB write failed", { tenant: tenant.id, error: e.message });
    }
    return true;
  };
  const next = (chains.get(tenant.id) || Promise.resolve()).then(run);
  chains.set(tenant.id, next);
  return next;
}

/** Worker: retries queued writes. */
export async function drainLeadQueue(tenant) {
  const cfg = getDbConfig(tenant.id);
  if (!cfg || !readLines(QUEUE(tenant.id)).length) return { written: 0, left: 0 };
  return withFileLock(QUEUE(tenant.id), () => drainLocked(tenant.id, cfg));
}

/**
 * Admin "Check database": sends anything still waiting, then reads the table back with the saved login, so staff
 * see at once whether leads arrive (and if not, the exact reason).
 */
export async function checkLeadDb(tenant) {
  const cfg = getDbConfig(tenant.id);
  if (!cfg) return { ok: false, error: "No lead database is set for this tenant." };
  const flushed = await drainLeadQueue(tenant).catch((e) => ({ error: e.message }));
  let conn = null;
  try {
    conn = await connect(cfg);
    await ensureTable(conn);
    const [[{ n }]] = await exec(conn, `SELECT COUNT(*) AS n FROM \`${LEAD_TABLE}\``);
    const [rows] = await exec(conn, `SELECT \`id\`, \`name\`, \`phone\`, \`verified\`, \`page\`, \`datetime\`, CHAR_LENGTH(\`conversations\`) AS chat FROM \`${LEAD_TABLE}\` ORDER BY \`id\` DESC LIMIT 5`);
    return {
      ok: true,
      where: `${cfg.user}@${cfg.host} / ${cfg.database} / table ${LEAD_TABLE}`,
      rows: Number(n),
      latest: rows.map((r) => ({ id: r.id, name: r.name, phone: r.phone, verified: r.verified, page: r.page, datetime: r.datetime ? new Date(r.datetime).toISOString() : "", chatCharacters: Number(r.chat) || 0 })),
      written: flushed.written || 0,
      waiting: readLines(QUEUE(tenant.id)).length,
      lastError: flushed.error || "",
    };
  } catch (e) {
    return { ok: false, where: `${cfg.user}@${cfg.host} / ${cfg.database}`, error: friendly(e).message, waiting: readLines(QUEUE(tenant.id)).length };
  } finally {
    if (conn) conn.end().catch(() => {});
  }
}
