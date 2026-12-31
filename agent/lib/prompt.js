// Builds the Claude request for ONE tenant from that tenant's data only: its pinned knowledge, its live
// snapshot, its settings, and the server-held conversation history.
import { instructions } from "./persona.js";
import { loadPinned, search, formatChunks } from "./retrieve.js";
import { getLiveIndex } from "./snapshots.js";

export function buildPrompt(tenant, { history, question, lead, session }) {
  const index = getLiveIndex(tenant.id);
  const pinned = loadPinned(tenant.id);
  const system = [];
  if (pinned) {
    system.push({ type: "text", text: `<core_knowledge note="Always true, verified by ${tenant.name}. Prefer it over crawled pages if they disagree.">\n${pinned}\n</core_knowledge>`, cache_control: { type: "ephemeral" } });
  }
  if (index?.mode === "full" && index.fullText) {
    system.push({ type: "text", text: `<website_content crawled="${index.crawledAt}">\n${index.fullText}\n</website_content>`, cache_control: { type: "ephemeral" } });
  }
  system.push({ type: "text", text: instructions(tenant, lead, session) });

  const messages = history.slice(-12).map((m) => ({ role: m.role, content: m.content }));
  let content = question;
  if (index?.mode === "search") {
    const recent = [...history.filter((m) => m.role === "user").slice(-1).map((m) => m.content), question].join(" ");
    const ctx = formatChunks(search(index, recent, 10)) || "(no matching content found)";
    content = `<website_content>\n${ctx}\n</website_content>\n\nVisitor's question: ${question}`;
  }
  messages.push({ role: "user", content });
  return { system, messages, hasContent: Boolean(pinned || index) };
}
