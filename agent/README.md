# Monogram: multi-tenant website assistant

A website owner (tenant) pastes one embed snippet into their site. Their visitors get the Monogram "Ask or Search anything" bar. The bar answers questions with Claude, using **only that tenant's own website and pinned facts**. Staff add a tenant by entering the website URL. From then on, the site is crawled every night between 23:00 and 23:59 in the tenant's time zone.

```
server.js        Tenant API: config, OTP send/verify, chat (SSE), site search. Serves the widget (/v1/monogram.js)
                 and the admin panel (/admin).
worker.js        Nightly crawls (23:00–23:59 per tenant), Digidend retries and chat submissions, lead DB retries, transcript retention.
admin.js         Staff CLI (optional): settings, secrets, crawl, rollback, leads export/delete, usage, staff.
lib/             tenants (registry + request matching), store (per-tenant files), ssrf (safe fetching),
                 crawler, extract, robots, snapshots, retrieve (full text / BM25), directory, prompt, persona,
                 otp + whatsapp + notify, tokens, leads, outbox, conversations, usage, schedule, secrets,
                 tenant-db (leads into the tenant's MySQL), tenant-admin + admin-api + staff (admin panel)
data/tenants.json     The tenant registry (no secrets; reloaded automatically when it changes)
data/tenants/<id>/    Runtime data for that tenant only: snapshots, leads, transcripts, usage, secrets (encrypted)
data/staff.json, data/audit.jsonl   Staff accounts (scrypt hashes) and the audit log
knowledge/<id>/  Staff-written facts that tenant's bot always knows (preferred over crawled pages)
public/v1/       monogram.js (the widget), its logo and fonts
public/admin/    the admin panel (single page)
tests/           node --test suite (isolation, tokens, OTP, SSRF, crawler, schedule, server)
```

**All tenant data lives in `data/` and `knowledge/`, nowhere else.** Both are in `.gitignore` (with `.env`), so they never go to GitHub. They exist only on the server: back them up there.

## The tenant embed code

The admin panel shows it after registering a tenant (and on the tenant's page at any time; `node admin.js tenant:snippet <id>` prints it too):

```html
<!-- Acme Ltd AI assistant (Monogram) -->
<script>
  window.MonogramConfig = {
    tenantKey: "pk_…",                               // identifies the tenant (public, not a secret)
    tenantUrl: "https://acme.com",                   // the tenant's website
    monogramUrl: "https://agent.compubrain.net.in"   // this backend
  };
</script>
<script src="https://agent.compubrain.net.in/v1/monogram.js" async></script>
```

**How requests are matched to a tenant:**
- The widget calls only that tenant's own endpoints: `{monogramUrl}/v1/t/{tenantKey}/config | chat | otp/send | otp/verify`.
- The backend answers only when **both** of these hold:
  - the key belongs to an active tenant;
  - the browser's `Origin` is one of that tenant's `allowedOrigins`. These are `tenantUrl` plus the www variant, and the origin of each of the tenant's *Other websites*.
- `GET /config` also checks that `tenantUrl` matches the tenant. A snippet copied to another site therefore gets a 403.

**If the tenant's site has a Content-Security-Policy**, they must add:

```
script-src https://agent.compubrain.net.in; connect-src https://agent.compubrain.net.in; img-src https://agent.compubrain.net.in; font-src https://agent.compubrain.net.in
```

Also add `https://www.google.com https://www.gstatic.com` to script-src and frame-src if the tenant uses reCAPTCHA.

## Visitor modes (per tenant: `visitor.mode`)

| Mode | Behaviour |
|---|---|
| `open` | Anyone can chat. No form. Contact requests are pointed to the contact page. |
| `lead_form` (default) | Anyone can chat. The bot offers the WhatsApp call-back form when interest shows, and from question `askAt` onwards. |
| `required_otp` | Visitors verify their mobile number by WhatsApp OTP before the first answer. compubrain.com uses this mode. |

**OTP is generated and checked only by this backend:**
- 6-digit codes from a CSPRNG, stored only as an HMAC under a per-tenant key, valid for `visitor.otpTtlSeconds`.
- 5 wrong tries cancel the code.
- Sending limits:
  - one code per 30 s
  - 5 per hour per number per tenant
  - 10 per hour per number across all tenants
  - 8 per hour per IP per tenant
  - `limits.otpPerDay` per tenant
- Only the country codes in `visitor.allowedCountryCodes` can receive codes (`["*"]` allows any).
- Optional reCAPTCHA v3: set `visitor.recaptchaSiteKey`, then run `secret:set <id> recaptchaSecret`.

**After a successful check, the backend:**
1. Saves the lead as Verified. Leads are saved as Unverified when the code is requested, and consent time and version are stored.
2. Alerts the tenant's own team on WhatsApp (`notify.numbers`: UNVERIFIED and VERIFIED).
3. Sends the inquiry to Digidend (the tenant's own submitform address).
4. Returns a signed token. It lasts `visitor.tokenHours`, and the widget keeps it in that tab's sessionStorage.

**Tokens:**
- HMAC-signed with a key derived for that tenant only, and they carry the tenant id.
- A token from one tenant never works for another.
- `token:revoke-all <id>` signs everyone out.

## Tenant isolation: what guarantees it

- **One way in.** A request is matched to a tenant only by public key plus allowed Origin (`lib/tenants.js` `resolveRequest`). Handlers receive a tenant object; there is no `?site=` lookup on the tenant API.
- **Storage.** All data lives under `data/tenants/<id>/`. Paths are built only from a validated tenant id and validated file names (`lib/store.js`), so a request value can't reach another tenant's folder.
- **Prompt.** `buildPrompt(tenant)` reads only that tenant's live snapshot and `knowledge/<id>/`. `persona.js` contains no company facts. CompuBrain's payment rules are in its own `assistant.instructions`.
- **Caches and limits** are keyed by tenant: the snapshot index, conversations, OTP codes, rate limits and the token cache.
- **Secrets.** Each tenant's secrets are AES-256-GCM encrypted under a per-tenant key, with the tenant id and kind as associated data. Ciphertext copied to another tenant fails to decrypt.
- **Leads** go only to that tenant's own database, its own alert numbers and its own Digidend address (`submitform/<domain>`). Nothing is shared between tenants.
- **Conversation history is held by the server.** The browser sends a conversation id plus the new question, so it can't plant fake assistant messages. Transcripts are written server-side.
- **Tests:** `tests/server.test.js` and `tests/core.test.js` use two fixture tenants with canary strings. They check:
  - neither tenant's canary appears in the other's prompts;
  - tokens and keys fail across tenants;
  - files are written only to the right tenant's folder.

## Crawling

**Order of work:**
1. **Discovery:** robots.txt (user-agent token `MonogramBot`, with Crawl-delay), sitemaps, links, then pages from the last snapshot that this run didn't reach. Those are re-checked so deleted pages drop out.
2. **Safety:** only the tenant's `crawl.domains`, through `lib/ssrf.js`. That module:
   - allows http/https on ports 80/443 only;
   - checks every resolved address at connect time and refuses private, loopback, link-local and metadata ranges, including IPv4-mapped and NAT64 forms;
   - re-validates every redirect hop;
   - caps response size and time.
3. **Extraction:** main content without site chrome. It falls back to the body when `<main>` is nearly empty. Duplicates are removed by a hash of the full text. Lines repeated on most pages are kept only once.
4. **Quality gate:** the new crawl does **not** go live when any of these is true:
   - the start page failed;
   - no pages were found;
   - over 30% of requests failed;
   - more than 30% fewer pages than before (sites with 5+ pages);
   - more than 50% less text.

   The old snapshot stays live, and the rejected result is kept for inspection (`crawl:candidate`).
5. **Grace period:** a page that failed with a network or 5xx error is carried over for up to 3 runs. A 404/410 removes it immediately.
6. **Publishing:** the switch is atomic (`live.json`). The last 7 snapshots are kept, and `crawl:rollback` restores the previous one.

**Schedule (worker):**
- Each tenant has a fixed minute between 23:00 and 23:59 in `crawl.timezone`, a hash of its id, so tenants are spread over the hour.
- There is a catch-up crawl when there has been no successful crawl for 36 hours, and an immediate first crawl for new tenants.
- At most `CRAWL_CONCURRENCY` crawls run at once, never two for the same tenant (cross-process lock).

**JavaScript-only sites:**
- Set `crawl.render` to `true` for the tenant, and install Playwright on the server: `npm i playwright && npx playwright install chromium`.
- Pages whose static HTML has almost no text are then rendered in headless Chromium, with the same domain and address restrictions.
- compubrain.com's home page puts most of its sections in client-side code. Turn this on for it if those sections matter.

**Why a crawl can work locally but fail on the server:** the server's IP or our user-agent may be blocked by a firewall or WAF.
- Check with `node admin.js crawl <id>`; the report lists errors per URL.
- Then ask the site owner to allow `MonogramBot`, or set `crawl.userAgent` for that tenant.

## Setup and deployment

```bash
npm ci
cp .env.example .env          # fill in ANTHROPIC_API_KEY, INTERAKT_API_KEY, PUBLIC_URL, TRUST_PROXY
node admin.js keygen          # paste the printed MONOGRAM_MASTER_KEY into .env (keep a safe copy)
npm test
node server.js                # API, behind Nginx/Caddy with TLS
node worker.js                # second process; keep both running with systemd or pm2
```

- **Code only.** Deploy the code (`git pull`) plus a `.env`. `data/` and `knowledge/` start empty and are created by the server; tenants are registered in the admin panel. Keep `.env` (especially `MONOGRAM_MASTER_KEY`) and back up `data/`: without the key, saved Interakt keys and database logins can't be read.
- **Two processes,** both started in the `agent/` folder so they share `data/` and `knowledge/`. Without `worker.js` nothing is crawled.
- **`TRUST_PROXY`** must name your proxy. Use `loopback` when Nginx runs on the same machine, or the proxy's IP. Then rate limits use the real visitor IP and can't be dodged with a forged `X-Forwarded-For`.

## Admin panel: registering tenants in the browser

Open **`https://agent.compubrain.net.in`** (it forwards to **`/admin`**; staff only). It is served by the same API process; no extra service. On a local run it is `http://localhost:<PORT>/admin`. Pages inside it: `#/tenants` (list), `#/new` (register), `#/t/<domain>` (a tenant), `#/terms` (security policy).

1. **Set the admin login in `.env`** (nobody can sign up from the web). Staff sign in with email and password only:
   ```bash
   ADMIN_EMAIL=you@compubrain.com
   ADMIN_PASSWORD=a-long-password-phrase      # 6+ characters
   ```
   - It is applied every time `server.js` starts: change the values and restart to change the login. The old password stops working at once, and if `ADMIN_EMAIL` changes, the previous `.env` admin loses access.
   - Only a scrypt hash is stored (`data/staff.json`); the server logs the email, never the password.
   - A password shorter than 6 characters is refused: the server logs `admin login from .env not applied` and keeps the previous login.
   - Extra accounts are optional: `node admin.js staff:add other@compubrain.com` (password on stdin), `staff:list`, `staff:remove`.
2. **Register tenant:** staff enter the **website URL**, a **name**, the tenant's **lead database** (`db_server`, `db_username`, `db_password`, `db_database`) and, optionally, the tenant's own **Interakt API key**.
   - With the key, WhatsApp codes (and alerts) are sent from the tenant's own WhatsApp Business number. Their Interakt account needs an approved authentication template `otp_verification` (code in the body, copy-code button), the same as compubrain.com.
   - Without it, the platform key (`INTERAKT_API_KEY` in `.env`) is used.
   - The key is stored AES-256-GCM encrypted and is never shown again. Under *Edit settings*, a blank field keeps it, a new value replaces it, and a checkbox removes it.
   - **Team WhatsApp numbers for lead alerts** (optional, with the **alert template name**).
     - **When alerts are sent:** the numbers get an **UNVERIFIED** alert when a visitor asks for a code, and a **VERIFIED** alert when they enter it.
     - **Format:** the same as `chat.php`. Template body values are status, name, phone (`+91 9909979222`), email (`Not provided (chatbot)`), page and message.
     - **Requirements:** numbers **require the tenant's own Interakt key**. Alerts are never sent with the platform key, and the key can't be removed while numbers are set.
     - **No numbers, no alerts.**
   - **Digidend (built in, nothing to set):** every inquiry of every tenant also goes to Digidend, sent the way compubrain.com's `thankyou.php` sends contact forms.
     - **Address:** `https://demo.compubrain.com:3003/api/submitform/<domain without dots>`, e.g. `compubraincom` or `rajoocom`. It is fixed in `lib/digidend.js`. `DIGIDEND_BASE` in `.env` can change the base; set it empty to switch Digidend off, which the tests do.
     - **Format:** one `multipart/form-data` POST with `name`, `phone`, `verified` (`YES`/`NO`), `conversations`, `page`, `ip` and `type_of_form=chatbot`, the same values as the lead database row.
     - **When:** sent **at once** when a visitor asks for a code (`NO`) and when they verify (`YES`). The conversation follows 30 minutes after the visit's last message.
     - **Retries:** if Digidend can't be reached, the worker retries for about 2 days (`outbox/`, then `outbox-dead/`). Sign-in and chat never wait for it.
     - **Connection:** port `:3003` and Digidend's incomplete certificate chain are handled without switching TLS checking off: the missing intermediate is downloaded from the certificate's AIA address.
   - **WhatsApp alerts and Digidend are independent:** alerts go to the team numbers if any are set, and Digidend always gets the inquiry. As in `chat.php`, VERIFIED is alerted on every verification, and UNVERIFIED is not repeated when the code is requested again within 15 minutes.
   - **Lead database writes** follow `chat.php`:
     - row `verified = 'NO'` when a code is requested, `'YES'` after verification, one row per mobile number;
     - every question and answer appended to `conversations` as `**User:**` / `**Agent:**` (`---` between visits);
     - writes wait in a queue and are retried by the worker if the database is down.

   The program does the rest:
   - connects to the database and creates table **`chatbot`** if it's missing, with the same columns as compubrain.com's `chat.php`. A wrong login, a missing database or an unreachable server is reported on the right field, and nothing is saved;
   - checks that the site is reachable and follows redirects to the real address;
   - saves the tenant under its **domain** (`rajoo.com`, `compubrain.com`: `data/tenants/rajoo.com/`, `knowledge/rajoo.com/`); the name is only shown to visitors. Older tenants can be moved with `node admin.js tenant:rename <old-id> <domain>` (stop the worker first; secrets are re-encrypted, the embed key stays);
   - creates the embed key;
   - allows the site with and without `www`;
   - reads the brand colour (`<meta name="theme-color">`) and the contact page from the home page;
   - picks the crawl time zone from the domain ending (India by default);
   - starts like compubrain.com: visitors verify their mobile number with a WhatsApp code before the first answer, 20 questions per chat, codes for +91.

   Everything can be changed later under *Edit settings*: contact person, visitor sign-in mode, alerts, rules and more.

   **Other websites (optional, on the register form and under *Edit settings*).** A client with more than one site lists the others, one per line:
   - **A subdomain or another domain**, e.g. `https://pay.compubrain.com`. The whole host is crawled.
   - **A section of a site**, e.g. `https://example.com/blog`. Only `/blog` and the pages under it are crawled; robots.txt and the sitemap are still read from the host.

   For each one, the assistant learns its pages and the widget is allowed on its origin, with and without `www`. The same embed code is pasted on every site. A website can belong to only one tenant: a site that overlaps another tenant's (the same host, or one path inside the other) is refused. Two different sections of one host, such as `/shop-a` and `/shop-b`, may belong to different tenants. Stored as `sites` in `data/tenants.json`.
3. **The result page shows the embed code to send the tenant**, with a Copy button:
   ```html
   <script>
     window.MonogramConfig = { tenantKey: "pk_…", tenantUrl: "https://their-site.com", monogramUrl: "https://agent.compubrain.net.in" };
   </script>
   <script src="https://agent.compubrain.net.in/v1/monogram.js" async></script>
   ```
   The worker crawls the site within a minute and again every night at its 23:xx slot.
4. On each tenant's page: crawl history, usage, *Crawl now*, *Pause/Resume*, *New embed key* (the old code stops working), *Edit settings* and *Leads*. Viewing leads is recorded in the audit log.
5. **Delete tenant** (bottom of the tenant's page): type the domain to confirm. The embed code stops working at once, and everything stored for the tenant on our server is removed: `data/tenants/<domain>/` (crawls, leads, chats, usage, encrypted Interakt key and DB login) and `knowledge/<domain>/`. A chat or crawl still running can't bring the folder back. Leads already written to the tenant's **own** MySQL database stay there. The deletion is recorded in the audit log, and the domain can be registered again later (with a new key).

**Security:** the sign-in page links to **Terms and conditions** (`/admin#/terms`, readable before signing in). It lists the rules staff should remember, with the numbers taken from `POLICY` in `lib/staff.js`, so the page and the enforcement always match:

| Rule | Value |
|---|---|
| Minimum password length | 6 characters, stored as a salted scrypt hash |
| Sign-in attempts per email | 5 per 15 minutes, then wait 15 minutes |
| Sign-in attempts per network address | 10 per 15 minutes |
| Idle sign-out | 60 minutes |
| Maximum session | 8 hours; a server restart signs everyone out |
| Cookie | `HttpOnly; SameSite=Strict; Path=/admin`, plus `Secure` in production |

Every API call needs the `X-Requested-With: monogram-admin` header and a same-origin `Origin`. Set **`ADMIN_ALLOWED_IPS=1.2.3.4,5.6.7.8`** to hide `/admin` (404) from every other address. Every sign-in, change and lead view is recorded in `data/audit.jsonl`.

## Leads in the tenant's own database (table `chatbot`)

Each tenant's leads and chats go into **their own** MySQL/MariaDB database, using the login entered for that tenant. The table is always named `chatbot`, with the columns of compubrain.com's `chat.php` plus `datetime` (as in `thankyou.php`). Older tables get missing columns added automatically. On the tenant's page, **Check database** connects with the saved login, saves anything still waiting, and shows the row count and the newest rows, or the exact error.

```sql
CREATE TABLE IF NOT EXISTS `chatbot` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,              -- "+919876543210"
  `verified` varchar(3) NOT NULL DEFAULT 'NO',
  `page` text NOT NULL,
  `ip` varchar(45) NOT NULL DEFAULT '',
  `conversations` longtext NOT NULL,         -- "**User:** … **Agent:** …", "---" between conversations
  `last_session` varchar(64) NOT NULL DEFAULT '',
  `datetime` datetime NOT NULL,              -- when the visitor first enquired (NOW())
  PRIMARY KEY (`id`), KEY `phone` (`phone`)
) DEFAULT CHARSET=utf8mb4;
```

**What gets written, and when:**

| Moment | Row |
|---|---|
| Visitor requests a WhatsApp code | Inserted (or updated, same number) with `verified = 'NO'` |
| Visitor enters the right code | `verified = 'YES'` |
| Each answer to a verified visitor | Appended to `conversations`: a blank line within a conversation, `---` before a new one |

**What the tenant must provide:**
- A MySQL user with **CREATE, SELECT, INSERT, UPDATE** on the database.
- A server that accepts remote connections from our server's IP (open port 3306, or the given port, to it).

**Safety:**
- The password is stored encrypted (secret `leadDb`) and is never shown again.
- All queries are prepared statements.
- The host must resolve to a public address. `ALLOW_PRIVATE_DB=1` lifts this for local testing only.

**Reliability:**
- A database outage never blocks sign-in or chat.
- Writes wait, in order, in `data/tenants/<id>/db-queue.jsonl`, and the worker retries them every minute.
- After 14 days of failures, the oldest write moves to `db-dead.jsonl`, so newer ones can continue.
- Each tenant's page in the admin panel shows the last successful write, or the error and how many writes are waiting.

**Testing against a real server:**

```bash
TEST_MYSQL=127.0.0.1:3306 TEST_MYSQL_USER=u TEST_MYSQL_PASSWORD=p TEST_MYSQL_DB=test ALLOW_PRIVATE_DB=1 node --test tests/tenant-db.test.js
```

Without `TEST_MYSQL`, the tests use an in-memory stand-in.

## Command line (optional)

Everything day to day is in the admin panel. `node admin.js` (no arguments) lists the commands; for example:

```bash
node admin.js tenant:set rajoo.com notify.numbers '["+919800000000"]'
node admin.js crawl rajoo.com                         # crawl now and print the report
node admin.js crawl:rollback rajoo.com                # put the previous crawl back live
node admin.js tenant:show rajoo.com                   # settings, last crawl, usage, embed code
```

**Pinned facts** (prices, policies, bank details) go in `knowledge/<domain>/*.md` on the server. Staff-written rules for the bot go in *Edit settings → Rules* (`assistant.instructions`). **Per-tenant model:** set `assistant.model` and `assistant.effort` (the default comes from `CHAT_MODEL`).

**Quotas:** `limits.questionsPerDay`, `limits.tokensPerMonth`, `limits.otpPerDay` and `limits.questionsPerIpPerDay`. Usage is shown by `node admin.js usage <id>`.

**Personal data:**
- `lead:export <id> <phone>` returns everything stored for a visitor.
- `lead:delete <id> <phone>` removes the lead and its transcript entries.
- Transcripts older than `retentionDays` (default 365) are deleted by the worker.
- Logs never contain full phone numbers.
- Every staff command is recorded in `data/audit.jsonl`.

## Scaling notes

**One API process plus one worker** comfortably serves dozens of tenants: chat requests mostly wait on Claude. These are kept in memory in the API process:
- rate-limit counters
- pending OTP codes
- conversation history (2 hours idle)

A restart clears them. Visitors then request a new code or start a new conversation, and their sign-in tokens stay valid. Before running **more than one API instance**, move that state to Redis or Postgres. `lib/ratelimit.js`, `lib/otp.js` and `lib/conversations.js` are the only places to change. Until then, keep a single instance.

The data folder holds one JSON file per tenant per concern, which suits up to ~50 small-site tenants. Moving to Postgres later touches only the `lib/` storage modules: the leads, snapshots, usage and conversation APIs stay the same.

## Known dependency advisory

`npm audit` reports moderate advisories in `css-what`, which cheerio uses. They concern parsing **attacker-supplied CSS selectors**. Monogram only uses fixed selectors, so they don't apply. npm's suggested fix downgrades cheerio to 0.22, which is worse. Update cheerio when a fixed release is out.
