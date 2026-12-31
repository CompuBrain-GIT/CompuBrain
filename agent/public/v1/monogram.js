/* Monogram AI assistant widget (v1): the same chat as compubrain.com, on any tenant website.
 *
 *   <script>
 *     window.MonogramConfig = { tenantKey: "pk_…", tenantUrl: "https://your-site.com", monogramUrl: "https://agent.compubrain.net.in" };
 *   </script>
 *   <script src="https://agent.compubrain.net.in/v1/monogram.js" async></script>
 *
 * This is a plain-JavaScript port of compubrain.com's SearchDock.tsx (floating "Ask or Search anything" bar),
 * SearchOverlay.tsx (full-screen AI Assistant / Site Directory overlay, WhatsApp sign-in, streaming answers)
 * and chat-markdown.tsx (safe Markdown), with the same CSS (ui.css + tokens.css), texts and behaviour.
 * It lives in a shadow root, so the host page's CSS can't change it. Sizes are in px (not rem) so a site that
 * changes its root font size doesn't resize the assistant.
 *
 * The backend identifies the tenant from tenantKey and only answers that tenant's own website origins.
 * WhatsApp codes are generated, sent and checked by the backend; the browser never sees a secret.
 */
(function () {
  "use strict";
  if (window.__monogramLoaded) return;
  window.__monogramLoaded = true;

  var script = document.currentScript || document.querySelector('script[src*="/v1/monogram.js"]');
  var ds = (script && script.dataset) || {};
  var given = window.MonogramConfig || {};
  var KEY = String(given.tenantKey || ds.tenantKey || "");
  var TENANT_URL = String(given.tenantUrl || ds.tenantUrl || "");
  var MONO = String(given.monogramUrl || ds.monogramUrl || (script ? new URL(script.src).origin : "")).replace(/\/+$/, "");

  function warn(msg) { if (window.console) console.warn("[Monogram] " + msg); }
  if (!/^pk_[A-Za-z0-9]{20,64}$/.test(KEY)) return warn("tenantKey is missing or malformed in MonogramConfig.");
  var monoUrl;
  try { monoUrl = new URL(MONO); } catch (e) { return warn("monogramUrl is not a valid URL."); }
  if (monoUrl.protocol !== "https:" && !/^(localhost|127\.0\.0\.1)$/.test(monoUrl.hostname)) return warn("monogramUrl must use https.");

  var BASE = MONO + "/v1/t/" + KEY;
  var LOGO = MONO + "/v1/monogram-logo.svg";
  var LEAD_KEY = "monogram:" + KEY + ":lead";
  var LEAD_MARKER = /\n?\[\[LEAD_FORM\]\]\s*$/;
  var PARTIAL_MARKER = /\n?\[\[[A-Z_]*\]?\]?\s*$/;
  var OTP_LENGTH = 6;
  var INTRO =
    "Every great conversation starts with an introduction. So, who's on the other side of the screen? 😉\n\n" +
    "Share your name and mobile number to make this experience more personal. A quick number verification, and we'll be all set to get down to business and find the answers you're looking for.";

  var cfg = null;
  var MAX = 20;
  var LIMIT_NOTICE = "";

  // ---- state that lasts for this page load (as on compubrain.com: a refresh starts a new conversation) ----
  var pageHistory = []; // [{ role, content }]
  var introShown = false;
  var conversationId = null;
  var declined = false;

  // ---- helpers ----
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { for (var i = 0; i < c.length; i++) add(el, c[i]); return; }
    el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  var SVGNS = "http://www.w3.org/2000/svg";
  // lucide icons (ISC licence), the same ones compubrain.com uses
  var ICONS = {
    x: ["M18 6 6 18", "m6 6 12 12"],
    send: ["M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", "m21.854 2.147-10.94 10.939"],
    loader: ["M21 12a9 9 0 1 1-6.219-8.56"],
    sparkles: ["M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z", "M20 3v4", "M22 5h-4", "M4 17v2", "M5 18H3"],
    arrow: ["M5 12h14", "m12 5 7 7-7 7"],
  };
  function icon(name, size, stroke, cls) {
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("width", size); s.setAttribute("height", size); s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", stroke || 2);
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    if (cls) s.setAttribute("class", cls);
    ICONS[name].forEach(function (d) { var p = document.createElementNS(SVGNS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  var digits = function (v) { return String(v).replace(/\D/g, ""); };
  var normaliseCode = function (v) { return "+" + digits(v).slice(0, 4); };
  var NAME_RE = /^\p{L}[\p{L}\p{M} .'-]*$/u;
  function checkName(value) {
    var name = value.trim().replace(/\s+/g, " ");
    if (!name) return "Enter your name.";
    if (name.length < 2 || name.length > 60 || !NAME_RE.test(name)) return "Enter your full name (letters only).";
  }
  function checkPhone(countryCode, mobile) {
    var cc = normaliseCode(countryCode), n = digits(mobile);
    if (!/^\+[1-9]\d{0,3}$/.test(cc)) return "Enter a valid country code, e.g. +91.";
    if (!n) return "Enter your mobile number.";
    var bad = cc === "+91" ? !/^[6-9]\d{9}$/.test(n) : !/^\d{6,14}$/.test(n) || cc.length - 1 + n.length > 15;
    if (bad) return cc === "+91" ? "Enter a valid 10-digit mobile number." : "Enter a valid mobile number.";
  }
  function readLead() {
    try {
      var l = JSON.parse(sessionStorage.getItem(LEAD_KEY) || "null");
      if (l && isVerified(l)) return l;
      sessionStorage.removeItem(LEAD_KEY);
    } catch (e) {}
    return {};
  }
  function isVerified(l) { return Boolean(l && l.verified && l.token && l.exp && l.exp * 1000 > Date.now()); }
  function persistLead(next) {
    lead = next;
    try { if (isVerified(next)) sessionStorage.setItem(LEAD_KEY, JSON.stringify(next)); else sessionStorage.removeItem(LEAD_KEY); } catch (e) {}
  }
  var lead = readLead();
  function firstName(n) { return String(n || "").split(" ")[0]; }
  function signInRequired() { return cfg.mode === "required_otp"; }
  function canChat() { return !signInRequired() || isVerified(lead); }

  function request(method, url, body) {
    return fetch(url, { method: method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, credentials: "omit", mode: "cors" });
  }
  function postJson(path, body) {
    return request("POST", BASE + path, body).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j.ok = r.ok && j.ok !== false; j.status = r.status; return j; });
    }, function () { return { ok: false, error: "Couldn't reach the server. Check your connection and try again." }; });
  }

  // ---- safe Markdown (port of chat-markdown.tsx; links only to the tenant's own sites) ----
  var TABLE_SEP_RE = /^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$/, HEADING_RE = /^(#{1,6})\s+(.+)$/, UL_RE = /^(\s*)(?:[-*•])\s+(.+)$/,
    OL_RE = /^(\s*)\d+[.)]\s+(.+)$/, HR_RE = /^\s*(?:[-*_]\s*){3,}$/, FENCE_RE = /^```/;
  function linkOk(href) {
    try {
      var u = new URL(href);
      if (u.protocol === "mailto:" || u.protocol === "tel:") return true;
      if (u.protocol !== "https:" && u.protocol !== "http:") return false;
      var host = u.hostname.replace(/^www\./, "");
      return (cfg.linkHosts || []).some(function (d) { return host === d || host.slice(-(d.length + 1)) === "." + d; });
    } catch (e) { return false; }
  }
  function link(href, text) { return linkOk(href) ? h("a", { href: href, target: "_blank", rel: "noopener noreferrer", text: text }) : document.createTextNode(text); }
  function inline(text) {
    var re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[^\s)]+)\)|`([^`\n]+)`|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|(https?:\/\/[^\s<)]+)/g;
    var out = [], last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      if (m[1] && m[2]) out.push(link(m[2], m[1]));
      else if (m[3]) out.push(h("code", { text: m[3] }));
      else if (m[4] || m[5]) out.push(h("strong", null, inline(m[4] || m[5]))); // bold may contain a link
      else if (m[6]) out.push(h("em", null, inline(m[6])));
      else if (m[7]) {
        var url = m[7], trailing = "";
        while (/[.,;:!?)]$/.test(url)) { trailing = url.slice(-1) + trailing; url = url.slice(0, -1); }
        out.push(link(url, url));
        if (trailing) out.push(trailing);
      }
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function splitRow(line) { return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(function (c) { return c.trim(); }); }
  function aligns(sep) { return splitRow(sep).map(function (c) { var l = c[0] === ":", r = c[c.length - 1] === ":"; return l && r ? "center" : r ? "right" : "left"; }); }
  function parseList(lines, start, base) {
    var ordered = !UL_RE.test(lines[start]) && OL_RE.test(lines[start]), items = [], i = start;
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) {
        if (i + 1 < lines.length && (UL_RE.test(lines[i + 1]) || OL_RE.test(lines[i + 1])) && (lines[i + 1].match(/^(\s*)/)[1].length >= base)) { i++; continue; }
        break;
      }
      var ul = line.match(UL_RE), ol = line.match(OL_RE), m = ul || ol;
      if (!m) break;
      var indent = m[1].length;
      if (indent < base) break;
      if (indent > base) {
        if (!items.length) break;
        var nested = parseList(lines, i, indent);
        items[items.length - 1].children = nested.block;
        i = nested.next;
        continue;
      }
      if ((!ul && !!ol) !== ordered) break;
      items.push({ text: m[2], children: null });
      i++;
    }
    return { block: { ordered: ordered, items: items }, next: i };
  }
  function renderList(b) { return h(b.ordered ? "ol" : "ul", null, b.items.map(function (it) { return h("li", null, inline(it.text), it.children ? renderList(it.children) : null); })); }
  function markdown(source) {
    var lines = String(source).replace(/\r\n?/g, "\n").split("\n"), blocks = [], i = 0;
    function brJoin(arr) { var out = []; arr.forEach(function (l, k) { if (k) out.push(h("br")); out.push(inline(l)); }); return out; }
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }
      if (FENCE_RE.test(line.trim())) {
        var code = []; i++;
        while (i < lines.length && !FENCE_RE.test(lines[i].trim())) code.push(lines[i++]);
        if (i < lines.length) i++;
        blocks.push(h("pre", null, h("code", { text: code.join("\n") })));
        continue;
      }
      if (line.indexOf("|") >= 0 && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1].trim())) {
        var heads = splitRow(line), al = aligns(lines[i + 1].trim()), rows = [];
        i += 2;
        while (i < lines.length && lines[i].indexOf("|") >= 0 && lines[i].trim() !== "") rows.push(splitRow(lines[i++]));
        var cell = function (tag, txt, ci) { var c = h(tag, null, inline(txt)); c.style.textAlign = al[ci] || "left"; return c; };
        blocks.push(h("div", { class: "overlay-chat__table-wrap" }, h("table", { class: "overlay-chat__table" },
          h("thead", null, h("tr", null, heads.map(function (t, ci) { return cell("th", t, ci); }))),
          h("tbody", null, rows.map(function (r) { return h("tr", null, heads.map(function (_, ci) { return cell("td", r[ci] || "", ci); })); })))));
        continue;
      }
      if (HR_RE.test(line)) { blocks.push(h("hr")); i++; continue; }
      var hd = line.match(HEADING_RE);
      if (hd) { blocks.push(h(hd[1].length <= 2 ? "h3" : "h4", null, inline(hd[2]))); i++; continue; }
      if (line.replace(/^\s+/, "")[0] === ">") {
        var q = [];
        while (i < lines.length && lines[i].replace(/^\s+/, "")[0] === ">") q.push(lines[i++].replace(/^\s*>\s?/, ""));
        blocks.push(h("blockquote", null, brJoin(q)));
        continue;
      }
      var ul = line.match(UL_RE), ol = line.match(OL_RE);
      if (ul || ol) { var parsed = parseList(lines, i, (ul || ol)[1].length); blocks.push(renderList(parsed.block)); i = parsed.next; continue; }
      var para = [];
      while (i < lines.length && lines[i].trim() !== "" && !FENCE_RE.test(lines[i].trim()) && !HEADING_RE.test(lines[i]) && !HR_RE.test(lines[i]) &&
        lines[i].replace(/^\s+/, "")[0] !== ">" && !UL_RE.test(lines[i]) && !OL_RE.test(lines[i]) &&
        !(lines[i].indexOf("|") >= 0 && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1].trim()))) para.push(lines[i++]);
      if (para.length) blocks.push(h("p", null, brJoin(para))); else i++;
    }
    return h("div", { class: "overlay-chat__md" }, blocks);
  }

  // ---- styles: compubrain.com's tokens.css + base.css + ui.css (search dock, dialog, chat) ----
  function css(brand, accent) {
    return [
      ":host{all:initial}",
      ":host{--brand-orange:" + brand + ";--brand-black:#111110;--anim-orange:#f26a21;--anim-black:#000000;--bg:#f6f6f6;--bg-elevated:#fff;--tile:#ebebeb;--text:#000;--text-muted:#6b6b6b;--line:#d4d4d2;--line-strong:#000;--label:#a3441a;--accent-text:" + accent + ";--overlay:rgb(0 0 0 / .45);--focus:#1f5fd6;" +
        "--font-sans:'Monogram Poppins','Poppins','Century Gothic','Avenir Next',system-ui,-apple-system,'Segoe UI',sans-serif;--font-mono:'Monogram Plex Mono','IBM Plex Mono',ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace;" +
        "--fs-h3:clamp(18px,16.8px + .35vw,22px);--fs-small:14px;--fs-mono:14px;--gutter:clamp(16px,2.8vw,40px);--container:1440px;--ease:cubic-bezier(.22,1,.36,1);--dur:240ms}",
      "@media (prefers-color-scheme:dark){:host{--bg:#0d0d0c;--bg-elevated:#161615;--tile:#1c1c1b;--text:#f3f3f1;--text-muted:#a3a3a0;--line:#2e2e2c;--line-strong:#f3f3f1;--label:#ff9a5f;--accent-text:#ff8a4c;--focus:#7fb0ff}" +
        ".search-dock{background:linear-gradient(to bottom,rgb(13 13 12 / 0),rgb(13 13 12 / .85) 60%)}.search-dock__btn{box-shadow:0 0 0 1px rgb(255 255 255 / .22)}" +
        ".overlay-chat__msg--user .overlay-chat__msg-bubble{background:#27272a}.overlay-chat__card-btn--pri{background:#e4e4e7;color:#18181b}}",
      // base.css
      "*,*::before,*::after{box-sizing:border-box}",
      ".search-dock,.search-dialog{font-family:var(--font-sans);font-size:16px;font-weight:300;line-height:1.6;color:var(--text);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-align:left;letter-spacing:normal;text-transform:none}",
      "img,svg{display:block;max-width:100%}img{height:auto}h3,h4{margin:0;font-weight:300;line-height:1.3;letter-spacing:-.005em}p{margin:0}ul,ol{margin:0;padding:0}" +
        "a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.2em}button,input{font:inherit;color:inherit;margin:0}button{cursor:pointer}table{border-collapse:collapse;width:100%}strong,b{font-weight:500}" +
        ":focus-visible{outline:2px solid var(--focus);outline-offset:3px;border-radius:4px}",
      ".visually-hidden{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
      ".mono-label{font-family:var(--font-mono);font-size:var(--fs-mono);font-weight:500;letter-spacing:.0125em;text-transform:uppercase;line-height:1.35}",
      ".container{width:100%;max-width:var(--container);margin-inline:auto;padding-inline:var(--gutter)}",
      ".icon-btn{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:0;background:none;color:var(--text)}.icon-btn:hover{background:var(--tile)}",
      // floating bar
      ".search-dock{--dock-h:52px;position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:center;padding:28px var(--gutter) max(20px,env(safe-area-inset-bottom));pointer-events:none}",
      "@media (min-width:769px){.search-dock{padding:28px var(--gutter) max(60px,env(safe-area-inset-bottom))}}",
      ".search-dock__bar{pointer-events:auto;width:min(100%,768px);height:var(--dock-h);display:flex;align-items:center;gap:8px;padding:0 6px 0 24px;border:1px solid var(--line);border-radius:10px;background:var(--bg-elevated);box-shadow:0 12px 32px -12px rgb(0 0 0 / .16),0 1px 3px rgb(0 0 0 / .05);transition:border-color var(--dur) var(--ease),box-shadow var(--dur) var(--ease)}",
      ".search-dock__bar:focus-within{border-color:var(--text-muted);box-shadow:0 16px 40px -12px rgb(0 0 0 / .22),0 1px 3px rgb(0 0 0 / .06)}",
      ".search-dock__bar input{flex:1;min-width:0;height:100%;border:0;background:transparent;color:var(--text);font:inherit;font-size:15px;font-weight:300;outline:none;padding:0;box-shadow:none}",
      ".search-dock__bar input::placeholder{color:var(--text-muted);opacity:1}",
      ".search-dock__btn{flex:none;width:40px;height:40px;border:0;border-radius:15%;display:grid;place-items:center;background:var(--anim-orange);cursor:pointer;padding:0;animation:search-dock-swap 4s ease-in-out infinite;transition:transform var(--dur) var(--ease),box-shadow var(--dur) var(--ease)}",
      ".search-dock__btn:hover{transform:scale(1.06);box-shadow:0 6px 16px -6px rgb(0 0 0 / .45)}.search-dock__btn:active{transform:scale(.95)}",
      ".search-dock__mono{display:block;width:22px;height:19px}.search-dock__mono img{display:block;width:100%;height:100%}",
      "@keyframes search-dock-swap{0%,42%{background-color:var(--anim-orange)}50%,92%{background-color:var(--anim-black)}100%{background-color:var(--anim-orange)}}",
      "@media (max-width:600px){.search-dock{padding-top:20px;padding-bottom:max(12px,env(safe-area-inset-bottom))}.search-dock__bar{--dock-h:48px;padding-left:18px}}",
      "@media (prefers-reduced-motion:reduce){.search-dock__btn{animation:none}}",
      // full-screen overlay
      ".search-dialog{position:fixed;inset:0;width:100%;max-width:none;height:100%;max-height:none;margin:0;padding:0;border:0;background:var(--bg);color:var(--text);overflow-y:auto;scrollbar-width:none;-ms-overflow-style:none}",
      ".search-dialog::-webkit-scrollbar{display:none}.search-dialog::backdrop{background:var(--overlay)}",
      ".search-dialog__inner{min-height:100%;display:flex;flex-direction:column}",
      ".search-dialog__header{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;align-items:center;justify-content:space-between;gap:16px;padding:clamp(16px,3vw,36px) 0 16px;margin-bottom:4px}",
      ".search-dialog__tabs{display:flex;gap:8px;background:var(--tile);padding:4px;border-radius:999px}",
      ".search-dialog__tab{display:inline-flex;align-items:center;gap:6px;padding:8px 18px;border-radius:999px;border:0;background:transparent;color:var(--text-muted);font-size:13.6px;font-weight:500;cursor:pointer;transition:all var(--dur) var(--ease)}",
      ".search-dialog__tab:hover{color:var(--text)}.search-dialog__tab.is-active{background:var(--card);color:var(--text);box-shadow:0 2px 8px rgb(0 0 0 / .08);font-weight:600}",
      ".search-dialog__bar{display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--line-strong)}",
      ".search-dialog__bar input{flex:1;min-width:0;border:0;background:none;padding:14px 0;font-size:clamp(24px,16px + 2.6vw,48px);font-weight:300;outline:none;color:var(--text)}",
      ".search-dialog__count{color:var(--text-muted);margin:18px 0 10px}",
      ".search-dialog__results{list-style:none;flex:1;padding-bottom:32px}",
      ".search-dialog__results a{display:grid;grid-template-columns:1fr auto;gap:2px 16px;padding:16px 0;border-bottom:1px solid var(--line);text-decoration:none}",
      ".search-dialog__results .mono-label{grid-column:1;color:var(--label)}.search-dialog__title{grid-column:1;font-size:var(--fs-h3)}.search-dialog__summary{grid-column:1;color:var(--text-muted);font-size:var(--fs-small)}",
      ".search-dialog__results svg{grid-column:2;grid-row:1 / span 3;align-self:center;transition:transform var(--dur) var(--ease)}",
      ".search-dialog__results a:hover svg{transform:translateX(4px)}.search-dialog__results a:hover .search-dialog__title{text-decoration:underline}",
      ".overlay-search{display:flex;flex-direction:column;flex:1;min-height:0}",
      // chat
      ".overlay-chat{display:flex;flex-direction:column;flex:1}",
      ".overlay-chat__status{display:inline-flex;align-items:center;gap:8px;margin-bottom:12px;color:var(--text-muted)}",
      ".search-dialog__start{display:flex;align-items:center;gap:24px;min-width:0}",
      ".overlay-chat__status--header{display:none;margin:0;white-space:nowrap;overflow:hidden}.overlay-chat__status--header .mono-label{overflow:hidden;text-overflow:ellipsis}",
      "@media (min-width:768px){.overlay-chat__status--header{display:inline-flex}.overlay-chat__status--body{display:none}}",
      ".overlay-chat__status-indicator{width:8px;height:8px;border-radius:50%;background:#10b981;display:inline-block;flex:none}",
      ".overlay-chat__messages{flex:1;padding:12px 0 24px;display:flex;flex-direction:column;gap:14px}",
      ".overlay-chat__msg{display:flex;width:100%}.overlay-chat__msg--user{justify-content:flex-end}.overlay-chat__msg--bot{justify-content:flex-start}",
      ".overlay-chat__msg-bubble{max-width:min(85%,680px);padding:12px 16px;border-radius:14px;font-size:15.2px;line-height:1.6;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere}",
      ".overlay-chat__msg-bubble a{color:inherit;text-decoration:underline;text-underline-offset:3px}.overlay-chat__msg--bot .overlay-chat__msg-bubble a{color:var(--accent-text)}",
      ".overlay-chat__msg--user .overlay-chat__msg-bubble{background:#18181b;color:#fff;border-bottom-right-radius:4px}",
      ".overlay-chat__msg--bot .overlay-chat__msg-bubble{max-width:min(92%,780px);background:var(--card);color:var(--text);border:1px solid var(--line);border-bottom-left-radius:4px;white-space:normal}",
      ".overlay-chat__msg-bubble--typing{display:inline-flex;align-items:center;gap:8px;color:var(--text-muted)}",
      ".overlay-chat__md{display:flex;flex-direction:column;gap:10px;min-width:0}.overlay-chat__md>*{margin:0}.overlay-chat__md p{line-height:1.6}",
      ".overlay-chat__md h3,.overlay-chat__md h4{font-weight:600;line-height:1.35;margin-top:4px;color:var(--text)}.overlay-chat__md h3{font-size:16.8px}.overlay-chat__md h4{font-size:15.36px}",
      ".overlay-chat__md ul,.overlay-chat__md ol{margin:0;padding-left:21.6px;display:flex;flex-direction:column;gap:5px}.overlay-chat__md ul{list-style:disc}.overlay-chat__md ol{list-style:decimal}",
      ".overlay-chat__md li{line-height:1.55}.overlay-chat__md li>ul,.overlay-chat__md li>ol{margin-top:5px}.overlay-chat__md li>ul{list-style:circle}",
      ".overlay-chat__md blockquote{margin:0;padding:6px 12px;border-left:3px solid var(--line-strong);color:var(--text-muted);background:var(--tile);border-radius:0 8px 8px 0}",
      ".overlay-chat__md hr{border:0;border-top:1px solid var(--line);margin:4px 0}",
      ".overlay-chat__md code{font-family:var(--font-mono);font-size:.85em;background:var(--tile);padding:2px 5px;border-radius:5px}",
      ".overlay-chat__md pre{max-width:100%;overflow-x:auto;padding:10px 12px;border-radius:10px;background:var(--tile);border:1px solid var(--line);font-size:13.6px;line-height:1.5;white-space:pre}",
      ".overlay-chat__md pre code{background:none;padding:0;border-radius:0;font-size:inherit}",
      ".overlay-chat__table-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:10px;background:var(--bg)}",
      ".overlay-chat__table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45}",
      ".overlay-chat__table th,.overlay-chat__table td{padding:8px 12px;vertical-align:top;border-top:1px solid var(--line)}",
      ".overlay-chat__table thead th{border-top:0;background:var(--tile);font-weight:600;white-space:nowrap}.overlay-chat__table td{min-width:90px}",
      ".spin{animation:spin 1s linear infinite}@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}",
      ".overlay-chat__card{max-width:min(100%,440px);padding:16px;border-radius:14px;background:var(--card);color:var(--text);border:1px solid var(--line-strong);display:flex;flex-direction:column;gap:10px;font-size:14.4px}",
      ".overlay-chat__card-title{font-weight:600;font-size:15.2px}",
      ".overlay-chat__card input[type=text],.overlay-chat__card input[type=tel]{width:100%;border:1px solid var(--line-strong);border-radius:10px;padding:10px 12px;background:var(--bg);color:var(--text);font-size:15.2px;outline:none;height:auto;box-shadow:none}",
      ".overlay-chat__card input[type=text]:focus,.overlay-chat__card input[type=tel]:focus{border-color:var(--text)}",
      ".overlay-chat__card-phone{display:flex;gap:8px}.overlay-chat__card-phone input[type=tel]:first-of-type{flex:none;width:76px;text-align:center}",
      ".overlay-chat__card-consent{display:flex;align-items:flex-start;gap:8px;font-size:13.12px;line-height:1.45;color:var(--text-muted)}.overlay-chat__card-consent input{margin-top:3px;flex-shrink:0}",
      ".overlay-chat__card-err{color:#dc2626;font-size:13.44px;min-height:1em}",
      ".overlay-chat__card-actions{display:flex;flex-wrap:wrap;gap:8px}",
      ".overlay-chat__card-btn{border:0;border-radius:10px;padding:9px 14px;font-size:14px;font-weight:500;cursor:pointer;line-height:1.6}",
      ".overlay-chat__card-btn--pri{background:#18181b;color:#fff}.overlay-chat__card-btn--sec{background:var(--tile);color:var(--text)}.overlay-chat__card-btn:disabled{opacity:.5;cursor:not-allowed}",
      ".overlay-chat__card input.is-otp{text-transform:uppercase;letter-spacing:.18em;font-weight:700;font-family:monospace}",
      ".overlay-chat__bar{position:sticky;bottom:0;z-index:2;display:flex;padding:16px 0 max(20px,env(safe-area-inset-bottom));margin-top:auto;background:linear-gradient(to bottom,transparent,var(--bg) 22px)}",
      ".search-dock__bar--fluid{--dock-h:52px;width:100%}.search-dock__bar input:disabled{cursor:not-allowed}",
      ".search-dock__btn--send{overflow:hidden;color:#fff;background:var(--anim-black);animation:send-swap-bg 5.2s ease-in-out infinite}",
      ".search-dock__btn--send:disabled{cursor:not-allowed}.search-dock__btn--send:disabled:hover{transform:none;box-shadow:none}",
      ".send-swap{position:relative;display:block;width:22px;height:22px}.send-swap__plane,.send-swap__logo{position:absolute;inset:0;margin:auto;will-change:transform,opacity}",
      ".send-swap__plane{width:18px;height:18px;animation:send-swap-plane 5.2s infinite}.send-swap__logo{width:20px;height:17px;opacity:0;animation:send-swap-logo 5.2s infinite}",
      "@keyframes send-swap-bg{0%,40%{background-color:var(--anim-black)}50%,88%{background-color:var(--anim-orange)}100%{background-color:var(--anim-black)}}",
      "@keyframes send-swap-plane{0%,38%{transform:translate(0,0) rotate(0);opacity:1;animation-timing-function:ease-out}42%{transform:translate(-14%,14%) rotate(0);opacity:1;animation-timing-function:cubic-bezier(.5,0,.9,.4)}50%{transform:translate(180%,-180%) rotate(-10deg);opacity:0}50.01%,88%{transform:translate(-180%,180%) rotate(0);opacity:0;animation-timing-function:cubic-bezier(.2,.7,.3,1)}100%{transform:translate(0,0) rotate(0);opacity:1}}",
      "@keyframes send-swap-logo{0%,40%{transform:translate(-180%,180%) scale(.7);opacity:0;animation-timing-function:cubic-bezier(.2,.7,.3,1)}50%,88%{transform:translate(0,0) scale(1);opacity:1;animation-timing-function:ease-out}92%{transform:translate(-14%,14%) scale(1);opacity:1;animation-timing-function:cubic-bezier(.5,0,.9,.4)}100%{transform:translate(180%,-180%) scale(.7);opacity:0}}",
      "@media (prefers-reduced-motion:reduce){.search-dock__btn--send,.send-swap__plane,.send-swap__logo{animation:none}}",
    ].join("\n");
  }

  // ---- load the tenant's settings, then draw the floating bar ----
  request("GET", BASE + "/config?tenantUrl=" + encodeURIComponent(TENANT_URL || location.origin))
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (c) { cfg = c; start(); })
    .catch(function (e) { warn("The assistant is not available on this website (" + e.message + "). Check tenantKey, tenantUrl and that this website (" + location.origin + ") is registered for the tenant."); });

  // The same fonts as compubrain.com (Poppins 300/400/500, IBM Plex Mono 500; SIL Open Font Licence). Declared on
  // the page because browsers ignore @font-face inside a shadow root; the private family names can't clash
  // with the website's own fonts.
  function loadFonts() {
    if (document.querySelector("style[data-monogram-fonts]")) return;
    var f = function (family, file, weight) {
      return "@font-face{font-family:'" + family + "';font-style:normal;font-display:swap;font-weight:" + weight + ";src:url(" + MONO + "/v1/fonts/" + file + ") format('woff2')}";
    };
    var st = document.createElement("style");
    st.setAttribute("data-monogram-fonts", "");
    st.textContent = f("Monogram Poppins", "poppins-latin-300-normal.woff2", 300) + f("Monogram Poppins", "poppins-latin-400-normal.woff2", 400) +
      f("Monogram Poppins", "poppins-latin-500-normal.woff2", 500) + f("Monogram Plex Mono", "ibm-plex-mono-latin-500-normal.woff2", 500);
    document.head.appendChild(st);
  }

  var root;
  function start() {
    loadFonts();
    MAX = Math.max(1, Number(cfg.maxQuestions) || 20);
    LIMIT_NOTICE = "That's the limit of " + MAX + " questions for this chat. Our team has your details and will be in touch soon. To keep exploring, refresh the page to start a new conversation.";
    var brand = /^#[0-9a-fA-F]{6}$/.test(cfg.color || "") ? cfg.color.toLowerCase() : "#f26a21";
    var accent = brand === "#f26a21" ? "#c84f0e" : brand;
    var host = document.createElement("div");
    host.setAttribute("data-monogram", "");
    host.style.cssText = "position:fixed;z-index:2147483000;left:0;right:0;bottom:0;height:0;";
    document.body.appendChild(host);
    // Keys typed in the assistant stay in the assistant. Inside a shadow root the page sees the key as coming
    // from this <div>, not from a text box, so page scripts such as GSAP ScrollSmoother (space = scroll down)
    // or site shortcuts would otherwise swallow spaces and letters while the visitor types.
    ["keydown", "keypress", "keyup"].forEach(function (t) { host.addEventListener(t, function (e) { e.stopPropagation(); }); });
    root = host.attachShadow({ mode: "open" });
    root.appendChild(h("style", { text: css(brand, accent) }));

    // SearchDock: submitting opens the overlay; non-empty text becomes the first chat message.
    var dockInput = h("input", { id: "search-dock-input", type: "text", placeholder: "Ask or Search anything", autocomplete: "off", enterkeyhint: "send", maxlength: "500" });
    var dockBtn = h("button", { type: "submit", class: "search-dock__btn", "aria-label": "Open " + cfg.name + " AI assistant and site search" },
      h("span", { class: "search-dock__mono", "aria-hidden": "true" }, h("img", { src: LOGO, alt: "", width: "22", height: "19", decoding: "async" })));
    dockInput.addEventListener("input", function () {
      dockBtn.setAttribute("aria-label", dockInput.value.trim() ? "Send to " + cfg.name + " AI assistant" : "Open " + cfg.name + " AI assistant and site search");
    });
    root.appendChild(h("div", { class: "search-dock" },
      h("form", { class: "search-dock__bar", role: "search", onsubmit: function (e) {
        e.preventDefault();
        var text = dockInput.value.trim();
        dockInput.value = "";
        openOverlay(text || undefined);
      } },
        h("label", { for: "search-dock-input", class: "visually-hidden", text: "Ask " + cfg.name + " AI or search the site" }),
        dockInput, dockBtn)));
  }

  // ---- SearchOverlay ----
  var overlayOpen = false;
  var savedOverflow = null;
  function openOverlay(initialMessage) {
    if (overlayOpen) return;
    overlayOpen = true;
    savedOverflow = [document.documentElement.style.overflow, document.body.style.overflow];
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    new Overlay(initialMessage);
  }

  function Overlay(initialMessage) {
    var S = {
      tab: "chat",
      loading: false,
      streaming: null,
      chatLocked: false,
      limitNotice: null,
      stage: "none",
      leadName: lead.name || "",
      leadCountry: "+" + String(cfg.defaultCountryCode || "91").replace(/\D/g, ""),
      leadPhone: "",
      shownPhone: "",
      consent: false,
      otp: "",
      error: "",
      busy: false,
      resendLeft: 0,
    };
    var asked0 = pageHistory.filter(function (m) { return m.role === "user"; }).length;
    S.chatLocked = asked0 >= MAX;
    S.limitNotice = asked0 >= MAX && isVerified(lead) ? LIMIT_NOTICE : null;
    S.stage = signInRequired() && !isVerified(lead) ? "form" : "none";
    var status = isVerified(lead) && lead.name ? "Verified · " + lead.name
      : asked0 >= MAX ? "Chat limit reached (" + MAX + "/" + MAX + ")"
      : canChat() ? "Online · Ask me anything" : "Online · Verify your number to begin";
    var greeting;
    if (cfg.greeting) { greeting = cfg.greeting; introShown = true; }
    else if (isVerified(lead) && !introShown) greeting = "Welcome back" + (lead.name ? ", " + firstName(lead.name) : "") + "! What can I help you find today?";
    else if (!signInRequired()) { greeting = "Hi! I'm " + cfg.name + "'s AI assistant. What can I help you find today?"; introShown = true; }
    else { introShown = true; greeting = INTRO; }

    var resendTimer = null;
    var self = this;

    // --- DOM skeleton ---
    var statusHeader = h("span", { class: "mono-label" });
    var statusBody = h("span", { class: "mono-label" });
    var headerStatus = h("div", { class: "overlay-chat__status overlay-chat__status--header" }, h("span", { class: "overlay-chat__status-indicator" }), statusHeader);
    var tabChat = h("button", { type: "button", role: "tab", class: "search-dialog__tab", onclick: function () { setTab("chat"); } }, icon("sparkles", 16, 2), h("span", { text: "AI Assistant" }));
    var tabSearch = h("button", { type: "button", role: "tab", class: "search-dialog__tab", onclick: function () { setTab("search"); } }, h("span", { text: "Site Directory" }));
    var body = h("div", { style: "display:contents" });
    var dialog = h("dialog", { class: "search-dialog search-dialog--chat", "aria-label": "Site search and AI assistant" },
      h("div", { class: "search-dialog__inner container" },
        h("div", { class: "search-dialog__header" },
          h("div", { class: "search-dialog__start" }, h("div", { class: "search-dialog__tabs", role: "tablist" }, tabChat, tabSearch), headerStatus),
          h("button", { type: "button", class: "icon-btn", "aria-label": "Close search", onclick: close }, icon("x", 24, 1.5))),
        body));

    // chat view
    var historyEl = h("div", { style: "display:contents" });
    var loadingEl = h("div", { style: "display:contents" });
    var limitEl = h("div", { style: "display:contents" });
    var cardEl = h("div", { style: "display:contents" });
    var endEl = h("div");
    var messages = h("div", { class: "overlay-chat__messages", role: "log", "aria-live": "polite" },
      h("div", { class: "overlay-chat__msg overlay-chat__msg--bot" }, h("div", { class: "overlay-chat__msg-bubble" }, markdown(greeting))),
      historyEl, loadingEl, limitEl, cardEl, endEl);
    var chatInput = h("input", { id: "chat-input", type: "text", autocomplete: "off", enterkeyhint: "send" });
    var sendBtn = h("button", { type: "submit", class: "search-dock__btn search-dock__btn--send", "aria-label": "Send message" },
      h("span", { class: "send-swap", "aria-hidden": "true" }, icon("send", 18, 1.8, "send-swap__plane"), h("img", { class: "send-swap__logo", src: LOGO, alt: "", width: "20", height: "17", decoding: "async" })));
    chatInput.addEventListener("input", updateBar);
    var chatView = h("div", { class: "overlay-chat" },
      h("div", { class: "overlay-chat__status overlay-chat__status--body" }, h("span", { class: "overlay-chat__status-indicator" }), statusBody),
      messages,
      h("form", { class: "overlay-chat__bar", onsubmit: function (e) {
        e.preventDefault();
        var text = chatInput.value.trim();
        if (!text || S.loading || S.chatLocked) return;
        chatInput.value = "";
        sendMessage(text);
      } },
        h("div", { class: "search-dock__bar search-dock__bar--fluid" },
          h("label", { for: "chat-input", class: "visually-hidden", text: "Message " + cfg.name + " AI" }),
          chatInput, sendBtn)));

    // directory view
    var searchInput = h("input", { id: "site-search", type: "search", placeholder: "Search pages on " + cfg.name + "…", autocomplete: "off" });
    var countEl = h("p", { class: "search-dialog__count mono-label", "aria-live": "polite" });
    var resultsEl = h("ul", { class: "search-dialog__results" });
    var popular = null, searchSeq = 0, searchTimer = null;
    function runSearch() {
      var q = searchInput.value.trim(), seq = ++searchSeq;
      request("GET", BASE + "/search?q=" + encodeURIComponent(q)).then(function (r) { return r.ok ? r.json() : { results: [], popular: [] }; }, function () { return { results: [], popular: [] }; }).then(function (d) {
        if (seq !== searchSeq) return;
        if (!popular && d.popular) popular = d.popular;
        countEl.textContent = q ? d.results.length + " result" + (d.results.length === 1 ? "" : "s") : popular && popular.length ? "Popular: " + popular.join(", ") : "Type to search " + cfg.name;
        resultsEl.textContent = "";
        (q ? d.results : []).forEach(function (r) {
          resultsEl.appendChild(h("li", null, h("a", { href: r.href, onclick: function () { close(); } },
            h("span", { class: "mono-label", text: r.type }), h("span", { class: "search-dialog__title", text: r.title }),
            h("span", { class: "search-dialog__summary", text: r.summary }), icon("arrow", 18, 1.4))));
        });
      });
    }
    searchInput.addEventListener("input", function () { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 120); });
    var searchView = h("div", { class: "overlay-search" },
      h("div", { class: "search-dialog__bar" }, h("label", { for: "site-search", class: "visually-hidden", text: "Search " + cfg.name }), searchInput),
      countEl, resultsEl);

    root.appendChild(dialog);
    dialog.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    // Type anywhere in the overlay: keys go to the active input.
    dialog.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1 && e.key !== "Backspace") return;
      var active = root.activeElement;
      if (active && (["INPUT", "TEXTAREA", "SELECT"].indexOf(active.tagName) >= 0 || active.isContentEditable)) return;
      if (S.tab === "chat" && (S.loading || S.chatLocked || S.stage !== "none" || !canChat())) return;
      (S.tab === "search" ? searchInput : chatInput).focus();
    });
    try { dialog.showModal(); } catch (e) { dialog.setAttribute("open", ""); }

    function close() {
      clearInterval(resendTimer);
      try { dialog.close(); } catch (e) {}
      dialog.remove();
      overlayOpen = false;
      document.documentElement.style.overflow = savedOverflow[0];
      document.body.style.overflow = savedOverflow[1];
    }
    self.close = close;

    function setStatus(t) { status = t; statusHeader.textContent = t; statusBody.textContent = t; }
    function setTab(t) {
      S.tab = t;
      tabChat.classList.toggle("is-active", t === "chat"); tabChat.setAttribute("aria-selected", t === "chat");
      tabSearch.classList.toggle("is-active", t === "search"); tabSearch.setAttribute("aria-selected", t === "search");
      headerStatus.style.display = t === "chat" ? "" : "none";
      body.textContent = "";
      body.appendChild(t === "chat" ? chatView : searchView);
      if (t === "search") { if (!countEl.textContent) runSearch(); requestAnimationFrame(function () { searchInput.focus(); }); }
      else focusChat();
    }
    function scrollEnd() { requestAnimationFrame(function () { endEl.scrollIntoView({ behavior: "smooth", block: "end" }); }); }
    function focusChat() {
      if (S.loading || S.tab !== "chat") return;
      if (S.stage === "form") { requestAnimationFrame(function () { var n = cardEl.querySelector("#chat-lead-name"); if (n) n.focus(); }); return; }
      if (S.stage === "otp") { var o = cardEl.querySelector(".is-otp"); if (o) o.focus(); return; }
      if (S.chatLocked || !canChat()) return;
      requestAnimationFrame(function () { chatInput.focus(); });
    }
    function updateBar() {
      var verified = canChat();
      chatInput.placeholder = S.chatLocked ? "Chat limit reached (" + MAX + " questions)" : verified ? "Ask " + cfg.name + " AI anything..." : "Verify to start chatting";
      chatInput.disabled = S.loading || S.chatLocked || !verified;
      sendBtn.disabled = S.loading || S.chatLocked || !verified || !chatInput.value.trim();
    }
    function bubble(role, content) {
      return h("div", { class: "overlay-chat__msg overlay-chat__msg--" + (role === "user" ? "user" : "bot") },
        h("div", { class: "overlay-chat__msg-bubble" }, role === "user" ? content : markdown(content)));
    }
    function renderHistory() {
      historyEl.textContent = "";
      pageHistory.forEach(function (m) { historyEl.appendChild(bubble(m.role, m.content)); });
      scrollEnd();
    }
    function renderLoading() {
      loadingEl.textContent = "";
      if (!S.loading) return;
      loadingEl.appendChild(S.streaming
        ? h("div", { class: "overlay-chat__msg overlay-chat__msg--bot" }, h("div", { class: "overlay-chat__msg-bubble" }, markdown(S.streaming)))
        : h("div", { class: "overlay-chat__msg overlay-chat__msg--bot" }, h("div", { class: "overlay-chat__msg-bubble overlay-chat__msg-bubble--typing" }, icon("loader", 16, 2, "spin"), h("span", { text: "Thinking..." }))));
      scrollEnd();
    }
    function renderLimit() {
      limitEl.textContent = "";
      if (S.limitNotice) limitEl.appendChild(h("div", { class: "overlay-chat__msg overlay-chat__msg--bot" }, h("div", { class: "overlay-chat__msg-bubble", text: S.limitNotice })));
      scrollEnd();
    }
    function persistHistory(next) { pageHistory = next; renderHistory(); }
    function appendAssistant(content) { persistHistory(pageHistory.concat([{ role: "assistant", content: content }])); }

    // --- sign-in cards (Introduce yourself → WhatsApp code) ---
    function renderCard() {
      cardEl.textContent = "";
      if (isVerified(lead) || S.stage === "none") { scrollEnd(); return; }
      var errEl = S.error ? h("div", { class: "overlay-chat__card-err", text: S.error }) : null;
      if (S.stage === "form") {
        var bind = function (el, key) { el.value = S[key]; el.addEventListener("input", function () { S[key] = el.value; }); return el; };
        var consent = h("input", { type: "checkbox", disabled: S.busy });
        consent.checked = S.consent;
        consent.addEventListener("change", function () { S.consent = consent.checked; });
        var consentText = (cfg.consentText || "I agree that " + cfg.name + " may contact me on WhatsApp or phone about my enquiry.") + " We'll send a one-time code on WhatsApp to confirm the number.";
        cardEl.appendChild(h("form", { class: "overlay-chat__card", novalidate: true, onsubmit: function (e) { e.preventDefault(); sendOtp(); } },
          h("div", { class: "overlay-chat__card-title", text: "Introduce yourself" }),
          h("label", { class: "visually-hidden", for: "chat-lead-name", text: "Full name" }),
          bind(h("input", { id: "chat-lead-name", type: "text", placeholder: "Full name", autocomplete: "name", maxlength: "60", disabled: S.busy }), "leadName"),
          h("div", { class: "overlay-chat__card-phone" },
            h("label", { class: "visually-hidden", for: "chat-lead-cc", text: "Country code" }),
            bind(h("input", { id: "chat-lead-cc", type: "tel", autocomplete: "tel-country-code", maxlength: "5", disabled: S.busy }), "leadCountry"),
            h("label", { class: "visually-hidden", for: "chat-lead-mobile", text: "Mobile number" }),
            bind(h("input", { id: "chat-lead-mobile", type: "tel", inputmode: "numeric", placeholder: "Mobile number", autocomplete: "tel-national", maxlength: "16", disabled: S.busy }), "leadPhone")),
          h("label", { class: "overlay-chat__card-consent" }, consent, h("span", { text: consentText })),
          errEl,
          h("div", { class: "overlay-chat__card-actions" },
            h("button", { type: "submit", class: "overlay-chat__card-btn overlay-chat__card-btn--pri", disabled: S.busy, text: S.busy ? "Sending…" : "Send code on WhatsApp" }),
            cfg.mode === "lead_form" ? h("button", { type: "button", class: "overlay-chat__card-btn overlay-chat__card-btn--sec", disabled: S.busy, text: "No thanks", onclick: function () {
              declined = true; S.stage = "none"; S.error = ""; renderCard(); appendAssistant("No problem at all. What else can I help with?"); focusChat();
            } }) : null)));
      } else {
        var otpInput = h("input", { type: "text", class: "is-otp", inputmode: "numeric", autocomplete: "one-time-code", "aria-label": "Verification code", maxlength: String(OTP_LENGTH), placeholder: OTP_LENGTH + "-digit code", disabled: S.busy });
        otpInput.value = S.otp;
        otpInput.addEventListener("input", function () { otpInput.value = digits(otpInput.value).slice(0, OTP_LENGTH); S.otp = otpInput.value; });
        var resend = h("button", { type: "button", class: "overlay-chat__card-btn overlay-chat__card-btn--sec", disabled: S.busy || S.resendLeft > 0, text: S.resendLeft > 0 ? "Resend (" + S.resendLeft + "s)" : "Resend", onclick: function () { sendOtp(); } });
        cardEl.appendChild(h("form", { class: "overlay-chat__card", novalidate: true, onsubmit: function (e) { e.preventDefault(); verifyOtp(); } },
          h("div", { class: "overlay-chat__card-title", text: "Enter the " + OTP_LENGTH + "-digit code we sent on WhatsApp to " + S.shownPhone }),
          otpInput,
          errEl,
          h("div", { class: "overlay-chat__card-actions" },
            h("button", { type: "submit", class: "overlay-chat__card-btn overlay-chat__card-btn--pri", disabled: S.busy, text: "Verify" }),
            resend,
            h("button", { type: "button", class: "overlay-chat__card-btn overlay-chat__card-btn--sec", disabled: S.busy, text: "Change number", onclick: function () { S.error = ""; S.stage = "form"; renderCard(); focusChat(); } }))));
      }
      scrollEnd();
    }
    function startResendTimer(seconds) {
      S.resendLeft = seconds;
      clearInterval(resendTimer);
      resendTimer = setInterval(function () {
        S.resendLeft--;
        var b = cardEl.querySelectorAll(".overlay-chat__card-btn--sec")[0];
        if (S.stage === "otp" && b) { b.textContent = S.resendLeft > 0 ? "Resend (" + S.resendLeft + "s)" : "Resend"; b.disabled = S.busy || S.resendLeft > 0; }
        if (S.resendLeft <= 0) clearInterval(resendTimer);
      }, 1000);
    }
    function leadDetails() { return { name: S.leadName.trim().replace(/\s+/g, " "), countryCode: normaliseCode(S.leadCountry), mobile: digits(S.leadPhone) }; }

    var recaptchaReady = null;
    function recaptchaToken() {
      if (!cfg.recaptchaSiteKey) return Promise.resolve(undefined);
      if (!recaptchaReady) recaptchaReady = new Promise(function (resolve) {
        var s = document.createElement("script");
        s.src = "https://www.google.com/recaptcha/api.js?render=" + encodeURIComponent(cfg.recaptchaSiteKey);
        s.async = true;
        s.onload = function () { window.grecaptcha.ready(resolve); };
        s.onerror = function () { resolve(); };
        document.head.appendChild(s);
      });
      return recaptchaReady.then(function () { return window.grecaptcha ? window.grecaptcha.execute(cfg.recaptchaSiteKey, { action: "monogram_otp" }) : undefined; }).catch(function () { return undefined; });
    }

    function sendOtp() {
      var d = leadDetails();
      var problem = checkName(d.name) || checkPhone(d.countryCode, d.mobile) || (!S.consent ? "Please tick the box so we're allowed to contact you." : "");
      if (problem) { S.error = problem; renderCard(); return; }
      S.busy = true; S.error = ""; renderCard();
      setStatus("Sending WhatsApp code...");
      recaptchaToken().then(function (rt) {
        return postJson("/otp/send", { name: d.name, phone: d.countryCode + d.mobile, consent: true, page: location.href, recaptchaToken: rt });
      }).then(function (res) {
        S.busy = false;
        if (!res.ok) {
          if (res.retryAfter) startResendTimer(res.retryAfter);
          S.error = res.error || "Couldn't send the WhatsApp code right now.";
          setStatus(canChat() ? "Online · Ask me anything" : "Online · Verify your number to begin");
          renderCard();
          return;
        }
        S.shownPhone = d.countryCode + " " + d.mobile;
        S.otp = "";
        S.stage = "otp";
        startResendTimer(res.resendIn || 30);
        setStatus("Code sent on WhatsApp");
        renderCard();
        focusChat();
      });
    }

    function verifyOtp() {
      var code = digits(S.otp);
      if (code.length !== OTP_LENGTH) { S.error = "Enter the " + OTP_LENGTH + "-digit code from WhatsApp."; renderCard(); return; }
      S.busy = true; S.error = ""; renderCard();
      setStatus("Verifying code...");
      var d = leadDetails();
      postJson("/otp/verify", { phone: d.countryCode + d.mobile, code: code }).then(function (res) {
        S.busy = false;
        if (!res.ok || !res.token) {
          if (res.restart) S.stage = "form";
          if (res.expired) S.otp = "";
          S.error = res.error || "That code doesn't match. Check WhatsApp and try again.";
          setStatus("Waiting for your WhatsApp code");
          renderCard();
          return;
        }
        clearInterval(resendTimer);
        var name = res.name || d.name;
        persistLead({ name: name, verified: true, token: res.token, exp: res.expiresAt });
        S.stage = "none";
        renderCard();
        setStatus("Verified · " + name);
        var waiting = chatInput.value.trim();
        appendAssistant("Thanks, " + firstName(name) + ", you're verified! " + (waiting && !S.chatLocked ? "Let's get to your question." : "What can I help you find today?"));
        updateBar();
        if (S.chatLocked) { S.limitNotice = LIMIT_NOTICE; renderLimit(); }
        else if (waiting) { chatInput.value = ""; sendMessage(waiting); }
        else focusChat();
      });
    }

    function lockChat(quiet) {
      S.chatLocked = true;
      updateBar();
      setStatus(isVerified(lead) && lead.name ? "Verified · " + lead.name : "Chat limit reached (" + MAX + "/" + MAX + ")");
      if (!quiet) {
        S.limitNotice = isVerified(lead) || cfg.mode === "open" ? LIMIT_NOTICE.replace(cfg.mode === "open" ? " Our team has your details and will be in touch soon." : "", "")
          : "That's all the questions for this chat. Share your name and number and our team will contact you to continue.";
        renderLimit();
        if (!isVerified(lead) && cfg.mode !== "open" && S.stage === "none") { S.error = ""; S.stage = "form"; renderCard(); focusChat(); }
      }
    }

    function sendMessage(text) {
      if (!canChat()) { chatInput.value = text; S.stage = "form"; renderCard(); updateBar(); focusChat(); return; }
      var prev = pageHistory;
      var next = prev.concat([{ role: "user", content: text }]);
      persistHistory(next);
      S.loading = true; S.streaming = ""; renderLoading(); updateBar();
      setStatus("Typing...");
      var answer = "", doneEv = null, currentLead = lead;
      request("POST", BASE + "/chat", { message: text, conversationId: conversationId, token: isVerified(currentLead) ? currentLead.token : undefined, page: location.href, declined: declined })
        .then(function (res) {
          if (!res.ok) {
            return res.json().catch(function () { return {}; }).then(function (j) {
              if (res.status === 401 && j.error === "verify") {
                persistHistory(prev);
                persistLead({ name: currentLead.name });
                chatInput.value = text;
                S.error = ""; S.stage = "form"; renderCard();
                setStatus("Online · Verify your number to begin");
                return "handled";
              }
              if (j.error === "limit") { persistHistory(prev); lockChat(false); return "handled"; }
              throw new Error(j.error || "Unable to reach assistant service.");
            });
          }
          var reader = res.body.getReader(), dec = new TextDecoder(), buf = "";
          function pump() {
            return reader.read().then(function (r) {
              if (r.done) return;
              buf += dec.decode(r.value, { stream: true });
              var parts = buf.split("\n\n");
              buf = parts.pop() || "";
              parts.forEach(function (p) {
                if (p.indexOf("data: ") !== 0) return;
                var ev;
                try { ev = JSON.parse(p.slice(6)); } catch (e) { return; }
                if (ev.meta) { conversationId = ev.meta.conversationId; if (ev.meta.tokenInvalid) persistLead({ name: currentLead.name }); }
                if (ev.t) { answer += ev.t; S.streaming = answer.replace(PARTIAL_MARKER, ""); renderLoading(); }
                if (ev.error) { answer = answer || ev.error; S.streaming = answer; renderLoading(); }
                if (ev.done) doneEv = ev;
              });
              return pump();
            });
          }
          return pump().then(function () {
            var clean = answer.replace(LEAD_MARKER, "").trim() || "…";
            var updated = next.concat([{ role: "assistant", content: clean }]);
            S.loading = false; S.streaming = null; renderLoading();
            persistHistory(updated);
            var asked = updated.filter(function (m) { return m.role === "user"; }).length;
            if (asked >= MAX || (doneEv && doneEv.remaining <= 0)) lockChat(false);
            else {
              setStatus(isVerified(lead) && lead.name ? "Verified · " + lead.name : "Online · Ask anything");
              if (doneEv && doneEv.askLead && !isVerified(lead) && cfg.mode === "lead_form" && S.stage === "none") { S.error = ""; S.stage = "form"; renderCard(); }
            }
          });
        })
        .catch(function (err) {
          var msg = err && err.message && err.message.length < 140 ? err.message : "Unable to reach assistant service.";
          S.loading = false; S.streaming = null; renderLoading();
          persistHistory(next.concat([{ role: "assistant", content: answer || msg }]));
          setStatus("Connection Error");
        })
        .then(function () {
          if (S.loading) { S.loading = false; S.streaming = null; renderLoading(); }
          updateBar();
          focusChat();
        });
    }

    // --- first paint ---
    setStatus(status);
    renderHistory();
    renderLimit();
    renderCard();
    setTab("chat");
    updateBar();
    var text = initialMessage && initialMessage.trim();
    if (text) {
      if (S.chatLocked || !canChat()) { chatInput.value = text; updateBar(); }
      else sendMessage(text);
    }
  }
})();
