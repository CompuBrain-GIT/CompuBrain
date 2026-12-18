import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { X, ArrowRight, Sparkles, Send, Loader2 } from 'lucide-react';
import { searchSite } from '@/lib/search';
import { withBase } from '@/lib/base-path';
import { renderChatMarkdown } from '@/lib/chat-markdown';
import { checkName, checkPhone, digits, normaliseCode, postForm, type ApiResult } from '@/lib/validation';
import { contactForm } from '@/config/site';
import deploy from '../../../deploy.config.json';

const CHAT_SITE = deploy.chatSiteId || 'compubrain';
const CHAT_API_BASE = (
  import.meta.env.VITE_CHAT_API_URL || (import.meta.env.DEV ? withBase('/chatbot-api') : deploy.chatApiUrl || '')
).replace(/\/$/, '');
/** User questions per chat session (the introduction and sign-in don't count). Matches maxMessages in agent/sites.json. */
const MAX_QUESTIONS = 20;
const LIMIT_NOTICE =
  `That's the limit of ${MAX_QUESTIONS} questions for this chat. Our team has your details and will be in touch soon. ` +
  'To keep exploring, refresh the page to start a new conversation.';
const LEAD_KEY = `sitechat-lead:${CHAT_SITE}`;
/** Sign-in (WhatsApp OTP) and transcript storage: public/api/chat.php on this site. */
const AUTH_ENDPOINT = withBase('/api/chat.php');
const SEND_LOGO = withBase('/white-logo.svg');
const INTRO =
  "Every great conversation starts with an introduction. So, who's on the other side of the screen? 😉\n\n" +
  "Share your name and mobile number to make this experience more personal. A quick number verification, and we'll be all set to get down to business and find the answers you're looking for.";
const LEAD_MARKER = /\n?\[\[LEAD_FORM\]\]\s*$/;
const PARTIAL_MARKER = /\n?\[\[[A-Z_]*\]?\]?\s*$/;

interface ApiMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface LeadState {
  name?: string;
  verified?: boolean;
  /** Signed by api/chat.php after the OTP; the chat server answers only requests carrying it. */
  token?: string;
  /** Token expiry, Unix seconds. */
  exp?: number;
}

type VerifyResult = ApiResult & { token?: string; expiresAt?: number };

/**
 * The verified identity, for this tab only (sessionStorage): kept across refreshes, gone in a new tab or after a
 * browser restart, and dropped once the token expires (CHAT_TOKEN_HOURS in api/chat.php, a few hours).
 */
function readLead(): LeadState {
  const l = readStored<LeadState>(window.sessionStorage, LEAD_KEY, {});
  if (isVerified(l)) return l;
  try {
    window.sessionStorage.removeItem(LEAD_KEY);
  } catch {
    // storage unavailable
  }
  return {};
}

const isVerified = (l: LeadState) => Boolean(l.verified && l.token && l.exp && l.exp * 1000 > Date.now());
const firstError = (r: ApiResult, fallback: string) => r.error || Object.values(r.fields ?? {})[0] || fallback;

type LeadStage = 'none' | 'form' | 'otp';

function readStored<T>(storage: Storage | undefined, key: string, fallback: T): T {
  try {
    const raw = storage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * The chat session lasts one page load: a refresh (or a new tab) starts a fresh conversation with its own
 * question allowance. Kept in module memory so closing and reopening the overlay keeps the conversation.
 * The verified identity is kept separately (LEAD_KEY in this tab's sessionStorage, see readLead/persistLead).
 */
const PAGE_SESSION_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
let pageHistory: ApiMessage[] = [];
/** The introduction was shown on this page (kept when the visitor verifies and reopens the overlay). */
let introShown = false;
if (typeof window !== 'undefined') {
  try {
    // Earlier versions kept the chat in sessionStorage across refreshes, and the identity in localStorage
    // (shared by every tab, for 30 days).
    window.sessionStorage.removeItem(`sitechat:${CHAT_SITE}`);
    window.sessionStorage.removeItem(`sitechat:${CHAT_SITE}:sid`);
    window.localStorage.removeItem(LEAD_KEY);
  } catch {
    // storage unavailable
  }
}

/** Site-wide search & AI assistant full-screen overlay (opened from the floating button). */
export default function SearchOverlay({
  onClose,
  initialMessage,
}: {
  onClose: () => void;
  /** Sent automatically as a chat message when the overlay opens (from the floating search bar). */
  initialMessage?: string;
}) {
  const [activeTab, setActiveTab] = useState<'search' | 'chat'>('chat');
  const [q, setQ] = useState('');
  const [chatInput, setChatInput] = useState('');
  const sessionId = PAGE_SESSION_ID;
  const [history, setHistory] = useState<ApiMessage[]>(pageHistory);
  const [streamingReply, setStreamingReply] = useState<string | null>(null);
  const [lead, setLead] = useState<LeadState>(() => (typeof window !== 'undefined' ? readLead() : {}));
  const initialAsked = history.filter((m) => m.role === 'user').length;
  const [chatLocked, setChatLocked] = useState(() => initialAsked >= MAX_QUESTIONS);
  const [limitNotice, setLimitNotice] = useState<string | null>(() =>
    initialAsked >= MAX_QUESTIONS && isVerified(lead) ? LIMIT_NOTICE : null,
  );
  // Every chat starts with the introduction: name + mobile, verified on WhatsApp, before the first question.
  const [leadStage, setLeadStage] = useState<LeadStage>(() => (isVerified(lead) ? 'none' : 'form'));
  const [leadName, setLeadName] = useState(() => lead.name || '');
  const [leadCountry, setLeadCountry] = useState(contactForm.defaultCountryCode);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadShownPhone, setLeadShownPhone] = useState('');
  const [leadConsent, setLeadConsent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [leadError, setLeadError] = useState('');
  const [leadBusy, setLeadBusy] = useState(false);
  const [resendLeft, setResendLeft] = useState(0);
  const [statusText, setStatusText] = useState(() => {
    if (isVerified(lead) && lead.name) return `Verified · ${lead.name}`;
    if (initialAsked >= MAX_QUESTIONS) return `Chat limit reached (${MAX_QUESTIONS}/${MAX_QUESTIONS})`;
    return isVerified(lead) ? 'Online · Ask me anything' : 'Online · Verify your number to begin';
  });
  const [loading, setLoading] = useState(false);
  const verified = isVerified(lead);
  // New visitors get the introduction; verified visitors (remembered across refreshes) are welcomed back.
  const [greeting] = useState(() => {
    if (isVerified(lead) && !introShown) {
      return `Welcome back${lead.name ? `, ${lead.name.split(' ')[0]}` : ''}! What can I help you find today?`;
    }
    introShown = true;
    return INTRO;
  });
  // Latest values for async handlers (e.g. sending the waiting question right after verification).
  const historyRef = useRef(history);
  const leadRef = useRef(lead);

  const inputRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const otpInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchSite(q), [q]);

  useEffect(() => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();

    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    d?.addEventListener('cancel', onCancel);
    return () => d?.removeEventListener('cancel', onCancel);
  }, [onClose]);

  useEffect(() => {
    if (loading) return;
    if (activeTab === 'chat' && (leadStage !== 'none' || chatLocked)) return;
    const raf = window.requestAnimationFrame(() => {
      const target = activeTab === 'search' ? inputRef.current : chatInputRef.current;
      target?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab, loading, leadStage, chatLocked]);

  // Allow typing directly into the active input from anywhere inside the overlay without clicking it first.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1 && e.key !== 'Backspace') return;
      const active = document.activeElement as HTMLElement | null;
      if (active && (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)) return;
      if (activeTab === 'chat' && (loading || chatLocked || leadStage !== 'none')) return;
      const target = activeTab === 'search' ? inputRef.current : chatInputRef.current;
      target?.focus();
    };
    d.addEventListener('keydown', onKeyDown);
    return () => d.removeEventListener('keydown', onKeyDown);
  }, [activeTab, loading, leadStage, chatLocked]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, streamingReply, loading, leadStage, limitNotice]);

  useEffect(() => {
    if (leadStage === 'otp') otpInputRef.current?.focus();
    if (leadStage === 'form') {
      const raf = window.requestAnimationFrame(() => nameInputRef.current?.focus());
      return () => window.cancelAnimationFrame(raf);
    }
  }, [leadStage]);

  useEffect(() => {
    if (resendLeft <= 0) return;
    const t = window.setTimeout(() => setResendLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendLeft]);

  const persistHistory = (next: ApiMessage[]) => {
    historyRef.current = next;
    pageHistory = next;
    setHistory(next);
  };

  const persistLead = (next: LeadState) => {
    leadRef.current = next;
    setLead(next);
    try {
      // Only a verified identity is stored; anything else clears it (nothing is cached before the OTP).
      if (isVerified(next)) window.sessionStorage.setItem(LEAD_KEY, JSON.stringify(next));
      else window.sessionStorage.removeItem(LEAD_KEY);
    } catch {
      // storage unavailable: the identity lasts for this page only
    }
  };

  const appendAssistant = (content: string) => {
    persistHistory([...historyRef.current, { role: 'assistant', content }]);
  };

  const lockChat = (quiet: boolean, currentLead: LeadState = lead) => {
    setChatLocked(true);
    setStatusText(
      currentLead.verified && currentLead.name
        ? `Verified · ${currentLead.name}`
        : `Chat limit reached (${MAX_QUESTIONS}/${MAX_QUESTIONS})`,
    );
    if (!quiet) {
      setLimitNotice(
        currentLead.verified
          ? LIMIT_NOTICE
          : "That's all the questions for this chat. Share your name and number and our team will contact you to continue.",
      );
      if (!currentLead.verified && leadStage === 'none') {
        if (currentLead.name && !leadName) setLeadName(currentLead.name);
        setLeadError('');
        setLeadStage('form');
      }
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || loading || chatLocked) return;
    setChatInput('');
    void sendMessage(text);
  };

  // Message typed into the floating search bar: send it once on open (the ref survives StrictMode's double effect run).
  const initialSentRef = useRef(false);
  useEffect(() => {
    if (initialSentRef.current) return;
    initialSentRef.current = true;
    const text = initialMessage?.trim();
    if (!text) return;
    if (chatLocked || !isVerified(leadRef.current)) {
      setChatInput(text); // kept in the box; sent automatically once the number is verified
      return;
    }
    void sendMessage(text);
  }, []);

  async function sendMessage(text: string) {
    const currentLead = leadRef.current;
    if (!isVerified(currentLead)) {
      setChatInput(text);
      setLeadStage('form');
      return;
    }
    const prevHistory = historyRef.current;
    const nextHistory: ApiMessage[] = [...prevHistory, { role: 'user', content: text }];
    persistHistory(nextHistory);
    setLoading(true);
    setStreamingReply('');
    setStatusText('Typing...');

    let answer = '';
    try {
      const res = await fetch(`${CHAT_API_BASE}/api/chat?site=${encodeURIComponent(CHAT_SITE)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory,
          lead: { name: currentLead.name, verified: true },
          sessionId,
          page: window.location.href,
          token: currentLead.token,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string; limit?: number };
        if (res.status === 401 && errBody.error === 'verify') {
          // Token missing, expired or invalid: verify again, then the question is sent.
          persistHistory(prevHistory);
          persistLead({ name: currentLead.name });
          setChatInput(text);
          setLeadError('');
          setLeadStage('form');
          setStatusText('Online · Verify your number to begin');
          return;
        }
        if (errBody.error === 'limit') {
          persistHistory(prevHistory);
          lockChat(false);
          return;
        }
        throw new Error(errBody.error || 'Unable to reach assistant service.');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('Unable to read assistant stream.');

      const dec = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split('\n\n');
        buf = parts.pop() || '';
        for (const p of parts) {
          if (!p.startsWith('data: ')) continue;
          const ev = JSON.parse(p.slice(6)) as { t?: string; error?: string; done?: boolean };
          if (ev.t) {
            answer += ev.t;
            setStreamingReply(answer.replace(PARTIAL_MARKER, ''));
          }
          if (ev.error) {
            answer = answer || ev.error;
            setStreamingReply(answer);
          }
        }
      }

      const cleanAnswer = answer.replace(LEAD_MARKER, '').trim() || '…';
      const updatedHistory: ApiMessage[] = [...nextHistory, { role: 'assistant', content: cleanAnswer }];
      persistHistory(updatedHistory);

      // Save the exchange to the visitor's record (readable text in the `agent` table); never blocks the chat.
      if (cleanAnswer !== '…') {
        postForm(AUTH_ENDPOINT, {
          action: 'log',
          token: currentLead.token,
          sessionId,
          question: text,
          answer: cleanAnswer,
        }).catch(() => {});
      }

      const asked = updatedHistory.filter((m) => m.role === 'user').length;
      if (asked >= MAX_QUESTIONS) {
        lockChat(false, currentLead); // shows the limit message under the last answer
      } else {
        setStatusText(currentLead.name ? `Verified · ${currentLead.name}` : 'Online · Ask anything');
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message && err.message.length < 140
          ? err.message
          : 'Unable to reach assistant service.';
      persistHistory([...nextHistory, { role: 'assistant', content: answer || msg }]);
      setStatusText('Connection Error');
    } finally {
      setStreamingReply(null);
      setLoading(false);
    }
  }

  const leadDetails = () => ({
    name: leadName.trim().replace(/\s+/g, ' '),
    countryCode: normaliseCode(leadCountry),
    mobile: digits(leadPhone),
  });

  const handleSendOtp = async (e?: FormEvent) => {
    e?.preventDefault();
    const d = leadDetails();
    const nameError = checkName(d.name);
    if (nameError) return setLeadError(nameError);
    const phoneError = checkPhone(d.countryCode, d.mobile);
    if (phoneError.countryCode || phoneError.mobile)
      return setLeadError(phoneError.countryCode || phoneError.mobile || '');
    if (!leadConsent) return setLeadError("Please tick the box so we're allowed to contact you.");

    setLeadBusy(true);
    setLeadError('');
    setStatusText('Sending WhatsApp code...');
    try {
      const res = await postForm(AUTH_ENDPOINT, { action: 'send', ...d, page: window.location.href });
      if (!res.ok) {
        if (res.retryAfter) setResendLeft(res.retryAfter);
        throw new Error(firstError(res, "Couldn't send the WhatsApp code right now."));
      }
      setLeadShownPhone(`${d.countryCode} ${d.mobile}`);
      setOtpCode('');
      setResendLeft(res.resendIn ?? 30);
      setLeadStage('otp');
      setStatusText('Code sent on WhatsApp');
    } catch (err) {
      setLeadError(err instanceof Error && err.message ? err.message : "Couldn't send the WhatsApp code right now.");
      setStatusText('Online · Verify your number to begin');
    } finally {
      setLeadBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const code = digits(otpCode);
    if (code.length !== contactForm.otpLength)
      return setLeadError(`Enter the ${contactForm.otpLength}-digit code from WhatsApp.`);
    setLeadBusy(true);
    setLeadError('');
    setStatusText('Verifying code...');
    try {
      const d = leadDetails();
      const res = (await postForm(AUTH_ENDPOINT, { action: 'verify', ...d, otp: code })) as VerifyResult;
      if (!res.ok || !res.token) {
        if (res.restart) setLeadStage('form');
        if (res.expired) setOtpCode('');
        throw new Error(firstError(res, "That code doesn't match. Check WhatsApp and try again."));
      }
      persistLead({ name: d.name, verified: true, token: res.token, exp: res.expiresAt });
      setLeadStage('none');
      setStatusText(`Verified · ${d.name}`);
      const waiting = chatInput.trim();
      appendAssistant(
        `Thanks, ${d.name.split(' ')[0]}, you're verified! ${waiting && !chatLocked ? "Let's get to your question." : 'What can I help you find today?'}`,
      );
      if (chatLocked) {
        setLimitNotice(LIMIT_NOTICE);
      } else if (waiting) {
        setChatInput('');
        void sendMessage(waiting);
      }
    } catch (err) {
      setLeadError(
        err instanceof Error && err.message ? err.message : "Couldn't check the code right now. Please try again.",
      );
      setStatusText('Waiting for your WhatsApp code');
    } finally {
      setLeadBusy(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="search-dialog search-dialog--chat" aria-label="Site search and AI assistant">
      <div className="search-dialog__inner container">
        {/* Top Header / Nav */}
        <div className="search-dialog__header">
          <div className="search-dialog__start">
            <div className="search-dialog__tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'chat'}
                className={`search-dialog__tab ${activeTab === 'chat' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('chat')}
              >
                <Sparkles size={16} aria-hidden="true" />
                <span>AI Assistant</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'search'}
                className={`search-dialog__tab ${activeTab === 'search' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('search')}
              >
                <span>Site Directory</span>
              </button>
            </div>
            {/* Desktop: chat status beside the tabs (mobile shows it under them, in the chat) */}
            {activeTab === 'chat' && (
              <div className="overlay-chat__status overlay-chat__status--header">
                <span className="overlay-chat__status-indicator" />
                <span className="mono-label">{statusText}</span>
              </div>
            )}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={24} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Tab 1: AI Assistant Chat */}
        {activeTab === 'chat' ? (
          <div className="overlay-chat">
            <div className="overlay-chat__status overlay-chat__status--body">
              <span className="overlay-chat__status-indicator" />
              <span className="mono-label">{statusText}</span>
            </div>

            <div className="overlay-chat__messages" role="log" aria-live="polite">
              <div className="overlay-chat__msg overlay-chat__msg--bot">
                <div className="overlay-chat__msg-bubble">{renderChatMarkdown(greeting)}</div>
              </div>

              {history.map((m, idx) => (
                <div key={idx} className={`overlay-chat__msg overlay-chat__msg--${m.role === 'user' ? 'user' : 'bot'}`}>
                  <div className="overlay-chat__msg-bubble">
                    {m.role === 'user' ? m.content : renderChatMarkdown(m.content)}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="overlay-chat__msg overlay-chat__msg--bot">
                  {streamingReply ? (
                    <div className="overlay-chat__msg-bubble">{renderChatMarkdown(streamingReply)}</div>
                  ) : (
                    <div className="overlay-chat__msg-bubble overlay-chat__msg-bubble--typing">
                      <Loader2 size={16} className="spin" />
                      <span>Thinking...</span>
                    </div>
                  )}
                </div>
              )}

              {limitNotice && (
                <div className="overlay-chat__msg overlay-chat__msg--bot">
                  <div className="overlay-chat__msg-bubble">{limitNotice}</div>
                </div>
              )}

              {leadStage === 'form' && !verified && (
                <form className="overlay-chat__card" onSubmit={handleSendOtp} noValidate>
                  <div className="overlay-chat__card-title">Introduce yourself</div>
                  <label className="visually-hidden" htmlFor="chat-lead-name">
                    Full name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="chat-lead-name"
                    type="text"
                    placeholder="Full name"
                    autoComplete="name"
                    maxLength={60}
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    disabled={leadBusy}
                  />
                  <div className="overlay-chat__card-phone">
                    <label className="visually-hidden" htmlFor="chat-lead-cc">
                      Country code
                    </label>
                    <input
                      id="chat-lead-cc"
                      type="tel"
                      autoComplete="tel-country-code"
                      maxLength={5}
                      value={leadCountry}
                      onChange={(e) => setLeadCountry(e.target.value)}
                      disabled={leadBusy}
                    />
                    <label className="visually-hidden" htmlFor="chat-lead-mobile">
                      Mobile number
                    </label>
                    <input
                      id="chat-lead-mobile"
                      type="tel"
                      inputMode="numeric"
                      placeholder="Mobile number"
                      autoComplete="tel-national"
                      maxLength={16}
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      disabled={leadBusy}
                    />
                  </div>
                  <label className="overlay-chat__card-consent">
                    <input
                      type="checkbox"
                      checked={leadConsent}
                      onChange={(e) => setLeadConsent(e.target.checked)}
                      disabled={leadBusy}
                    />
                    <span>
                      I agree that CompuBrain may contact me on WhatsApp or phone about my enquiry. We&apos;ll send a
                      one-time code on WhatsApp to confirm the number.
                    </span>
                  </label>
                  {leadError && <div className="overlay-chat__card-err">{leadError}</div>}
                  <div className="overlay-chat__card-actions">
                    <button
                      type="submit"
                      className="overlay-chat__card-btn overlay-chat__card-btn--pri"
                      disabled={leadBusy}
                    >
                      {leadBusy ? 'Sending…' : 'Send code on WhatsApp'}
                    </button>
                  </div>
                </form>
              )}

              {leadStage === 'otp' && !verified && (
                <form className="overlay-chat__card" onSubmit={handleVerifyOtp} noValidate>
                  <div className="overlay-chat__card-title">
                    Enter the {contactForm.otpLength}-digit code we sent on WhatsApp to {leadShownPhone}
                  </div>
                  <input
                    ref={otpInputRef}
                    type="text"
                    className="is-otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-label="Verification code"
                    maxLength={contactForm.otpLength}
                    placeholder={`${contactForm.otpLength}-digit code`}
                    value={otpCode}
                    onChange={(e) => setOtpCode(digits(e.target.value).slice(0, contactForm.otpLength))}
                    disabled={leadBusy}
                  />
                  {leadError && <div className="overlay-chat__card-err">{leadError}</div>}
                  <div className="overlay-chat__card-actions">
                    <button
                      type="submit"
                      className="overlay-chat__card-btn overlay-chat__card-btn--pri"
                      disabled={leadBusy}
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      className="overlay-chat__card-btn overlay-chat__card-btn--sec"
                      onClick={() => void handleSendOtp()}
                      disabled={leadBusy || resendLeft > 0}
                    >
                      {resendLeft > 0 ? `Resend (${resendLeft}s)` : 'Resend'}
                    </button>
                    <button
                      type="button"
                      className="overlay-chat__card-btn overlay-chat__card-btn--sec"
                      onClick={() => {
                        setLeadError('');
                        setLeadStage('form');
                      }}
                      disabled={leadBusy}
                    >
                      Change number
                    </button>
                  </div>
                </form>
              )}

              <div ref={messagesEndRef} />
            </div>

            <form className="overlay-chat__bar" onSubmit={handleChatSubmit}>
              {/* Same pill as the floating search bar, stretched to the chat's width */}
              <div className="search-dock__bar search-dock__bar--fluid">
                <label htmlFor="chat-input" className="visually-hidden">
                  Message CompuBrain AI
                </label>
                <input
                  ref={chatInputRef}
                  id="chat-input"
                  type="text"
                  placeholder={
                    chatLocked
                      ? `Chat limit reached (${MAX_QUESTIONS} questions)`
                      : verified
                        ? 'Ask CompuBrain AI anything...'
                        : 'Verify to start chatting'
                  }
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  autoComplete="off"
                  enterKeyHint="send"
                  disabled={loading || chatLocked || !verified}
                />
                <button
                  type="submit"
                  className="search-dock__btn search-dock__btn--send"
                  disabled={loading || chatLocked || !verified || !chatInput.trim()}
                  aria-label="Send message"
                >
                  {/* Every 2.6 s the plane flies off and the monogram flies in, then back */}
                  <span className="send-swap" aria-hidden="true">
                    <Send className="send-swap__plane" size={18} strokeWidth={1.8} />
                    <img className="send-swap__logo" src={SEND_LOGO} alt="" width={20} height={17} decoding="async" />
                  </span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Tab 2: Site Search */
          <div className="overlay-search">
            <div className="search-dialog__bar">
              <label htmlFor="site-search" className="visually-hidden">
                Search CompuBrain
              </label>
              <input
                ref={inputRef}
                id="site-search"
                type="search"
                placeholder="Search services, products, industries…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                autoComplete="off"
              />
            </div>
            <p className="search-dialog__count mono-label" aria-live="polite">
              {q
                ? `${results.length} result${results.length === 1 ? '' : 's'}`
                : 'Popular: SEO, Shopify, WhatsApp, AWS, real estate'}
            </p>
            <ul className="search-dialog__results">
              {results.map((r) => (
                <li key={r.href + r.title}>
                  <Link to={r.href} onClick={onClose}>
                    <span className="mono-label">{r.type}</span>
                    <span className="search-dialog__title">{r.title}</span>
                    <span className="search-dialog__summary">{r.summary}</span>
                    <ArrowRight size={18} strokeWidth={1.4} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </dialog>
  );
}
