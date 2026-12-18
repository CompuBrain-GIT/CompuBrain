/* Website chat widget. Install with one tag:
   <script src="https://YOUR-API-HOST/widget.js" data-site="compubrain" defer></script>
   Optional: data-max-messages (10), data-ask-at (8), data-brand, data-title, data-greeting, data-color, data-position="left" */
(function () {
  if (window.__siteChatLoaded) return;
  window.__siteChatLoaded = true;

  var me = document.currentScript || document.querySelector('script[src*="widget.js"][data-site]');
  var cfg = me.dataset;
  var API = (cfg.api || new URL(me.src).origin).replace(/\/$/, "");
  var SITE = cfg.site;
  var COLOR = cfg.color || "#1f4fd6";
  var TITLE = cfg.title || "Ask us anything";
  var GREETING = cfg.greeting || "Hi! I can answer questions about our services, products and company. What would you like to know?";
  var LEFT = cfg.position === "left";
  var STORE = "sitechat:" + SITE;
  var LEADSTORE = "sitechat-lead:" + SITE;
  var BRAND = cfg.brand || "";
  var MARK = /\n?\[\[LEAD_FORM\]\]\s*$/;
  var lead = {};
  try { lead = JSON.parse(localStorage.getItem(LEADSTORE) || "{}"); } catch (e) {}
  function saveLeadState() { try { localStorage.setItem(LEADSTORE, JSON.stringify(lead)); } catch (e) {} }

  var MAXQ = Number(cfg.maxMessages || 10), ASKAT = Number(cfg.askAt || 8);
  var SID = (function () { try { var v = sessionStorage.getItem(STORE + ":sid"); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem(STORE + ":sid", v); } return v; } catch (e) { return "nostore"; } })();
  var history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE) || "[]"); } catch (e) {}

  var host = document.createElement("div");
  host.style.cssText = "position:fixed;z-index:2147483000;bottom:20px;" + (LEFT ? "left" : "right") + ":20px;";
  document.body.appendChild(host);
  var root = host.attachShadow({ mode: "open" });

  root.innerHTML =
    "<style>" +
    ":host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}" +
    ".fab{width:58px;height:58px;border-radius:50%;border:0;background:" + COLOR + ";color:#fff;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;transition:transform .15s}" +
    ".fab:hover{transform:scale(1.06)}.fab svg{width:28px;height:28px}" +
    ".panel{position:absolute;bottom:72px;" + (LEFT ? "left" : "right") + ":0;width:370px;max-width:calc(100vw - 40px);height:540px;max-height:calc(100vh - 110px);background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.22);display:none;flex-direction:column;overflow:hidden}" +
    ".panel.open{display:flex}" +
    ".head{background:" + COLOR + ";color:#fff;padding:14px 16px;display:flex;align-items:center;justify-content:space-between}" +
    ".head b{font-size:15px}.head button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}" +
    ".log{flex:1;overflow-y:auto;padding:14px;background:#f6f7fb;display:flex;flex-direction:column;gap:10px}" +
    ".m{max-width:85%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word;color:#1b1d23}" +
    ".bot{background:#fff;border:1px solid #e4e6ee;align-self:flex-start;border-bottom-left-radius:4px}" +
    ".user{background:" + COLOR + ";color:#fff;align-self:flex-end;border-bottom-right-radius:4px}" +
    ".m a{color:" + COLOR + "}.user a{color:#fff}" +
    ".typing{display:inline-flex;gap:4px}.typing i{width:6px;height:6px;border-radius:50%;background:#9aa0ad;animation:b 1s infinite}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}" +
    "@keyframes b{0%,80%,100%{opacity:.3}40%{opacity:1}}" +
    "form{display:flex;gap:8px;padding:10px;border-top:1px solid #e4e6ee;background:#fff}" +
    "textarea{flex:1;resize:none;border:1px solid #d6d9e3;border-radius:10px;padding:9px 10px;font-size:14px;max-height:100px;outline:none}" +
    "textarea:focus{border-color:" + COLOR + "}" +
    ".send{border:0;background:" + COLOR + ";color:#fff;border-radius:10px;padding:0 14px;cursor:pointer;font-size:14px}.send:disabled{opacity:.5;cursor:default}" +
    ".card{background:#fff;border:1px solid #e4e6ee;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;align-self:stretch;font-size:13px;color:#1b1d23}" +
    ".card b{font-size:14px}.card input[type=text],.card input[type=tel]{border:1px solid #d6d9e3;border-radius:8px;padding:9px 10px;font-size:15px;width:100%}" +
    ".card label{display:flex;gap:8px;align-items:flex-start;line-height:1.35;color:#4a4f5c}.card .row{display:flex;gap:8px;flex-wrap:wrap}" +
    ".card button{border:0;border-radius:8px;padding:9px 12px;cursor:pointer;font-size:14px}.card .pri{background:" + COLOR + ";color:#fff}.card .sec{background:#eef0f5;color:#333}" +
    ".card .err{color:#c0262d;min-height:1em}.card button:disabled{opacity:.5}" +
    ".foot{font-size:11px;color:#8a8f9c;text-align:center;padding:0 0 8px;background:#fff}" +
    "</style>" +
    '<div class="panel" role="dialog" aria-label="' + esc(TITLE) + '">' +
    '<div class="head"><b>' + esc(TITLE) + '</b><button class="x" aria-label="Close">×</button></div>' +
    '<div class="log" aria-live="polite"></div>' +
    '<form><textarea rows="1" placeholder="Type your question…" aria-label="Your question"></textarea><button class="send" type="submit">Send</button></form>' +
    '<div class="foot">Answers come from this website and may not be perfect.</div>' +
    "</div>" +
    '<button class="fab" aria-label="Open chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button>';

  var panel = root.querySelector(".panel");
  var log = root.querySelector(".log");
  var form = root.querySelector("form");
  var input = root.querySelector("textarea");
  var sendBtn = root.querySelector(".send");
  var busy = false;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // Minimal, safe markdown: escape first, then links, bold, bullets.
  function md(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/^\s*[-*] /gm, "• ");
  }
  function add(role, text) {
    var d = document.createElement("div");
    d.className = "m " + (role === "user" ? "user" : "bot");
    d.innerHTML = md(String(text).replace(MARK, ""));
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function render() {
    log.innerHTML = "";
    add("assistant", GREETING);
    history.forEach(function (m) { add(m.role, m.content); });
  }
  function api(path, body) {
    return fetch(API + path + "?site=" + encodeURIComponent(SITE), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Something went wrong"); return j; }); });
  }
  function botSay(text) { history.push({ role: "assistant", content: text }); add("assistant", text); save(); }

  // In-chat lead form: name + mobile + consent, then a WhatsApp one-time code.
  function leadForm(lastMsg) {
    var old = root.querySelector(".card"); if (old) old.remove();
    var guess = (String(lastMsg || "").match(/\+?\d[\d\s-]{8,}\d/) || [""])[0];
    var c = document.createElement("div");
    c.className = "card";
    c.innerHTML =
      '<b>Get a call back from the right expert</b>' +
      '<input type="text" class="nm" placeholder="Your name" autocomplete="name" value="' + esc(lead.name || "") + '">' +
      '<input type="tel" class="ph" placeholder="Mobile number, e.g. 98765 43210" autocomplete="tel" value="' + esc(guess) + '">' +
      '<label><input type="checkbox" class="ok"> I agree ' + (BRAND ? "that " + esc(BRAND) + " may contact me" : "to be contacted") + ' on WhatsApp or phone about my enquiry. We\'ll send a one-time code on WhatsApp to confirm the number.</label>' +
      '<div class="err"></div>' +
      '<div class="row"><button class="pri go">Send code on WhatsApp</button><button class="sec no">No thanks</button></div>';
    log.appendChild(c); log.scrollTop = log.scrollHeight;
    var err = c.querySelector(".err");
    c.querySelector(".no").onclick = function () {
      c.remove(); lead.declined = true; saveLeadState();
      botSay("No problem at all, I'll keep the questions coming and the sales pitch on mute. What else can I help with?");
    };
    c.querySelector(".go").onclick = function () {
      var btn = this, name = c.querySelector(".nm").value.trim(), phone = c.querySelector(".ph").value.trim();
      if (name.length < 2) return (err.textContent = "Please enter your name.");
      if (phone.replace(/\D/g, "").length < 10) return (err.textContent = "Please enter a valid mobile number.");
      if (!c.querySelector(".ok").checked) return (err.textContent = "Please tick the box so we're allowed to contact you.");
      btn.disabled = true; err.textContent = "";
      api("/api/otp/send", { name: name, phone: phone, consent: true }).then(function (j) {
        lead.name = name; saveLeadState(); codeStep(c, name, phone, j.phone);
      }).catch(function (e) { err.textContent = e.message; btn.disabled = false; });
    };
  }
  function codeStep(c, name, phone, shown) {
    c.innerHTML =
      '<b>Enter the 6-digit code we sent on WhatsApp to ' + esc(shown || phone) + '</b>' +
      '<input type="text" class="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••">' +
      '<div class="err"></div>' +
      '<div class="row"><button class="pri vf">Verify</button><button class="sec rs" disabled>Resend (30s)</button><button class="sec ch">Change number</button></div>';
    var err = c.querySelector(".err"), rs = c.querySelector(".rs"), left = 30;
    var timer = setInterval(function () { left--; rs.textContent = left > 0 ? "Resend (" + left + "s)" : "Resend"; if (left <= 0) { rs.disabled = false; clearInterval(timer); } }, 1000);
    c.querySelector(".cd").focus();
    c.querySelector(".ch").onclick = function () { clearInterval(timer); c.remove(); leadForm(phone); };
    rs.onclick = function () { rs.disabled = true; api("/api/otp/send", { name: name, phone: phone, consent: true }).then(function () { clearInterval(timer); codeStep(c, name, phone, shown); }).catch(function (e) { err.textContent = e.message; rs.disabled = false; }); };
    c.querySelector(".vf").onclick = function () {
      var btn = this; btn.disabled = true; err.textContent = "";
      api("/api/otp/verify", { phone: phone, code: c.querySelector(".cd").value, messages: history, page: location.href }).then(function () {
        clearInterval(timer); c.remove();
        lead = { name: name, verified: true }; saveLeadState();
        botSay("You're verified, " + name.split(" ")[0] + "! The right specialist will reach out to you on WhatsApp or phone shortly. Meanwhile, ask me anything else.");
      }).catch(function (e) { err.textContent = e.message; btn.disabled = false; });
    };
  }

  // After MAXQ questions the chat closes; the callback form stays available.
  function lockChat(quiet) {
    input.disabled = true; sendBtn.disabled = true;
    input.placeholder = "Chat limit reached (" + MAXQ + " questions)";
    if (!quiet) {
      add("assistant", lead.verified ? "That's the end of this chat. Our team has your details and will contact you soon!" : "That's all the questions for this chat. Share your name and number and our team will contact you to continue.");
      if (!lead.verified && !root.querySelector(".card")) leadForm("");
    }
  }

  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-20))); } catch (e) {} }

  root.querySelector(".fab").onclick = function () {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) {
      render(); input.focus();
      if (history.filter(function (m) { return m.role === "user"; }).length >= MAXQ) lockChat();
    }
  };
  root.querySelector(".x").onclick = function () { panel.classList.remove("open"); };
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });

  form.onsubmit = async function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q || busy) return;
    busy = true; sendBtn.disabled = true; input.value = "";
    history.push({ role: "user", content: q });
    add("user", q);
    var bubble = add("assistant", "");
    bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    var answer = "";
    try {
      var res = await fetch(API + "/api/chat?site=" + encodeURIComponent(SITE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, lead: lead, sessionId: SID }),
      });
      if (!res.ok) {
        var j = {}; try { j = await res.json(); } catch (x) {}
        if (j.error === "limit") { history.pop(); bubble.remove(); log.lastChild && log.lastChild.remove(); lockChat(); busy = false; return; }
        throw new Error(j.error || "Request failed");
      }
      var reader = res.body.getReader(), dec = new TextDecoder(), buf = "";
      while (true) {
        var r = await reader.read();
        if (r.done) break;
        buf += dec.decode(r.value, { stream: true });
        var parts = buf.split("\n\n"); buf = parts.pop();
        parts.forEach(function (p) {
          if (p.indexOf("data: ") !== 0) return;
          var ev = JSON.parse(p.slice(6));
          if (ev.t) { answer += ev.t; bubble.innerHTML = md(answer.replace(/\n?\[\[[A-Z_]*\]?\]?\s*$/, "")); log.scrollTop = log.scrollHeight; }
          if (ev.error) { answer = answer || ev.error; bubble.innerHTML = md(answer); }
        });
      }
    } catch (err) {
      answer = answer || (err.message && err.message.length < 120 ? err.message : "Sorry, I couldn't reach the server. Please try again.");
      bubble.innerHTML = md(answer);
    }
    history.push({ role: "assistant", content: answer || "…" });
    save();
    var asked = history.filter(function (m) { return m.role === "user"; }).length;
    if (!lead.verified && (MARK.test(answer) || asked >= ASKAT)) leadForm(q);
    if (asked >= MAXQ) { busy = false; lockChat(true); return; }
    busy = false; if (!input.disabled) { sendBtn.disabled = false; input.focus(); }
  };
})();
