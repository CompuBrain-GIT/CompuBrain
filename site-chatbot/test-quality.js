// Asks the chatbot a set of visitor questions and checks each answer.
// Usage (server running): node test-quality.js compubrain [http://localhost:8787]
// Writes quality-report.html. Edit tests/<site>.json to add your own questions.
import fs from "node:fs/promises";
const site = process.argv[2] || "compubrain";
const api = (process.argv[3] || "http://localhost:8787").replace(/\/$/, "");
const tests = JSON.parse(await fs.readFile(new URL(`./tests/${site}.json`, import.meta.url), "utf8"));
const origin = "http://localhost:8787"; // needs ALLOW_LOCALHOST=1 on the server

async function ask(q) {
  const res = await fetch(`${api}/api/chat?site=${site}`, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body: JSON.stringify({ messages: [{ role: "user", content: q }] }) });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  let out = "";
  for (const line of (await res.text()).split("\n")) if (line.startsWith("data: ")) { const e = JSON.parse(line.slice(6)); if (e.t) out += e.t; if (e.error) throw new Error(e.error); }
  return out;
}
function check(t, a) {
  const low = a.toLowerCase(), problems = [];
  for (const g of t.any || []) if (!g.some((w) => low.includes(w.toLowerCase()))) problems.push(`missing ${g.join(" / ")}`);
  for (const w of t.none || []) if (low.includes(w.toLowerCase())) problems.push(`contains "${w}"`);
  if (t.hindi && !/[ऀ-ॿ]/.test(a)) problems.push("not in Hindi");
  return problems;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rows = []; let pass = 0;
for (const [i, t] of tests.entries()) {
  const t0 = Date.now();
  let a, problems;
  try { a = await ask(t.q); problems = check(t, a); } catch (e) { a = `ERROR: ${e.message}`; problems = ["request failed"]; }
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  if (!problems.length) pass++;
  console.log(`${problems.length ? "✗" : "✓"} ${i + 1}. ${t.q}  (${secs}s)${problems.length ? "  → " + problems.join("; ") : ""}`);
  rows.push(`<tr><td>${i + 1}</td><td><b>${esc(t.q)}</b><br><small>${esc(t.why)}</small></td><td style="white-space:pre-wrap">${esc(a)}</td><td style="color:${problems.length ? "#c0262d" : "#0b7a3b"}">${problems.length ? esc(problems.join("; ")) : "Pass"}</td><td>${secs}s</td></tr>`);
}
console.log(`\n${pass}/${tests.length} passed. Report: quality-report.html`);
await fs.writeFile("quality-report.html", `<!DOCTYPE html><meta charset="utf-8"><title>Chatbot quality report: ${site}</title><style>body{font:15px system-ui;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;vertical-align:top;text-align:left}</style><h1>${site}: ${pass}/${tests.length} passed</h1><p>${new Date().toLocaleString()}</p><table><tr><th>#</th><th>Question</th><th>Answer</th><th>Check</th><th>Time</th></tr>${rows.join("")}</table>`);
