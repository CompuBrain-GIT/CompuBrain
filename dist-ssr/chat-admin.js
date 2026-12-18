// Admin transcript viewer. Stored text is rendered with DOM nodes and textContent only (never innerHTML),
// so anything a visitor typed shows as plain text and can't inject HTML or scripts.
(() => {
  const PAGE = 50; // matches the LIMIT in api/chat.php
  const $ = (id) => document.getElementById(id);
  const tokenKey = "chat-admin-token";
  let offset = 0;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // Appends text to a node, turning **bold** runs into <strong> (as text nodes, never parsed HTML).
  function appendInline(parent, text) {
    const parts = String(text).split(/\*\*([^*\n]+)\*\*/g);
    parts.forEach((part, i) => {
      if (!part) return;
      parent.appendChild(i % 2 ? el("strong", null, part) : document.createTextNode(part));
    });
  }

  // Builds the readable transcript: **User:** / **Agent:** headings, then nested bullet lists.
  function renderTranscript(text) {
    const box = el("div");
    let stack = []; // open <ul> elements by depth
    for (const line of String(text || "").split("\n")) {
      if (line.trim() === "---") {
        // divider between conversations (each page load starts a new one)
        box.appendChild(el("hr", "convo-break"));
        stack = [];
        continue;
      }
      const speaker = line.match(/^\*\*(User|Agent):\*\*\s*$/);
      if (speaker) {
        box.appendChild(el("p", `speaker is-${speaker[1].toLowerCase()}`, `${speaker[1]}:`));
        stack = [];
        continue;
      }
      const item = line.match(/^( *)- (.*)$/);
      if (item) {
        const depth = Math.floor(item[1].length / 2);
        while (stack.length > depth + 1) stack.pop();
        while (stack.length < depth + 1) {
          const ul = el("ul");
          const host = stack.length ? stack[stack.length - 1].lastElementChild || stack[stack.length - 1] : box;
          host.appendChild(ul);
          stack.push(ul);
        }
        const li = el("li");
        appendInline(li, item[2]);
        stack[depth].appendChild(li);
        continue;
      }
      if (line.trim()) {
        // continuation text (e.g. code inside an answer): keep it under the last bullet
        if (!stack.length) stack.push(box.appendChild(el("ul")));
        const li = el("li");
        appendInline(li, line.trim());
        stack[stack.length - 1].appendChild(li);
      }
    }
    return box;
  }

  async function load(reset) {
    const token = $("token").value.trim();
    if (!token) return;
    if (reset) { offset = 0; $("list").replaceChildren(); }
    $("status").textContent = "Loading…";
    try {
      // Relative URL, so the viewer works wherever the site is deployed (/chat-admin.html → /api/chat.php, or inside a folder such as /beta/).
      const res = await fetch("api/chat.php", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list", adminToken: token, offset }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      sessionStorage.setItem(tokenKey, token);
      for (const row of data.conversations) {
        const card = el("article");
        const status = row.verified === "YES" ? "verified" : "not verified";
        card.appendChild(el("p", "meta", `#${row.id} · ${row.name} · ${row.phone} (${status})${row.page ? ` · ${row.page}` : ""}`));
        if (row.conversations) card.appendChild(renderTranscript(row.conversations));
        else card.appendChild(el("p", "meta", "No messages yet."));
        $("list").appendChild(card);
      }
      offset += data.conversations.length;
      $("status").textContent = offset ? `${offset} conversation${offset === 1 ? "" : "s"}, newest first.` : "No conversations yet.";
      $("more").style.display = data.conversations.length === PAGE ? "block" : "none";
    } catch (e) {
      $("status").textContent = e.message || "Couldn't load conversations.";
    }
  }

  $("auth").addEventListener("submit", (e) => { e.preventDefault(); load(true); });
  $("more").addEventListener("click", () => load(false));
  const saved = sessionStorage.getItem(tokenKey);
  if (saved) { $("token").value = saved; load(true); }
})();
