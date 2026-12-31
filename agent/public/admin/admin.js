/* Monogram admin panel (staff only). Plain DOM, no innerHTML with data: every value goes in as text. */
(function () {
  "use strict";
  var app = document.getElementById("app");
  var nav = document.querySelector(".nav");
  var me = null;
  var justCreated = null; // show the "registered" banner once after registration

  // ---------- helpers ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { add(el, x); });
    el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function render() { app.textContent = ""; for (var i = 0; i < arguments.length; i++) add(app, arguments[i]); window.scrollTo(0, 0); }
  function toast(msg) {
    var t = document.querySelector(".toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function api(method, url, body) {
    return fetch("/admin/api" + url, {
      method: method,
      credentials: "same-origin",
      headers: Object.assign({ "X-Requested-With": "monogram-admin" }, body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && url !== "/login") { me = null; route(); }
        if (!r.ok) { var e = new Error(j.error || "Request failed (" + r.status + ")"); e.field = j.field; e.body = j; throw e; }
        return j;
      });
    });
  }
  function fmtDate(s) { if (!s) return "—"; var d = new Date(s); return isNaN(d) ? s : d.toLocaleString(); }
  function pill(text, kind) { return h("span", { class: "pill" + (kind ? " pill--" + kind : ""), text: text }); }
  function statusPill(t) { return t.status === "active" ? pill("Active", "ok") : pill("Paused", "warn"); }
  function crawlPill(c, queued) {
    if (queued) return pill("Crawl queued", "warn");
    if (!c) return pill("Not crawled yet", "warn");
    return c.status === "succeeded" ? pill("OK · " + (c.pages || 0) + " pages", "ok") : c.status === "rejected" ? pill("Rejected", "bad") : pill(c.status, c.status === "failed" ? "bad" : "");
  }
  var MODES = {
    open: ["Open chat", "Anyone can ask questions. No sign-in, no lead form."],
    lead_form: ["Lead form", "Anyone can chat; the assistant offers a WhatsApp call-back form when there's interest."],
    required_otp: ["WhatsApp sign-in first", "Visitors verify their mobile number by WhatsApp code before the first answer."],
  };

  // ---------- routing ----------
  function route() {
    if (location.hash === "#/terms") return showTerms();
    if (!me) return showLogin();
    nav.hidden = false;
    document.querySelector(".who").textContent = me.email;
    var parts = (location.hash.replace(/^#\/?/, "") || "tenants").split("/");
    document.querySelectorAll("[data-nav]").forEach(function (a) { a.classList.toggle("on", a.dataset.nav === parts[0]); });
    if (parts[0] === "new") return showRegister();
    if (parts[0] === "t" && parts[1]) {
      if (parts[2] === "edit") return loadThen(parts[1], showForm);
      if (parts[2] === "leads") return showLeads(parts[1]);
      var fresh = justCreated === parts[1]; justCreated = null;
      return loadThen(parts[1], function (t) { showTenant(t, fresh); });
    }
    showList();
  }
  window.addEventListener("hashchange", route);
  document.getElementById("logout").onclick = function () { api("POST", "/logout").finally(function () { me = null; location.hash = ""; route(); }); };

  // ---------- login ----------
  function showLogin(setupNeeded) {
    nav.hidden = true;
    if (setupNeeded) {
      return render(h("div", { class: "card login" }, h("h1", { text: "Set up the first staff account" }),
        h("p", { class: "muted" }, "The admin login is set on the server, so no one can sign up from the internet. Add these two lines to the backend's .env (password 6+ characters), restart the server, then reload:"),
        h("pre", { class: "embed", text: "ADMIN_EMAIL=you@yourcompany.com\nADMIN_PASSWORD=a-long-password-phrase" })));
    }
    var err = h("div", { class: "form-error", hidden: true });
    var form = h("form", { onsubmit: function (e) {
      e.preventDefault();
      var btn = form.querySelector("button"); btn.disabled = true; err.hidden = true;
      api("POST", "/login", { email: form.email.value, password: form.password.value })
        .then(function (j) { me = { email: j.email }; if (!location.hash || location.hash === "#/login") location.hash = "#/tenants"; route(); })
        .catch(function (e2) { err.textContent = e2.message; err.hidden = false; btn.disabled = false; });
    } },
      err,
      h("label", { class: "f" }, "Email", h("input", { type: "email", name: "email", autocomplete: "username", required: true })),
      h("label", { class: "f" }, "Password", h("input", { type: "password", name: "password", autocomplete: "current-password", required: true })),
      h("button", { class: "btn btn--primary", type: "submit", text: "Sign in" }),
      h("p", { class: "terms-line" }, "By signing in you agree to the ", h("a", { href: "#/terms", text: "Terms and conditions" }), "."));
    render(h("div", { class: "card login" }, h("h1", { text: "Staff sign-in" }), h("p", { class: "lead-text", text: "Register websites for the Monogram AI assistant and get their embed code." }), form));
    form.email.focus();
  }

  // ---------- tenant list ----------
  function showList() {
    render(h("p", { class: "muted", text: "Loading tenants…" }));
    api("GET", "/tenants").then(function (j) {
      var rows = j.tenants.map(function (t) {
        return h("tr", { class: "click", onclick: function () { location.hash = "#/t/" + t.id; } },
          h("td", null, h("b", { text: t.name }), h("div", { class: "muted", text: t.websiteUrl })),
          h("td", null, h("code", { class: "inline", text: t.id })),
          h("td", null, statusPill(t)),
          h("td", { text: (MODES[t.mode] || [t.mode])[0] }),
          h("td", null, crawlPill(t.lastCrawl, t.crawlQueued), h("div", { class: "muted", text: t.lastCrawl ? fmtDate(t.lastCrawl.finishedAt) : "" })),
          h("td", { text: t.verifiedLeads + " / " + t.leads }),
          h("td", { text: String(t.questionsToday) }));
      });
      render(
        h("div", { class: "spread" }, h("div", null, h("h1", { text: "Tenants" }), h("p", { class: "lead-text", text: j.tenants.length + " website" + (j.tenants.length === 1 ? "" : "s") + " using the assistant." })),
          h("a", { class: "btn btn--primary", href: "#/new", text: "+ Register tenant" })),
        h("div", { class: "card table-wrap" }, j.tenants.length
          ? h("table", null, h("thead", null, h("tr", null, ["Website", "ID", "Status", "Visitor sign-in", "Last crawl", "Leads (verified / all)", "Questions today"].map(function (x) { return h("th", { text: x }); }))), h("tbody", null, rows))
          : h("div", { class: "empty" }, h("p", { text: "No tenants yet." }), h("a", { class: "btn btn--primary", href: "#/new", text: "Register the first tenant" }))));
    }).catch(function (e) { render(h("div", { class: "form-error", text: e.message })); });
  }

  // ---------- register / edit ----------
  function field(label, input, opts) {
    opts = opts || {};
    return h("label", { class: "f" + (opts.full ? " full" : "") },
      h("span", null, label, opts.required ? h("span", { class: "req", text: " *" }) : null),
      input,
      opts.hint ? h("small", { text: opts.hint }) : null,
      h("span", { class: "field-error", "data-error-for": input.name }));
  }
  function input(name, attrs) { return h("input", Object.assign({ type: "text", name: name, id: "f-" + name }, attrs || {})); }

  function showForm(existing) {
    var editing = Boolean(existing);
    var v = editing ? existing.form : { mode: "lead_form", timezone: "Asia/Kolkata", color: "#f26a21", maxQuestions: 20, countryCodes: "91" };
    var zones = (Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : ["Asia/Kolkata", "UTC"]);
    if (zones.indexOf(v.timezone) < 0) zones = [v.timezone].concat(zones);
    var tz = h("select", { name: "timezone", id: "f-timezone" }, zones.map(function (z) { return h("option", { value: z, text: z, selected: z === v.timezone }); }));
    var formErr = h("div", { class: "form-error", hidden: true });

    var modeCards = h("div", { class: "modes" }, Object.keys(MODES).map(function (m) {
      return h("label", { class: "mode" }, h("input", { type: "radio", name: "mode", value: m, checked: v.mode === m }), h("div", null, h("b", { text: MODES[m][0] }), h("span", { text: MODES[m][1] })));
    }));

    var urlInput = input("websiteUrl", { type: "url", placeholder: "https://example.com", required: true, value: v.websiteUrl || "", autocomplete: "off" });

    var form = h("form", { novalidate: true, onsubmit: submit },
      formErr,
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "1. Website" }), h("span", { text: "The site the assistant will learn from and appear on" })),
        h("div", { class: "grid" },
          h("label", { class: "f full" }, h("span", null, "Website URL", h("span", { class: "req", text: " *" })), urlInput, h("span", { class: "field-error", "data-error-for": "websiteUrl" })),
          field("Business name", input("businessName", { required: true, maxlength: "100", value: v.businessName || "" }), { required: true }),
          field("Tenant ID", input("tenantId", { required: true, maxlength: "40", pattern: "[a-z0-9-]+", value: v.tenantId || "", readonly: editing }), { required: true, hint: editing ? "Can't be changed." : "Lowercase letters, digits and dashes. Used in the admin only." }),
          field("Other websites", h("textarea", { name: "sites", placeholder: "https://pay.example.com\nhttps://example.com/blog", text: v.sites || "" }), { full: true, hint: "Optional, one per line. A subdomain (https://pay.example.com) or a section of a site (https://example.com/blog). Each is read by the assistant every night, and the same embed code works on it." }))),
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "2. Contact person" }), h("span", { text: "Who we talk to at the tenant" })),
        h("div", { class: "grid" },
          field("Full name", input("contactName", { maxlength: "100", autocomplete: "off", value: v.contactName || "" }), { hint: "Optional" }),
          field("Email", input("contactEmail", { type: "email", maxlength: "200", autocomplete: "off", value: v.contactEmail || "" }), { hint: "Optional" }),
          field("Phone", input("contactPhone", { type: "tel", maxlength: "20", autocomplete: "off", value: v.contactPhone || "" }), { hint: "Optional" }))),
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "3. Assistant" }), h("span", { text: "How visitors use it" })),
        h("div", { class: "grid" },
          h("div", { class: "full" }, h("span", { class: "f" }, h("span", null, "Visitor sign-in", h("span", { class: "req", text: " *" }))), h("div", { class: "gap8" }), modeCards, h("span", { class: "field-error", "data-error-for": "mode" })),
          field("Questions per chat", input("maxQuestions", { type: "number", min: "1", max: "200", value: v.maxQuestions || 20 }), { hint: "After this, the chat closes and offers a call-back." }),
          field("Brand colour", input("color", { type: "color", value: v.color || "#f26a21" }), { hint: "Colour of the assistant button and links." }),
          field("Contact page URL", input("contactUrl", { type: "url", placeholder: "https://example.com/contact", value: v.contactUrl || "" }), { hint: "Where the assistant sends visitors it can't help. Defaults to the website." }),
          field("Greeting", input("greeting", { maxlength: "300", placeholder: "Hi! How can we help?", value: v.greeting || "" }), { hint: "Optional first message." }),
          field("Rules for the assistant", h("textarea", { name: "instructions", maxlength: "6000", placeholder: "e.g. Always mention the free consultation. Never quote delivery dates.", text: v.instructions || "" }), { full: true, hint: "Optional. Company-specific rules; facts should be on the website or in pinned knowledge." }))),
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "4. Leads" }), h("span", { text: "Where new enquiries go" })),
        h("div", { class: "grid" },
          field("Team WhatsApp numbers for alerts", input("alertNumbers", { placeholder: "+919800000000, +918800000000", autocomplete: "off", value: v.alertNumbers || "" }), { hint: "Separate numbers with commas. Every number gets an alert when a visitor asks for a code (UNVERIFIED) and when they verify (VERIFIED). Needs the tenant's own Interakt key (below). Empty = no alerts." }),
          field("WhatsApp alert template", input("alertTemplate", { placeholder: "compubrain_new_web2", value: v.alertTemplate || "" }), { hint: "Approved Interakt template: status, name, phone, email, page, message." }),
                    field("Allowed country codes", input("countryCodes", { value: v.countryCodes || "91" }), { hint: "Who can receive sign-in codes, e.g. 91, 971. Use * for any country." }))),
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "Lead database (MySQL)" }), h("span", { text: "Table chatbot, in the tenant's own database" })),
        h("div", { class: "grid" },
          field("db_server", input("db_server", { value: v.db_server || "", autocomplete: "off", spellcheck: "false", placeholder: "db.example.com:3306" }), { hint: "Leave empty to keep the current database." }),
          field("db_username", input("db_username", { value: v.db_username || "", autocomplete: "off", spellcheck: "false" })),
          field("db_password", input("db_password", { type: "password", autocomplete: "new-password", placeholder: existing && existing.leadDb ? "•••••••• (unchanged)" : "" }), { hint: "Leave empty to keep the saved password." }),
          field("db_database", input("db_database", { value: v.db_database || "", autocomplete: "off", spellcheck: "false" })))),
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "WhatsApp codes (Interakt)" }), h("span", { text: "Whose WhatsApp number sends the sign-in codes" })),
        h("div", { class: "grid" },
          field("Interakt API key", input("interakt_api_key", { type: "password", autocomplete: "new-password", spellcheck: "false", placeholder: existing && existing.whatsapp === "own" ? "•••••••• (unchanged)" : "Using the platform key" }), { hint: existing && existing.whatsapp === "own" ? "The tenant's own key is saved. Leave empty to keep it." : "Optional. Leave empty to keep sending codes from the platform's WhatsApp number." }),
          existing && existing.whatsapp === "own"
            ? h("label", { class: "f check-line" }, h("input", { type: "checkbox", name: "interakt_remove", id: "f-interakt_remove" }), h("span", { text: "Remove the saved key and use the platform's number again" }))
            : null)),
      h("section", { class: "card" },
        h("div", { class: "section-title" }, h("h2", { text: "5. Updates" }), h("span", { text: "Nightly crawl between 23:00 and 23:59" })),
        h("div", { class: "grid" },
          field("Time zone", tz, { required: true, hint: "The site is re-read every night at 23:xx in this time zone." }),
          null)),
      h("div", { class: "actions-bar" },
        h("a", { class: "btn", href: editing ? "#/t/" + existing.id : "#/tenants", text: "Cancel" }),
        h("button", { class: "btn btn--primary", type: "submit", text: editing ? "Save changes" : "Register tenant & get embed code" })));

    function clearErrors() {
      formErr.hidden = true;
      form.querySelectorAll(".invalid").forEach(function (x) { x.classList.remove("invalid"); });
      form.querySelectorAll("[data-error-for]").forEach(function (x) { x.textContent = ""; });
    }
    function showError(e) {
      var slot = e.field && form.querySelector('[data-error-for="' + e.field + '"]');
      if (slot) {
        slot.textContent = e.message;
        var el = form.querySelector('[name="' + e.field + '"]');
        if (el) { el.classList.add("invalid"); el.focus(); }
      } else { formErr.textContent = e.message; formErr.hidden = false; window.scrollTo(0, 0); }
    }
    function submit(e) {
      e.preventDefault();
      clearErrors();
      var data = {};
      ["websiteUrl", "businessName", "tenantId", "contactName", "contactEmail", "contactPhone", "maxQuestions", "color", "contactUrl", "greeting", "instructions", "alertNumbers", "alertTemplate", "countryCodes", "timezone", "sites", "db_server", "db_username", "db_password", "db_database", "interakt_api_key"].forEach(function (k) { data[k] = form[k].value; });
      data.interakt_remove = Boolean(form.interakt_remove && form.interakt_remove.checked);
      data.mode = (form.querySelector('input[name="mode"]:checked') || {}).value;
      data.maxQuestions = Number(data.maxQuestions);
      var required = [["websiteUrl", "Enter the website address."], ["businessName", "Enter the business name."]];
      for (var i = 0; i < required.length; i++) if (!String(data[required[i][0]]).trim()) return showError({ field: required[i][0], message: required[i][1] });
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      api("PUT", "/tenants/" + encodeURIComponent(existing.id), data)
        .then(function (t) { toast("Saved"); location.hash = "#/t/" + t.id; })
        .catch(function (err) { showError(err); btn.disabled = false; });
    }

    render(h("h1", { text: editing ? "Edit " + existing.name : "Register a tenant" }),
      h("p", { class: "lead-text", text: editing ? "Changes apply to the live assistant within a few seconds." : "Fill in the details below. You'll get the embed code to give the tenant right away, and the website is read within a minute." }),
      form);
    (editing ? form.businessName : urlInput).focus();
  }

  // ---------- register: URL + name only, the server works out the rest ----------
  function showRegister() {
    var err = h("div", { class: "form-error", hidden: true });
    var url = input("websiteUrl", { type: "url", placeholder: "https://example.com", required: true, autocomplete: "off" });
    var name = input("name", { required: true, maxlength: "100", placeholder: "e.g. Example Bakery", autocomplete: "off" });
    var dbServer = input("db_server", { required: true, placeholder: "db.example.com or 203.0.113.10:3306", autocomplete: "off", spellcheck: "false" });
    var dbUser = input("db_username", { required: true, autocomplete: "off", spellcheck: "false" });
    var dbPass = input("db_password", { type: "password", required: true, autocomplete: "new-password" });
    var dbName = input("db_database", { required: true, autocomplete: "off", spellcheck: "false" });
    var interakt = input("interakt_api_key", { type: "password", autocomplete: "new-password", spellcheck: "false", placeholder: "Optional" });
    var sites = h("textarea", { name: "sites", id: "f-sites", placeholder: "https://pay.example.com\nhttps://example.com/blog" });
    var alertNums = input("alertNumbers", { placeholder: "+919800000000, +918800000000", autocomplete: "off" });
    var alertTpl = input("alertTemplate", { placeholder: "e.g. new_lead_alert", autocomplete: "off", spellcheck: "false" });
    var btn = h("button", { class: "btn btn--primary", type: "submit", text: "Register & get embed code" });
    var form = h("form", { novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      err.hidden = true;
      form.querySelectorAll("[data-error-for]").forEach(function (x) { x.textContent = ""; });
      form.querySelectorAll(".invalid").forEach(function (x) { x.classList.remove("invalid"); });
      var data = { websiteUrl: url.value.trim(), name: name.value.trim(), db_server: dbServer.value.trim(), db_username: dbUser.value.trim(), db_password: dbPass.value, db_database: dbName.value.trim(), interakt_api_key: interakt.value.trim(), sites: sites.value.trim(), alertNumbers: alertNums.value.trim(), alertTemplate: alertTpl.value.trim() };
      if (!data.websiteUrl) return fail({ field: "websiteUrl", message: "Enter the website address." });
      if (data.name.length < 2) return fail({ field: "name", message: "Enter a name (at least 2 characters)." });
      var need = [["db_server", "Enter the database server."], ["db_username", "Enter the database username."], ["db_password", "Enter the database password."], ["db_database", "Enter the database name."]];
      for (var i = 0; i < need.length; i++) if (!data[need[i][0]]) return fail({ field: need[i][0], message: need[i][1] });
      if (data.alertNumbers && !data.alertTemplate) return fail({ field: "alertTemplate", message: "Enter the approved WhatsApp template name for team alerts." });
      if (data.alertNumbers && !data.interakt_api_key) return fail({ field: "interakt_api_key", message: "Team alerts are sent from the tenant's own WhatsApp Business number: enter its Interakt API key, or remove the alert numbers." });
      btn.disabled = true; btn.textContent = "Checking website and database…";
      api("POST", "/tenants", data)
        .then(function (t) { justCreated = t.id; location.hash = "#/t/" + t.id; })
        .catch(function (e2) { fail(e2); btn.disabled = false; btn.textContent = "Register & get embed code"; });
    } },
      err,
      h("div", { class: "section-title" }, h("h2", { text: "Website" })),
      h("div", { class: "grid" },
        field("Website URL", url, { required: true, hint: "The tenant's website, e.g. https://example.com" }),
        field("Name", name, { required: true, hint: "Shown to visitors in the assistant. The tenant itself is saved under its website address, e.g. rajoo.com." }),
        field("Other websites", sites, { full: true, hint: "Optional, one per line. A subdomain (https://pay.example.com) or a section of a site (https://example.com/blog). Each is read by the assistant every night, and the same embed code works on it." })),
      h("div", { class: "section-title mt16" }, h("h2", { text: "Lead database (MySQL)" }), h("span", { text: "Where this tenant's leads and chats are saved" })),
      h("div", { class: "grid" },
        field("db_server", dbServer, { required: true, hint: "Host name or IP; add :port if it isn't 3306." }),
        field("db_username", dbUser, { required: true }),
        field("db_password", dbPass, { required: true, hint: "Stored encrypted on our server. Never shown again." }),
        field("db_database", dbName, { required: true, hint: "The database (schema) name." })),
      h("p", { class: "muted small" }, "Leads go into table ", h("code", { class: "inline", text: "chatbot" }), " with the same columns as compubrain.com (id, name, phone, verified, page, ip, conversations, last_session, datetime). It is created automatically if it doesn't exist. The MySQL user needs CREATE, SELECT, INSERT and UPDATE on this database, and the server must accept remote connections from our server."),
      h("div", { class: "section-title mt16" }, h("h2", { text: "WhatsApp (Interakt)" }), h("span", { text: "Sign-in codes and lead alerts" })),
      h("div", { class: "grid" },
        field("Team WhatsApp numbers for lead alerts", alertNums, { hint: "Optional. Separate numbers with commas. Every number gets a WhatsApp alert when a visitor asks for a code (UNVERIFIED) and when they verify (VERIFIED). Leave empty for no alerts." }),
        field("Alert template name", alertTpl, { hint: "Needed with alert numbers: an approved Interakt template with 6 body values: status, name, phone, email, page, message (like compubrain_new_web2)." }),
        field("Interakt API key", interakt, { hint: "The tenant's own key, from Interakt → Settings → Developer Setting. Required when alert numbers are entered. Stored encrypted, never shown again. Without it, sign-in codes come from the platform's WhatsApp number and no alerts are sent." })),
      h("p", { class: "muted small" }, "With the tenant's own key, sign-in codes come from the tenant's WhatsApp Business number. Their Interakt account needs an approved authentication template named ", h("code", { class: "inline", text: "otp_verification" }), " with the code in the body and a copy-code button, the same as compubrain.com."),
      h("div", { class: "auto-note" },
        h("b", { text: "Done automatically after you register" }),
        h("ul", null,
          h("li", { text: "Checks that the website is reachable and follows its redirects to the real address." }),
          h("li", { text: "Saves the tenant under its website address (e.g. rajoo.com), so tenants are easy to find. The name is only shown in the assistant." }),
          h("li", { text: "Creates the tenant's embed key and the embed code to send them." }),
          h("li", { text: "Allows the assistant on the site with and without www." }),
          h("li", { text: "Picks the brand colour and contact page from the website when it can find them." }),
          h("li", { text: "Reads the whole website within a minute, then again every night between 23:00 and 23:59." }),
          h("li", { text: "Connects to the lead database and creates table chatbot if it's missing." }),
          h("li", { text: "Same experience as compubrain.com: visitors verify their mobile number with a WhatsApp code before the first answer, 20 questions per chat. Change it any time under Edit settings." }),
          h("li", { text: "Every lead (Unverified, then Verified) and every verified chat is saved in the tenant's agent table." }))),
      h("div", { class: "actions-bar" }, h("a", { class: "btn", href: "#/tenants", text: "Cancel" }), btn));
    function fail(e) {
      var slot = e.field && form.querySelector('[data-error-for="' + e.field + '"]');
      if (slot) { slot.textContent = e.message; var el = form.querySelector('[name="' + e.field + '"]'); if (el) { el.classList.add("invalid"); el.focus(); } }
      else { err.textContent = e.message; err.hidden = false; }
    }
    render(h("h1", { text: "Register a tenant" }),
      h("p", { class: "lead-text", text: "Enter the website and a name. You'll get the embed code to send the tenant straight away." }),
      h("section", { class: "card" }, form));
    url.focus();
  }

  // ---------- terms and conditions (security policy) ----------
  function showTerms() {
    nav.hidden = !me;
    document.querySelectorAll("[data-nav]").forEach(function (a) { a.classList.remove("on"); });
    render(h("p", { class: "muted", text: "Loading…" }));
    api("GET", "/policy").then(function (p) {
      function sec(title, items) { return h("section", { class: "card terms" }, h("h2", { text: title }), h("ul", null, items.map(function (x) { return h("li", null, x); }))); }
      render(
        h("div", { class: "spread" },
          h("div", null, h("h1", { text: "Terms and conditions" }), h("p", { class: "lead-text", text: "How sign-in, sessions and security work in Monogram Admin. Please read and remember these rules." })),
          h("a", { class: "btn", href: me ? "#/tenants" : "#/", text: me ? "Back to tenants" : "Back to sign-in" })),
        sec("1. Who can sign in", [
          "Only CompuBrain staff. Accounts are created by a server administrator; there is no public sign-up.",
          "You sign in with your work email and password only.",
          "Your account is personal. Never share your password or let someone else use your session.",
          p.ipAllowList ? "This panel only opens from approved office network addresses. From anywhere else it does not exist (page not found)." : "An administrator can limit this panel to approved office network addresses.",
        ]),
        sec("2. Passwords", [
          "At least " + p.minPasswordLength + " characters. A long phrase is easier to remember and harder to guess than a short complex word.",
          "Passwords are stored only as a salted scrypt hash. Nobody, including administrators, can read your password.",
          "The admin password is set by a server administrator in the server's .env file (ADMIN_PASSWORD) and takes effect when the server restarts. There is no reset by email.",
          "If you think your password is known to someone else, tell an administrator straight away.",
        ]),
        sec("3. Sign-in attempts and retries", [
          "Up to " + p.attemptsPerEmail + " sign-in attempts per email address in " + p.attemptWindowMin + " minutes.",
          "Up to " + p.attemptsPerIp + " sign-in attempts from one network address in " + p.attemptWindowMin + " minutes.",
          "After that, sign-in is blocked: wait " + p.attemptWindowMin + " minutes and try again. Every attempt counts, so check your password before you retry.",
          "The error message never says whether the email or the password was wrong. This protects accounts from guessing.",
          "Failed sign-ins are logged with the email and network address.",
        ]),
        sec("4. Sessions and sign-out", [
          "You are signed out automatically after " + p.idleTimeoutMin + " minutes without activity.",
          "Every session ends after " + p.maxSessionHours + " hours at most, even if you are active. Then sign in again.",
          "A server restart or update signs everyone out.",
          "Removing a staff account ends that person's sessions immediately.",
          "Always press Sign out on a shared or public computer.",
          "The session cookie cannot be read by scripts (HttpOnly), is sent only to this panel (Path=/admin, SameSite=Strict) and only over HTTPS in production.",
        ]),
        sec("5. Protection built into the panel", [
          "Requests from other websites are refused (cross-site request protection).",
          "A strict Content-Security-Policy blocks scripts from anywhere else. The panel is never shown inside another site's frame.",
          "Search engines are told not to index the panel, and pages are never cached.",
        ]),
        sec("6. Everything is recorded", [
          "Every sign-in, every tenant registration and change, every new embed key, every crawl request and every time leads are viewed is written to the audit log with your email and the time.",
          "Act as if every action will be reviewed, because it can be.",
        ]),
        sec("7. Tenants, embed keys and visitor data", [
          "Register a website only when its owner has agreed to use the assistant.",
          "The embed key in the code is public by design: it only works on the tenant's own website addresses. If it is copied to another site anyway, press New embed key; the old code stops working at once.",
          "Leads (visitor names and phone numbers) are personal data under India's DPDP Act. View them only for work, never copy them to personal devices or chats, and delete a visitor's data when they ask.",
          "Phone numbers are never written in full to server logs. Transcripts are deleted automatically after the retention period.",
          "Pausing a tenant hides the assistant on their website immediately.",
        ]),
        sec("8. Crawling", [
          "The assistant reads only public pages of the tenant's website and follows its robots.txt rules.",
          "A failed or suspicious crawl never replaces the last good copy; the assistant keeps answering from it.",
        ]));
    }).catch(function (e) { render(h("div", { class: "form-error", text: e.message })); });
  }

  // ---------- tenant detail ----------
  function loadThen(id, fn) {
    render(h("p", { class: "muted", text: "Loading…" }));
    api("GET", "/tenants/" + encodeURIComponent(id)).then(function (t) { fn(t); }).catch(function (e) { render(h("div", { class: "form-error", text: e.message }), h("a", { class: "btn", href: "#/tenants", text: "Back to tenants" })); });
  }

  function action(label, cls, fn) { return h("button", { type: "button", class: "btn " + (cls || ""), text: label, onclick: fn }); }

  function showTenant(t, justCreated) {
    var copyBtn = action("Copy code", "btn--primary btn--sm", function () {
      (navigator.clipboard ? navigator.clipboard.writeText(t.embedCode) : Promise.reject()).then(function () { toast("Embed code copied"); }, function () {
        var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Press Ctrl+C to copy");
      });
    });
    var pre = h("pre", { class: "embed", text: t.embedCode });
    function act(path, confirmText, done) {
      return function () {
        if (confirmText && !confirm(confirmText)) return;
        api("POST", "/tenants/" + encodeURIComponent(t.id) + path).then(function (nt) { toast(done); showTenant(nt); }).catch(function (e) { toast(e.message); });
      };
    }
    var history = t.crawlHistory.length
      ? h("table", null, h("thead", null, h("tr", null, ["Finished", "Result", "Pages", "Added / changed / removed", "Note"].map(function (x) { return h("th", { text: x }); }))),
          h("tbody", null, t.crawlHistory.map(function (r) {
            return h("tr", null, h("td", { text: fmtDate(r.finishedAt) }), h("td", null, crawlPill({ status: r.status, pages: r.pages })), h("td", { text: r.pages == null ? "—" : String(r.pages) }), h("td", { text: r.added + " / " + r.changed + " / " + r.removed }), h("td", { class: "muted", text: r.reason || "" }));
          })))
      : h("p", { class: "muted", text: t.crawlQueued || !t.lastCrawl ? "The first crawl starts within a minute (the worker process must be running)." : "No crawls yet." });

    // "Check database": connects with the saved login, sends anything waiting, and shows the newest rows.
    var dbBox = h("div", { class: "mt16", hidden: true });
    function checkDb(e) {
      var btn = e.currentTarget;
      btn.disabled = true; btn.textContent = "Checking…";
      api("POST", "/tenants/" + encodeURIComponent(t.id) + "/db-check").then(function (r) {
        dbBox.hidden = false;
        dbBox.textContent = "";
        if (!r.ok) {
          dbBox.appendChild(h("div", { class: "form-error", text: "Can't use the database (" + (r.where || "") + "): " + r.error + (r.waiting ? " · " + r.waiting + " lead(s) waiting, they are saved as soon as it works." : "") }));
          return;
        }
        dbBox.appendChild(h("div", { class: "success", text: "✓ Connected: " + r.where + " · " + r.rows + " row(s)" + (r.written ? " · just saved " + r.written + " waiting" : "") + (r.waiting ? " · still waiting: " + r.waiting + (r.lastError ? " (" + r.lastError + ")" : "") : "") }));
        if (r.latest.length) dbBox.appendChild(h("table", { class: "table" },
          h("thead", null, h("tr", null, ["id", "name", "phone", "verified", "datetime", "chat"].map(function (c) { return h("th", { text: c }); }))),
          h("tbody", null, r.latest.map(function (x) { return h("tr", null, h("td", { text: String(x.id) }), h("td", { text: x.name }), h("td", { text: x.phone }), h("td", { text: x.verified }), h("td", { text: x.datetime ? fmtDate(x.datetime) : "" }), h("td", { text: x.chatCharacters ? x.chatCharacters + " characters" : "—" })); }))));
        else dbBox.appendChild(h("p", { class: "muted", text: "The table is empty: no visitor has asked for a code since this database was set." }));
      }).catch(function (err) {
        dbBox.hidden = false; dbBox.textContent = ""; dbBox.appendChild(h("div", { class: "form-error", text: err.message || "Check failed" }));
      }).then(function () { btn.disabled = false; btn.textContent = "Check database"; });
    }

    render(
      justCreated ? h("div", { class: "success", text: "✓ " + t.name + " is registered. Give the tenant the embed code below." }) : null,
      h("div", { class: "spread" },
        h("div", null, h("h1", { text: t.name }), h("p", { class: "lead-text" }, h("a", { href: t.websiteUrl, target: "_blank", rel: "noopener noreferrer", text: t.websiteUrl }), " · ", statusPill(t), " ", crawlPill(t.lastCrawl, t.crawlQueued))),
        h("div", { class: "row" },
          h("a", { class: "btn", href: "#/t/" + t.id + "/edit", text: "Edit settings" }),
          h("a", { class: "btn", href: "#/t/" + t.id + "/leads", text: "Leads (" + t.leads + ")" }))),
      h("section", { class: "card" },
        h("div", { class: "embed-head" }, h("h2", { text: "Embed code for the tenant" }), copyBtn),
        pre,
        h("ol", { class: "steps" },
          h("li", null, "Paste it just before ", h("code", { class: "inline", text: "</body>" }), " on every page of " + [t.websiteUrl].concat(t.sites || []).join(", ") + " (in WordPress: a header/footer scripts plugin or the theme footer). The same code works on all of them."),
          h("li", { text: "The assistant only works on: " + t.allowedOrigins.join(", ") + ". Add other websites under Edit settings." }),
          h("li", null, "If the site has a Content-Security-Policy, allow ", h("code", { class: "inline", text: new URL(t.embedCode.match(/monogramUrl: "([^"]+)"/)[1]).origin }), " in script-src, connect-src, img-src and font-src."))),
      h("section", { class: "card" },
        h("h2", { text: "Status" }),
        h("dl", { class: "kv" },
          kv("Visitor sign-in", (MODES[t.mode] || [t.mode])[0]),
          kv("Websites", [t.websiteUrl].concat(t.sites || []).join(", ")),
          kv("Nightly update", t.nightlyCrawl),
          kv("Knowledge", t.snapshot ? t.snapshot.pages + " pages · " + fmtDate(t.snapshot.createdAt) : "Not crawled yet"),
          kv("Lead database", t.leadDb ? t.leadDb.username + "@" + t.leadDb.server + " / " + t.leadDb.database + " · table " + t.leadDb.table : "Not set"),
          kv("Last database write", !t.leadDb ? "—" : t.leadDb.lastError ? "Failing: " + t.leadDb.lastError + (t.leadDb.queued ? " (" + t.leadDb.queued + " waiting, retried every minute)" : "") : t.leadDb.lastOkAt ? "OK · " + fmtDate(t.leadDb.lastOkAt) : "No leads yet"),
          kv("WhatsApp codes sent from", t.whatsapp === "own" ? "Tenant's own Interakt number" : "Platform's Interakt number (no tenant key saved)"),
          kv("Digidend", t.digidend ? t.digidend + " · every inquiry, plus each chat 30 minutes after its last message" : "Off"),
          kv("Lead alerts on WhatsApp", t.form.alertNumbers ? t.form.alertNumbers + " · template " + t.form.alertTemplate + (t.whatsapp === "own" ? "" : " · paused: no Interakt key") : "Off (no team numbers)"),
          kv("Questions today / this month", t.usage.today.questions + " / " + t.usage.month.questions),
          kv("Leads verified / all", t.verifiedLeads + " / " + t.leads),
          kv("Registered", fmtDate(t.createdAt))),
        dbBox,
        h("div", { class: "row mt16" },
          t.leadDb ? action("Check database", "", checkDb) : null,
          action(t.crawlQueued ? "Crawl queued…" : "Crawl now", "", act("/crawl", null, "Crawl requested: the worker starts it within a minute")),
          t.status === "active"
            ? action("Pause assistant", "", act("/pause", "Pause the assistant on " + t.websiteUrl + "? Visitors will see it as unavailable.", "Paused"))
            : action("Resume assistant", "btn--primary", act("/resume", null, "Resumed")),
          action("New embed key", "btn--danger", act("/rotate-key", "Create a new key? The current embed code stops working immediately and the tenant must paste the new one.", "New key created: send the tenant the new code")),
          action("Refresh", "", function () { loadThen(t.id, showTenant); }))),
      h("section", { class: "card table-wrap" }, h("h2", { text: "Recent crawls" }), history),
      deleteCard(t));
  }

  // Delete: type the domain to confirm. Removes the tenant and everything stored for it on our server.
  function deleteCard(t) {
    var err = h("span", { class: "field-error", "data-error-for": "confirm" });
    var confirmInput = input("confirm", { placeholder: t.id, autocomplete: "off", spellcheck: "false", "aria-label": "Type " + t.id + " to confirm" });
    var btn = h("button", { type: "submit", class: "btn btn--danger-solid", text: "Delete tenant", disabled: true });
    confirmInput.addEventListener("input", function () { btn.disabled = confirmInput.value.trim().toLowerCase() !== t.id; err.textContent = ""; });
    return h("section", { class: "card danger-zone" },
      h("h2", { text: "Delete tenant" }),
      h("p", { class: "muted" }, "Deletes ", h("b", { text: t.name + " (" + t.id + ")" }), " for good: the embed code stops working at once, and everything we store for it is removed: crawled pages, leads, chats, usage, its Interakt key and database login. Leads already saved in the tenant's own MySQL database stay there. This can't be undone."),
      h("form", { class: "row mt16", onsubmit: function (e) {
        e.preventDefault();
        if (btn.disabled) return;
        btn.disabled = true; btn.textContent = "Deleting…";
        api("DELETE", "/tenants/" + encodeURIComponent(t.id), { confirm: confirmInput.value.trim() })
          .then(function () { toast(t.name + " was deleted"); location.hash = "#/tenants"; })
          .catch(function (e2) { err.textContent = e2.message; btn.disabled = false; btn.textContent = "Delete tenant"; });
      } },
        h("label", { class: "f grow" }, h("span", null, "Type ", h("code", { class: "inline", text: t.id }), " to confirm"), confirmInput, err),
        btn));
  }
  function kv(k, v) { return h("div", null, h("dt", { text: k }), h("dd", { text: v })); }

  // ---------- leads ----------
  function showLeads(id) {
    render(h("p", { class: "muted", text: "Loading leads…" }));
    api("GET", "/tenants/" + encodeURIComponent(id) + "/leads").then(function (j) {
      render(h("div", { class: "spread" }, h("div", null, h("h1", { text: "Leads" }), h("p", { class: "lead-text", text: "Visitors who shared their number with the assistant (newest first). Viewing is recorded in the audit log." })), h("a", { class: "btn", href: "#/t/" + id, text: "Back" })),
        h("div", { class: "card table-wrap" }, j.leads.length
          ? h("table", null, h("thead", null, h("tr", null, ["Name", "Mobile", "Status", "Page", "Last seen"].map(function (x) { return h("th", { text: x }); }))),
              h("tbody", null, j.leads.map(function (l) {
                return h("tr", null, h("td", { text: l.name }), h("td", null, h("a", { href: "https://wa.me/" + l.phone.replace(/\D/g, ""), target: "_blank", rel: "noopener noreferrer", text: l.phone })), h("td", null, l.verified ? pill("Verified", "ok") : pill("Unverified", "warn")), h("td", { class: "muted", text: l.page || "" }), h("td", { text: fmtDate(l.lastSeen) }));
              })))
          : h("div", { class: "empty", text: "No leads yet." })));
    }).catch(function (e) { render(h("div", { class: "form-error", text: e.message })); });
  }

  // ---------- start ----------
  api("GET", "/me").then(function (j) {
    if (j.setupNeeded) return showLogin(true);
    me = j.signedIn ? { email: j.email } : null;
    route();
  }).catch(function () { render(h("div", { class: "form-error", text: "Can't reach the server." })); });
})();
