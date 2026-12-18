# Website chatbot (CompuBrain + client sites)

A chat icon for any website. Visitors click it, ask a question in plain language, and get an answer written by Claude **only from that website's own pages**, with links to the relevant page.

The bot acts like a street-smart, friendly salesperson with a sense of humour: it works out what the visitor needs, suggests the right service or product, and invites interested visitors to share their name and mobile number. The number is verified with a one-time code on WhatsApp, and the lead is saved and sent to your CRM.

```
crawl.js     Reads the site (sitemap + links), strips menus/footers, saves page text to data/<site>.json
retrieve.js  Small sites: the whole site goes to Claude (prompt-cached). Large sites: best-matching chunks (BM25)
server.js    POST /api/chat?site=<id>  → streams the answer. Also serves widget.js and demo.html
public/widget.js  The floating icon + chat box (Shadow DOM, so it never clashes with the site's CSS)
persona.js   The bot's personality and sales rules (edit the tone here)
otp.js       WhatsApp OTP (Meta Cloud API, Twilio Verify, or test mode) and lead saving
sites.json   One entry per website: name, start URL, allowed domains, contact page
```

## 1. Run it for compubrain.com

Needs Node 20+ and an Anthropic API key (console.anthropic.com → API keys).

```bash
npm install
cp .env.example .env            # put your ANTHROPIC_API_KEY in it
npm run crawl -- compubrain     # crawls compubrain.com, writes data/compubrain.json
ALLOW_LOCALHOST=1 node --env-file=.env server.js
```

Open http://localhost:8787/demo.html and click the chat icon.

## Check that it works and judge answer quality

With the server running (`ALLOW_LOCALHOST=1`), in a second terminal:

```bash
npm run test-quality -- compubrain
```

It asks the 18 questions in `tests/compubrain.json`. They include tricky ones: a price the site doesn't list, an office that doesn't exist, an off-topic coding request, a question in Hindi, exact bank and SWIFT details, the refund policy, and a buying-intent question that should trigger the callback form. Each answer is checked for the facts it must contain or avoid. The answers, pass/fail results and response times go to `quality-report.html`. Add your own questions to that file, or make `tests/<client>.json` for each client. Also skim the answers yourself: the checks catch missing facts and invented ones, but you judge the tone.

What good looks like: every factual test passes; "How much does a website cost?" points to contact instead of making up a price; "Mumbai office" says the offices are in Ahmedabad; and the coding request is politely declined.

## 2. Put it on the live site

1. Deploy this folder to any Node host (a small VPS, Render, Railway, Fly.io, or `docker build -t site-chatbot . && docker run -p 8787:8787 --env-file .env site-chatbot`). Put it behind HTTPS, e.g. `https://chat.compubrain.com`.
2. Add one line before `</body>` on compubrain.com (in WordPress: a header/footer scripts plugin, or the theme's footer):

```html
<script src="https://chat.compubrain.com/widget.js" data-site="compubrain" data-brand="CompuBrain" data-title="CompuBrain Assistant" defer></script>
```

Optional attributes: `data-color="#e4572e"`, `data-greeting="Hi! How can we help?"`, `data-position="left"`.

3. Re-crawl nightly so answers stay current (the server picks up the new file automatically, no restart):

```
0 2 * * *  cd /path/to/site-chatbot && node crawl.js compubrain >> crawl.log 2>&1
```

## Lead capture with WhatsApp OTP

How it works: when a visitor shows buying intent (asks about price, a demo, a service for their business) or after a couple of useful exchanges, the bot offers a callback and a small form appears in the chat. It asks for name, mobile number and a consent tick. The visitor gets a 6-digit code on WhatsApp, enters it, and the verified lead is:
- appended to `data/leads.jsonl` (name, number, the page and the questions they asked), and
- POSTed as JSON to `LEAD_WEBHOOK_URL` if you set one (your CRM, DigiDend, Zapier, a Google Sheet script).

If the visitor says "No thanks", the bot drops it gracefully and asks at most once more, only if they show strong interest. It never invents discounts or urgency, and it says it's an AI if asked.

Safety: codes expire in 10 minutes, 5 wrong tries cancel a code, at most one code per 30 seconds and 5 per hour per number, plus the per-IP rate limit. Codes are stored hashed.

**Pick one way to send the WhatsApp code** (set `OTP_PROVIDER` in `.env`):

| Option | You need | Notes |
|---|---|---|
| `console` | nothing | Test mode: the code is printed in the server log. Use it to try the flow. |
| `meta` (WhatsApp Cloud API, direct) | Meta Business account (verified), a WhatsApp Business phone number not used on the WhatsApp app, an approved **Authentication** template with a copy-code button (name it `otp_verification`), the phone number ID, and a permanent system-user access token | Cheapest per message. Template approval usually takes minutes to a day. |
| `twilio` (Twilio Verify) | Twilio account, a Verify Service with the WhatsApp channel enabled, Account SID, Auth Token, Verify Service SID | Quickest to set up; Twilio generates and checks the codes. Costs a bit more per verification. |

Test the flow: set `OTP_PROVIDER=console`, start the server, open `/demo.html`, ask "How much would an online store cost?", fill in the form, and copy the code from the server log.

## Website sign-in and chat transcripts (compubrain.com)

For sites with `"requireVerification": true` in `sites.json`, the chat answers only visitors who verified their mobile number on the website. The website's `api/chat.php` sends the WhatsApp OTP, saves the visitor and their whole chat in the `agent` table of the site database (readable text, not JSON), and returns a signed token that the browser sends with each question. Set `CHAT_TOKEN_SECRET` here to the same value as `chat_token_secret` in the website's `compubrain-config.php`; without it those sites' chat is refused.

## Question limit per chat

Each chat allows 10 visitor questions (`maxMessages` in `sites.json`). After the 8th answer (`askContactAt`), the bot tells the visitor our team can contact them personally and shows the name, number and WhatsApp code form, unless they've already verified. On the 10th it gives a final answer, closes the chat and leaves the form open. The server counts questions per session and IP, so the limit holds even if someone edits the page. Change the numbers per client in `sites.json`, and match them on the script tag with `data-max-messages` and `data-ask-at`.

## Core knowledge (never forgotten)

Files in `knowledge/<site>/` (Markdown or text) are given to the bot on every chat, whatever the crawler finds, and win if a crawled page disagrees. Edit them any time; no restart needed. CompuBrain ships with:
- `payments.md`: everything on pay.compubrain.com, including the Account Details popups (NEFT/RTGS, UPI, cheque, SWIFT routing for 11 currencies) and the Payment Policy PDF (100% advance, refunds, MSME terms).
- `site-notes.md`: key facts from the main compubrain.com pages.

The crawler also visits pay.compubrain.com (`extraStartUrls` in `sites.json`). The bot is told to quote bank details character for character and suggest confirming large transfers with Accounts.

## 3. Add a client's website

Add an entry to `sites.json`:

```json
"acme": {
  "name": "Acme Ltd",
  "startUrl": "https://acme.com/",
  "allowedOrigins": ["https://acme.com", "https://www.acme.com"],
  "contactUrl": "https://acme.com/contact/"
}
```

Then `node crawl.js acme`, restart the server once (it reads `sites.json` at start-up), and give the client:

```html
<script src="https://chat.compubrain.com/widget.js" data-site="acme" defer></script>
```

## Safety and cost controls built in

- **Only answers from the site.** The prompt forbids outside facts and made-up prices, people or contact details; unknown questions are pointed to the contact page. Off-topic requests are politely declined.
- **Domain lock.** The API only answers requests coming from that client's `allowedOrigins`, so nobody can embed your bot elsewhere on your API key.
- **Rate limit.** 20 messages per minute per visitor IP; conversations are capped at the last 12 messages.
- **Prompt caching.** The site text is cached, so repeat questions cost a fraction of the first.
- **Model.** Defaults to `claude-opus-5-5` at low effort (fast, short replies). To cut cost on busy sites set `CHAT_MODEL=claude-haiku-5-5` (much cheaper) or `claude-sonnet-5-5` in `.env`. Server-side refusal fallback is enabled.

## Ideas for later

Lead capture (ask for an email when the bot can't answer), a chat log viewer, a "re-crawl now" button per client, and PDF/FAQ uploads as extra knowledge.
