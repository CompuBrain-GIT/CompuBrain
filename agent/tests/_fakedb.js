// In-memory stand-in for the tenant's MySQL `chatbot` table, for machines without MySQL. It understands exactly
// the statements lib/tenant-db.js sends. tests/tenant-db.test.js runs the same checks against real MySQL when
// TEST_MYSQL is set, which keeps this fake honest.
export function fakeMysql() {
  const db = { rows: [], nextId: 1, down: false, denied: false, statements: [] };
  db.connect = async (cfg) => {
    if (db.down) throw Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" });
    if (db.denied || cfg.password === "wrong") throw Object.assign(new Error("Access denied"), { code: "ER_ACCESS_DENIED_ERROR" });
    const run = async (q, v = []) => {
      const sql = (typeof q === "string" ? q : q.sql).replace(/\s+/g, " ").trim();
      db.statements.push(sql);
      if (db.down) throw Object.assign(new Error("Connection lost"), { code: "PROTOCOL_CONNECTION_LOST" });
      if (sql.startsWith("CREATE TABLE")) return [{}];
      if (sql.startsWith("SHOW COLUMNS")) return [[{ Field: "x" }]];
      if (sql.startsWith("SELECT `id`, `name`")) return [db.rows.slice().reverse().slice(0, 5).map((r) => ({ ...r, datetime: r.datetime || new Date(), chat: r.conversations.length }))];
      if (sql.startsWith("SELECT COUNT(*)")) return [[{ n: db.rows.length }]];
      if (sql.startsWith("SELECT `id`, `verified`")) {
        const r = db.rows.filter((x) => x.phone === v[0]).sort((a, b) => b.id - a.id)[0];
        return [r ? [{ id: r.id, verified: r.verified }] : []];
      }
      if (sql.startsWith("INSERT INTO")) {
        const verified = sql.includes("'YES'") ? "YES" : "NO";
        db.rows.push({ id: db.nextId++, name: v[0], phone: v[1], verified, page: v[2], ip: v[3], conversations: "", last_session: "", datetime: new Date() });
        return [{ affectedRows: 1 }];
      }
      const byId = (id) => db.rows.find((x) => x.id === id);
      if (sql.startsWith("UPDATE `chatbot` SET `name` = ?, `page` = ?, `ip` = ?")) { Object.assign(byId(v[3]), { name: v[0], page: v[1], ip: v[2] }); return [{ affectedRows: 1 }]; }
      if (sql.startsWith("UPDATE `chatbot` SET `name` = ?, `verified` = 'YES'")) { Object.assign(byId(v[1]), { name: v[0], verified: "YES" }); return [{ affectedRows: 1 }]; }
      if (sql.startsWith("UPDATE `chatbot` SET `conversations` = CASE")) {
        const [block, session, , , newSession, id] = v;
        const r = byId(id);
        if (!r || r.verified !== "YES") return [{ affectedRows: 0 }];
        r.conversations = r.conversations === "" ? block : r.last_session === session ? `${r.conversations}\n\n${block}` : `${r.conversations}\n\n---\n\n${block}`;
        r.last_session = newSession;
        return [{ affectedRows: 1 }];
      }
      throw new Error(`fake MySQL doesn't know: ${sql}`);
    };
    return { execute: run, query: run, end: async () => {} };
  };
  return db;
}
