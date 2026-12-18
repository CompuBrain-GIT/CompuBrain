import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment, useState, useRef, useMemo, useEffect } from "react";
import { Link } from "react-router";
import { s as searchSite, X } from "./search-BCSTqHIA.js";
import { c as createLucideIcon, z as contactForm, E as deploy, A as ArrowRight, b as withBase } from "../entry-server.js";
import { p as postForm, d as digits, b as checkName, c as checkPhone, n as normaliseCode } from "./validation-Bse480ZJ.js";
import "react-dom/server";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]];
const LoaderCircle = createLucideIcon("loader-circle", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
      key: "1ffxy3"
    }
  ],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
];
const Send = createLucideIcon("send", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      key: "4pj2yx"
    }
  ],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }],
  ["path", { d: "M4 17v2", key: "vumght" }],
  ["path", { d: "M5 18H3", key: "zchphs" }]
];
const Sparkles = createLucideIcon("sparkles", __iconNode);
const TABLE_SEP_RE = /^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$/;
const HEADING_RE = /^(#{1,6})\s+(.+)$/;
const UL_RE = /^(\s*)(?:[-*•])\s+(.+)$/;
const OL_RE = /^(\s*)\d+[.)]\s+(.+)$/;
const HR_RE = /^\s*(?:[-*_]\s*){3,}$/;
const FENCE_RE = /^```/;
function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}
function parseAlignments(sepLine) {
  return splitTableRow(sepLine).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}
function renderInline(text, keyPrefix) {
  const tokenRe = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[^\s)]+)\)|`([^`\n]+)`|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|(https?:\/\/[^\s<)]+)/g;
  const nodes = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) nodes.push(text.slice(last, idx));
    if (m[1] && m[2]) {
      nodes.push(
        /* @__PURE__ */ jsx("a", { href: m[2], target: "_blank", rel: "noopener noreferrer", children: m[1] }, `${keyPrefix}-a-${k++}`)
      );
    } else if (m[3]) {
      nodes.push(/* @__PURE__ */ jsx("code", { children: m[3] }, `${keyPrefix}-c-${k++}`));
    } else if (m[4] || m[5]) {
      nodes.push(/* @__PURE__ */ jsx("strong", { children: m[4] || m[5] }, `${keyPrefix}-b-${k++}`));
    } else if (m[6]) {
      nodes.push(/* @__PURE__ */ jsx("em", { children: m[6] }, `${keyPrefix}-i-${k++}`));
    } else if (m[7]) {
      let url = m[7];
      let trailing = "";
      while (/[.,;:!?)]$/.test(url)) {
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      nodes.push(
        /* @__PURE__ */ jsx("a", { href: url, target: "_blank", rel: "noopener noreferrer", children: url }, `${keyPrefix}-u-${k++}`)
      );
      if (trailing) nodes.push(trailing);
    }
    last = idx + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
function parseList(lines, start, baseIndent) {
  const firstUl = lines[start].match(UL_RE);
  const firstOl = lines[start].match(OL_RE);
  const ordered = !firstUl && !!firstOl;
  const items = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      if (i + 1 < lines.length && (UL_RE.test(lines[i + 1]) || OL_RE.test(lines[i + 1]))) {
        const nextIndent = (lines[i + 1].match(/^(\s*)/)?.[1] ?? "").length;
        if (nextIndent >= baseIndent) {
          i++;
          continue;
        }
      }
      break;
    }
    const ul = line.match(UL_RE);
    const ol = line.match(OL_RE);
    const match = ul || ol;
    if (!match) break;
    const indent = match[1].length;
    const isOrdered = !ul && !!ol;
    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      if (items.length === 0) break;
      const nested = parseList(lines, i, indent);
      items[items.length - 1].children = nested.block;
      i = nested.next;
      continue;
    }
    if (isOrdered !== ordered) break;
    items.push({ text: match[2], children: null });
    i++;
  }
  return { block: { ordered, items }, next: i };
}
function renderList(block, keyPrefix) {
  const Tag = block.ordered ? "ol" : "ul";
  return /* @__PURE__ */ jsx(Tag, { children: block.items.map((item, idx) => /* @__PURE__ */ jsxs("li", { children: [
    renderInline(item.text, `${keyPrefix}-${idx}`),
    item.children ? renderList(item.children, `${keyPrefix}-${idx}-sub`) : null
  ] }, `${keyPrefix}-${idx}`)) }, keyPrefix);
}
function renderChatMarkdown(source) {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  let blockIdx = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (FENCE_RE.test(line.trim())) {
      const codeLines = [];
      i++;
      while (i < lines.length && !FENCE_RE.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        /* @__PURE__ */ jsx("pre", { children: /* @__PURE__ */ jsx("code", { children: codeLines.join("\n") }) }, `pre-${blockIdx++}`)
      );
      continue;
    }
    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1].trim())) {
      const headers = splitTableRow(line);
      const alignments = parseAlignments(lines[i + 1].trim());
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const key = `tbl-${blockIdx++}`;
      blocks.push(
        /* @__PURE__ */ jsx("div", { className: "overlay-chat__table-wrap", children: /* @__PURE__ */ jsxs("table", { className: "overlay-chat__table", children: [
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: headers.map((h, ci) => /* @__PURE__ */ jsx("th", { style: { textAlign: alignments[ci] ?? "left" }, children: renderInline(h, `${key}-h-${ci}`) }, ci)) }) }),
          /* @__PURE__ */ jsx("tbody", { children: rows.map((row, ri) => /* @__PURE__ */ jsx("tr", { children: headers.map((_, ci) => /* @__PURE__ */ jsx("td", { style: { textAlign: alignments[ci] ?? "left" }, children: renderInline(row[ci] ?? "", `${key}-r-${ri}-${ci}`) }, ci)) }, ri)) })
        ] }) }, key)
      );
      continue;
    }
    if (HR_RE.test(line)) {
      blocks.push(/* @__PURE__ */ jsx("hr", {}, `hr-${blockIdx++}`));
      i++;
      continue;
    }
    const heading = line.match(HEADING_RE);
    if (heading) {
      const level = heading[1].length;
      const key = `h-${blockIdx++}`;
      const content = renderInline(heading[2], key);
      if (level <= 2) blocks.push(/* @__PURE__ */ jsx("h3", { children: content }, key));
      else blocks.push(/* @__PURE__ */ jsx("h4", { children: content }, key));
      i++;
      continue;
    }
    if (line.trimStart().startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trimStart().startsWith(">")) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      const key = `q-${blockIdx++}`;
      blocks.push(
        /* @__PURE__ */ jsx("blockquote", { children: quoteLines.map((ql, qi) => /* @__PURE__ */ jsxs(Fragment, { children: [
          qi > 0 && /* @__PURE__ */ jsx("br", {}),
          renderInline(ql, `${key}-${qi}`)
        ] }, qi)) }, key)
      );
      continue;
    }
    const ul = line.match(UL_RE);
    const ol = line.match(OL_RE);
    if (ul || ol) {
      const indent = (ul || ol)[1].length;
      const parsed = parseList(lines, i, indent);
      blocks.push(renderList(parsed.block, `list-${blockIdx++}`));
      i = parsed.next;
      continue;
    }
    const paraLines = [];
    while (i < lines.length && lines[i].trim() !== "" && !FENCE_RE.test(lines[i].trim()) && !HEADING_RE.test(lines[i]) && !HR_RE.test(lines[i]) && !lines[i].trimStart().startsWith(">") && !UL_RE.test(lines[i]) && !OL_RE.test(lines[i]) && !(lines[i].includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1].trim()))) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      const key = `p-${blockIdx++}`;
      blocks.push(
        /* @__PURE__ */ jsx("p", { children: paraLines.map((pl, pi) => /* @__PURE__ */ jsxs(Fragment, { children: [
          pi > 0 && /* @__PURE__ */ jsx("br", {}),
          renderInline(pl, `${key}-${pi}`)
        ] }, pi)) }, key)
      );
    } else {
      i++;
    }
  }
  return /* @__PURE__ */ jsx("div", { className: "overlay-chat__md", children: blocks });
}
const CHAT_SITE = deploy.chatSiteId;
const CHAT_API_BASE = deploy.chatApiUrl.replace(/\/$/, "");
const MAX_QUESTIONS = 20;
const LIMIT_NOTICE = `That's the limit of ${MAX_QUESTIONS} questions for this chat. Our team has your details and will be in touch soon. To keep exploring, refresh the page to start a new conversation.`;
const LEAD_KEY = `sitechat-lead:${CHAT_SITE}`;
const AUTH_ENDPOINT = withBase("/api/chat.php");
const SEND_LOGO = withBase("/white-logo.svg");
const INTRO = "Every great conversation starts with an introduction. So, who's on the other side of the screen? 😉\n\nShare your name and mobile number to make this experience more personal. A quick number verification, and we'll be all set to get down to business and find the answers you're looking for.";
const LEAD_MARKER = /\n?\[\[LEAD_FORM\]\]\s*$/;
const PARTIAL_MARKER = /\n?\[\[[A-Z_]*\]?\]?\s*$/;
function readLead() {
  const l = readStored(window.sessionStorage, LEAD_KEY, {});
  if (isVerified(l)) return l;
  try {
    window.sessionStorage.removeItem(LEAD_KEY);
  } catch {
  }
  return {};
}
const isVerified = (l) => Boolean(l.verified && l.token && l.exp && l.exp * 1e3 > Date.now());
const firstError = (r, fallback) => r.error || Object.values(r.fields ?? {})[0] || fallback;
function readStored(storage, key, fallback) {
  try {
    const raw = storage?.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
const PAGE_SESSION_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
let pageHistory = [];
let introShown = false;
if (typeof window !== "undefined") {
  try {
    window.sessionStorage.removeItem(`sitechat:${CHAT_SITE}`);
    window.sessionStorage.removeItem(`sitechat:${CHAT_SITE}:sid`);
    window.localStorage.removeItem(LEAD_KEY);
  } catch {
  }
}
function SearchOverlay({
  onClose,
  initialMessage
}) {
  const [activeTab, setActiveTab] = useState("chat");
  const [q, setQ] = useState("");
  const [chatInput, setChatInput] = useState("");
  const sessionId = PAGE_SESSION_ID;
  const [history, setHistory] = useState(pageHistory);
  const [streamingReply, setStreamingReply] = useState(null);
  const [lead, setLead] = useState(() => typeof window !== "undefined" ? readLead() : {});
  const initialAsked = history.filter((m) => m.role === "user").length;
  const [chatLocked, setChatLocked] = useState(() => initialAsked >= MAX_QUESTIONS);
  const [limitNotice, setLimitNotice] = useState(
    () => initialAsked >= MAX_QUESTIONS && isVerified(lead) ? LIMIT_NOTICE : null
  );
  const [leadStage, setLeadStage] = useState(() => isVerified(lead) ? "none" : "form");
  const [leadName, setLeadName] = useState(() => lead.name || "");
  const [leadCountry, setLeadCountry] = useState(contactForm.defaultCountryCode);
  const [leadPhone, setLeadPhone] = useState("");
  const [leadShownPhone, setLeadShownPhone] = useState("");
  const [leadConsent, setLeadConsent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [leadError, setLeadError] = useState("");
  const [leadBusy, setLeadBusy] = useState(false);
  const [resendLeft, setResendLeft] = useState(0);
  const [statusText, setStatusText] = useState(() => {
    if (isVerified(lead) && lead.name) return `Verified · ${lead.name}`;
    if (initialAsked >= MAX_QUESTIONS) return `Chat limit reached (${MAX_QUESTIONS}/${MAX_QUESTIONS})`;
    return isVerified(lead) ? "Online · Ask me anything" : "Online · Verify your number to begin";
  });
  const [loading, setLoading] = useState(false);
  const verified = isVerified(lead);
  const [greeting] = useState(() => {
    if (isVerified(lead) && !introShown) {
      return `Welcome back${lead.name ? `, ${lead.name.split(" ")[0]}` : ""}! What can I help you find today?`;
    }
    introShown = true;
    return INTRO;
  });
  const historyRef = useRef(history);
  const leadRef = useRef(lead);
  const inputRef = useRef(null);
  const chatInputRef = useRef(null);
  const otpInputRef = useRef(null);
  const nameInputRef = useRef(null);
  const dialogRef = useRef(null);
  const messagesEndRef = useRef(null);
  const results = useMemo(() => searchSite(q), [q]);
  useEffect(() => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    d?.addEventListener("cancel", onCancel);
    return () => d?.removeEventListener("cancel", onCancel);
  }, [onClose]);
  useEffect(() => {
    if (loading) return;
    if (activeTab === "chat" && (leadStage !== "none" || chatLocked)) return;
    const raf = window.requestAnimationFrame(() => {
      const target = activeTab === "search" ? inputRef.current : chatInputRef.current;
      target?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab, loading, leadStage, chatLocked]);
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1 && e.key !== "Backspace") return;
      const active = document.activeElement;
      if (active && (["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName) || active.isContentEditable)) return;
      if (activeTab === "chat" && (loading || chatLocked || leadStage !== "none")) return;
      const target = activeTab === "search" ? inputRef.current : chatInputRef.current;
      target?.focus();
    };
    d.addEventListener("keydown", onKeyDown);
    return () => d.removeEventListener("keydown", onKeyDown);
  }, [activeTab, loading, leadStage, chatLocked]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, streamingReply, loading, leadStage, limitNotice]);
  useEffect(() => {
    if (leadStage === "otp") otpInputRef.current?.focus();
    if (leadStage === "form") {
      const raf = window.requestAnimationFrame(() => nameInputRef.current?.focus());
      return () => window.cancelAnimationFrame(raf);
    }
  }, [leadStage]);
  useEffect(() => {
    if (resendLeft <= 0) return;
    const t = window.setTimeout(() => setResendLeft((n) => n - 1), 1e3);
    return () => window.clearTimeout(t);
  }, [resendLeft]);
  const persistHistory = (next) => {
    historyRef.current = next;
    pageHistory = next;
    setHistory(next);
  };
  const persistLead = (next) => {
    leadRef.current = next;
    setLead(next);
    try {
      if (isVerified(next)) window.sessionStorage.setItem(LEAD_KEY, JSON.stringify(next));
      else window.sessionStorage.removeItem(LEAD_KEY);
    } catch {
    }
  };
  const appendAssistant = (content) => {
    persistHistory([...historyRef.current, { role: "assistant", content }]);
  };
  const lockChat = (quiet, currentLead = lead) => {
    setChatLocked(true);
    setStatusText(
      currentLead.verified && currentLead.name ? `Verified · ${currentLead.name}` : `Chat limit reached (${MAX_QUESTIONS}/${MAX_QUESTIONS})`
    );
    {
      setLimitNotice(
        currentLead.verified ? LIMIT_NOTICE : "That's all the questions for this chat. Share your name and number and our team will contact you to continue."
      );
      if (!currentLead.verified && leadStage === "none") {
        if (currentLead.name && !leadName) setLeadName(currentLead.name);
        setLeadError("");
        setLeadStage("form");
      }
    }
  };
  const handleChatSubmit = (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || loading || chatLocked) return;
    setChatInput("");
    void sendMessage(text);
  };
  const initialSentRef = useRef(false);
  useEffect(() => {
    if (initialSentRef.current) return;
    initialSentRef.current = true;
    const text = initialMessage?.trim();
    if (!text) return;
    if (chatLocked || !isVerified(leadRef.current)) {
      setChatInput(text);
      return;
    }
    void sendMessage(text);
  }, []);
  async function sendMessage(text) {
    const currentLead = leadRef.current;
    if (!isVerified(currentLead)) {
      setChatInput(text);
      setLeadStage("form");
      return;
    }
    const prevHistory = historyRef.current;
    const nextHistory = [...prevHistory, { role: "user", content: text }];
    persistHistory(nextHistory);
    setLoading(true);
    setStreamingReply("");
    setStatusText("Typing...");
    let answer = "";
    try {
      const res = await fetch(`${CHAT_API_BASE}/api/chat?site=${encodeURIComponent(CHAT_SITE)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory,
          lead: { name: currentLead.name, verified: true },
          sessionId,
          page: window.location.href,
          token: currentLead.token
        })
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        if (res.status === 401 && errBody.error === "verify") {
          persistHistory(prevHistory);
          persistLead({ name: currentLead.name });
          setChatInput(text);
          setLeadError("");
          setLeadStage("form");
          setStatusText("Online · Verify your number to begin");
          return;
        }
        if (errBody.error === "limit") {
          persistHistory(prevHistory);
          lockChat(false);
          return;
        }
        throw new Error(errBody.error || "Unable to reach assistant service.");
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error("Unable to read assistant stream.");
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const p of parts) {
          if (!p.startsWith("data: ")) continue;
          const ev = JSON.parse(p.slice(6));
          if (ev.t) {
            answer += ev.t;
            setStreamingReply(answer.replace(PARTIAL_MARKER, ""));
          }
          if (ev.error) {
            answer = answer || ev.error;
            setStreamingReply(answer);
          }
        }
      }
      const cleanAnswer = answer.replace(LEAD_MARKER, "").trim() || "…";
      const updatedHistory = [...nextHistory, { role: "assistant", content: cleanAnswer }];
      persistHistory(updatedHistory);
      if (cleanAnswer !== "…") {
        postForm(AUTH_ENDPOINT, {
          action: "log",
          token: currentLead.token,
          sessionId,
          question: text,
          answer: cleanAnswer
        }).catch(() => {
        });
      }
      const asked = updatedHistory.filter((m) => m.role === "user").length;
      if (asked >= MAX_QUESTIONS) {
        lockChat(false, currentLead);
      } else {
        setStatusText(currentLead.name ? `Verified · ${currentLead.name}` : "Online · Ask anything");
      }
    } catch (err) {
      const msg = err instanceof Error && err.message && err.message.length < 140 ? err.message : "Unable to reach assistant service.";
      persistHistory([...nextHistory, { role: "assistant", content: answer || msg }]);
      setStatusText("Connection Error");
    } finally {
      setStreamingReply(null);
      setLoading(false);
    }
  }
  const leadDetails = () => ({
    name: leadName.trim().replace(/\s+/g, " "),
    countryCode: normaliseCode(leadCountry),
    mobile: digits(leadPhone)
  });
  const handleSendOtp = async (e) => {
    e?.preventDefault();
    const d = leadDetails();
    const nameError = checkName(d.name);
    if (nameError) return setLeadError(nameError);
    const phoneError = checkPhone(d.countryCode, d.mobile);
    if (phoneError.countryCode || phoneError.mobile)
      return setLeadError(phoneError.countryCode || phoneError.mobile || "");
    if (!leadConsent) return setLeadError("Please tick the box so we're allowed to contact you.");
    setLeadBusy(true);
    setLeadError("");
    setStatusText("Sending WhatsApp code...");
    try {
      const res = await postForm(AUTH_ENDPOINT, { action: "send", ...d, page: window.location.href });
      if (!res.ok) {
        if (res.retryAfter) setResendLeft(res.retryAfter);
        throw new Error(firstError(res, "Couldn't send the WhatsApp code right now."));
      }
      setLeadShownPhone(`${d.countryCode} ${d.mobile}`);
      setOtpCode("");
      setResendLeft(res.resendIn ?? 30);
      setLeadStage("otp");
      setStatusText("Code sent on WhatsApp");
    } catch (err) {
      setLeadError(err instanceof Error && err.message ? err.message : "Couldn't send the WhatsApp code right now.");
      setStatusText("Online · Verify your number to begin");
    } finally {
      setLeadBusy(false);
    }
  };
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = digits(otpCode);
    if (code.length !== contactForm.otpLength)
      return setLeadError(`Enter the ${contactForm.otpLength}-digit code from WhatsApp.`);
    setLeadBusy(true);
    setLeadError("");
    setStatusText("Verifying code...");
    try {
      const d = leadDetails();
      const res = await postForm(AUTH_ENDPOINT, { action: "verify", ...d, otp: code });
      if (!res.ok || !res.token) {
        if (res.restart) setLeadStage("form");
        if (res.expired) setOtpCode("");
        throw new Error(firstError(res, "That code doesn't match. Check WhatsApp and try again."));
      }
      persistLead({ name: d.name, verified: true, token: res.token, exp: res.expiresAt });
      setLeadStage("none");
      setStatusText(`Verified · ${d.name}`);
      const waiting = chatInput.trim();
      appendAssistant(
        `Thanks, ${d.name.split(" ")[0]}, you're verified! ${waiting && !chatLocked ? "Let's get to your question." : "What can I help you find today?"}`
      );
      if (chatLocked) {
        setLimitNotice(LIMIT_NOTICE);
      } else if (waiting) {
        setChatInput("");
        void sendMessage(waiting);
      }
    } catch (err) {
      setLeadError(
        err instanceof Error && err.message ? err.message : "Couldn't check the code right now. Please try again."
      );
      setStatusText("Waiting for your WhatsApp code");
    } finally {
      setLeadBusy(false);
    }
  };
  return /* @__PURE__ */ jsx("dialog", { ref: dialogRef, className: "search-dialog search-dialog--chat", "aria-label": "Site search and AI assistant", children: /* @__PURE__ */ jsxs("div", { className: "search-dialog__inner container", children: [
    /* @__PURE__ */ jsxs("div", { className: "search-dialog__header", children: [
      /* @__PURE__ */ jsxs("div", { className: "search-dialog__start", children: [
        /* @__PURE__ */ jsxs("div", { className: "search-dialog__tabs", role: "tablist", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": activeTab === "chat",
              className: `search-dialog__tab ${activeTab === "chat" ? "is-active" : ""}`,
              onClick: () => setActiveTab("chat"),
              children: [
                /* @__PURE__ */ jsx(Sparkles, { size: 16, "aria-hidden": "true" }),
                /* @__PURE__ */ jsx("span", { children: "AI Assistant" })
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": activeTab === "search",
              className: `search-dialog__tab ${activeTab === "search" ? "is-active" : ""}`,
              onClick: () => setActiveTab("search"),
              children: /* @__PURE__ */ jsx("span", { children: "Site Directory" })
            }
          )
        ] }),
        activeTab === "chat" && /* @__PURE__ */ jsxs("div", { className: "overlay-chat__status overlay-chat__status--header", children: [
          /* @__PURE__ */ jsx("span", { className: "overlay-chat__status-indicator" }),
          /* @__PURE__ */ jsx("span", { className: "mono-label", children: statusText })
        ] })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "icon-btn", onClick: onClose, "aria-label": "Close search", children: /* @__PURE__ */ jsx(X, { size: 24, strokeWidth: 1.5, "aria-hidden": "true" }) })
    ] }),
    activeTab === "chat" ? /* @__PURE__ */ jsxs("div", { className: "overlay-chat", children: [
      /* @__PURE__ */ jsxs("div", { className: "overlay-chat__status overlay-chat__status--body", children: [
        /* @__PURE__ */ jsx("span", { className: "overlay-chat__status-indicator" }),
        /* @__PURE__ */ jsx("span", { className: "mono-label", children: statusText })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "overlay-chat__messages", role: "log", "aria-live": "polite", children: [
        /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg overlay-chat__msg--bot", children: /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg-bubble", children: renderChatMarkdown(greeting) }) }),
        history.map((m, idx) => /* @__PURE__ */ jsx("div", { className: `overlay-chat__msg overlay-chat__msg--${m.role === "user" ? "user" : "bot"}`, children: /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg-bubble", children: m.role === "user" ? m.content : renderChatMarkdown(m.content) }) }, idx)),
        loading && /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg overlay-chat__msg--bot", children: streamingReply ? /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg-bubble", children: renderChatMarkdown(streamingReply) }) : /* @__PURE__ */ jsxs("div", { className: "overlay-chat__msg-bubble overlay-chat__msg-bubble--typing", children: [
          /* @__PURE__ */ jsx(LoaderCircle, { size: 16, className: "spin" }),
          /* @__PURE__ */ jsx("span", { children: "Thinking..." })
        ] }) }),
        limitNotice && /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg overlay-chat__msg--bot", children: /* @__PURE__ */ jsx("div", { className: "overlay-chat__msg-bubble", children: limitNotice }) }),
        leadStage === "form" && !verified && /* @__PURE__ */ jsxs("form", { className: "overlay-chat__card", onSubmit: handleSendOtp, noValidate: true, children: [
          /* @__PURE__ */ jsx("div", { className: "overlay-chat__card-title", children: "Introduce yourself" }),
          /* @__PURE__ */ jsx("label", { className: "visually-hidden", htmlFor: "chat-lead-name", children: "Full name" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: nameInputRef,
              id: "chat-lead-name",
              type: "text",
              placeholder: "Full name",
              autoComplete: "name",
              maxLength: 60,
              value: leadName,
              onChange: (e) => setLeadName(e.target.value),
              disabled: leadBusy
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "overlay-chat__card-phone", children: [
            /* @__PURE__ */ jsx("label", { className: "visually-hidden", htmlFor: "chat-lead-cc", children: "Country code" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "chat-lead-cc",
                type: "tel",
                autoComplete: "tel-country-code",
                maxLength: 5,
                value: leadCountry,
                onChange: (e) => setLeadCountry(e.target.value),
                disabled: leadBusy
              }
            ),
            /* @__PURE__ */ jsx("label", { className: "visually-hidden", htmlFor: "chat-lead-mobile", children: "Mobile number" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "chat-lead-mobile",
                type: "tel",
                inputMode: "numeric",
                placeholder: "Mobile number",
                autoComplete: "tel-national",
                maxLength: 16,
                value: leadPhone,
                onChange: (e) => setLeadPhone(e.target.value),
                disabled: leadBusy
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "overlay-chat__card-consent", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "checkbox",
                checked: leadConsent,
                onChange: (e) => setLeadConsent(e.target.checked),
                disabled: leadBusy
              }
            ),
            /* @__PURE__ */ jsx("span", { children: "I agree that CompuBrain may contact me on WhatsApp or phone about my enquiry. We'll send a one-time code on WhatsApp to confirm the number." })
          ] }),
          leadError && /* @__PURE__ */ jsx("div", { className: "overlay-chat__card-err", children: leadError }),
          /* @__PURE__ */ jsx("div", { className: "overlay-chat__card-actions", children: /* @__PURE__ */ jsx(
            "button",
            {
              type: "submit",
              className: "overlay-chat__card-btn overlay-chat__card-btn--pri",
              disabled: leadBusy,
              children: leadBusy ? "Sending…" : "Send code on WhatsApp"
            }
          ) })
        ] }),
        leadStage === "otp" && !verified && /* @__PURE__ */ jsxs("form", { className: "overlay-chat__card", onSubmit: handleVerifyOtp, noValidate: true, children: [
          /* @__PURE__ */ jsxs("div", { className: "overlay-chat__card-title", children: [
            "Enter the ",
            contactForm.otpLength,
            "-digit code we sent on WhatsApp to ",
            leadShownPhone
          ] }),
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: otpInputRef,
              type: "text",
              className: "is-otp",
              inputMode: "numeric",
              autoComplete: "one-time-code",
              "aria-label": "Verification code",
              maxLength: contactForm.otpLength,
              placeholder: `${contactForm.otpLength}-digit code`,
              value: otpCode,
              onChange: (e) => setOtpCode(digits(e.target.value).slice(0, contactForm.otpLength)),
              disabled: leadBusy
            }
          ),
          leadError && /* @__PURE__ */ jsx("div", { className: "overlay-chat__card-err", children: leadError }),
          /* @__PURE__ */ jsxs("div", { className: "overlay-chat__card-actions", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "submit",
                className: "overlay-chat__card-btn overlay-chat__card-btn--pri",
                disabled: leadBusy,
                children: "Verify"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: "overlay-chat__card-btn overlay-chat__card-btn--sec",
                onClick: () => void handleSendOtp(),
                disabled: leadBusy || resendLeft > 0,
                children: resendLeft > 0 ? `Resend (${resendLeft}s)` : "Resend"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: "overlay-chat__card-btn overlay-chat__card-btn--sec",
                onClick: () => {
                  setLeadError("");
                  setLeadStage("form");
                },
                disabled: leadBusy,
                children: "Change number"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { ref: messagesEndRef })
      ] }),
      /* @__PURE__ */ jsx("form", { className: "overlay-chat__bar", onSubmit: handleChatSubmit, children: /* @__PURE__ */ jsxs("div", { className: "search-dock__bar search-dock__bar--fluid", children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "chat-input", className: "visually-hidden", children: "Message CompuBrain AI" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: chatInputRef,
            id: "chat-input",
            type: "text",
            placeholder: chatLocked ? `Chat limit reached (${MAX_QUESTIONS} questions)` : verified ? "Ask CompuBrain AI anything..." : "Verify to start chatting",
            value: chatInput,
            onChange: (e) => setChatInput(e.target.value),
            autoComplete: "off",
            enterKeyHint: "send",
            disabled: loading || chatLocked || !verified
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "submit",
            className: "search-dock__btn search-dock__btn--send",
            disabled: loading || chatLocked || !verified || !chatInput.trim(),
            "aria-label": "Send message",
            children: /* @__PURE__ */ jsxs("span", { className: "send-swap", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsx(Send, { className: "send-swap__plane", size: 18, strokeWidth: 1.8 }),
              /* @__PURE__ */ jsx("img", { className: "send-swap__logo", src: SEND_LOGO, alt: "", width: 20, height: 17, decoding: "async" })
            ] })
          }
        )
      ] }) })
    ] }) : (
      /* Tab 2: Site Search */
      /* @__PURE__ */ jsxs("div", { className: "overlay-search", children: [
        /* @__PURE__ */ jsxs("div", { className: "search-dialog__bar", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "site-search", className: "visually-hidden", children: "Search CompuBrain" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: inputRef,
              id: "site-search",
              type: "search",
              placeholder: "Search services, products, industries…",
              value: q,
              onChange: (e) => setQ(e.target.value),
              autoComplete: "off"
            }
          )
        ] }),
        /* @__PURE__ */ jsx("p", { className: "search-dialog__count mono-label", "aria-live": "polite", children: q ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Popular: SEO, Shopify, WhatsApp, AWS, real estate" }),
        /* @__PURE__ */ jsx("ul", { className: "search-dialog__results", children: results.map((r) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, { to: r.href, onClick: onClose, children: [
          /* @__PURE__ */ jsx("span", { className: "mono-label", children: r.type }),
          /* @__PURE__ */ jsx("span", { className: "search-dialog__title", children: r.title }),
          /* @__PURE__ */ jsx("span", { className: "search-dialog__summary", children: r.summary }),
          /* @__PURE__ */ jsx(ArrowRight, { size: 18, strokeWidth: 1.4, "aria-hidden": "true" })
        ] }) }, r.href + r.title)) })
      ] })
    )
  ] }) });
}
export {
  SearchOverlay as default
};
