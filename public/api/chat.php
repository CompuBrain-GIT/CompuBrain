<?php
/**
 * AI assistant sign-in (WhatsApp OTP, Interakt) + chat transcript storage in the `agent` table.
 *
 *   POST {"action":"send",   name, countryCode, mobile, page?}
 *        → validates name and number, sends a 6-digit OTP on WhatsApp, saves the visitor as Unverified
 *          (one row per mobile number) and alerts the team on WhatsApp (status UNVERIFIED).
 *   POST {"action":"verify", name, countryCode, mobile, otp}
 *        → checks the OTP, marks the row Verified, alerts the team (status VERIFIED) and returns a signed chat token. The chat server
 *          (agent/) answers only requests that carry a valid token, so the sign-in cannot be skipped.
 *   POST {"action":"log",    token, question, answer}
 *        → appends one exchange to the row's `conversations` column as readable text:
 *              **User:**
 *              - question
 *
 *              **Agent:**
 *              - answer
 *          Never overwritten, no timestamps. Each page load is a new conversation (its own 20 questions),
 *          separated from the previous one in the same record by a `---` line.
 *   POST {"action":"check",  token}
 *        → server-to-server, from the chat server: {ok, name} when the token is valid, else 401.
 *   POST {"action":"list",   adminToken, offset?}
 *        → newest transcripts for the viewer at /chat-admin.html (needs chat_admin_token).
 *
 * Configuration (compubrain-config.php above the web root, or environment variables):
 *   chat_token_secret / CHAT_TOKEN_SECRET  optional. When set to the same value on both servers, the chat server checks
 *                                          tokens itself; when unset here, a secret is derived from this server's own
 *                                          settings and the chat server asks action "check" instead (no setup needed)
 *   chat_admin_token  / CHAT_ADMIN_TOKEN   long random string for the transcript viewer ('' = viewer off)
 * OTP limits and the database connection are shared with the contact form (_shared.php).
 */
declare(strict_types=1);
require __DIR__ . '/_shared.php';

const CHAT_TABLE = 'agent';
// How long a verified visitor isn't asked again (the browser also forgets it in a new tab or after a restart).
const CHAT_TOKEN_HOURS = 4;

$config = boot();
$in = input();
$action = (string) ($in['action'] ?? '');
$secret = (string) (getenv('CHAT_TOKEN_SECRET') ?: ($config['chat_token_secret'] ?? ''));
if ($secret === '') {
    // No dedicated secret configured: derive a stable one from this server's existing private settings,
    // so the chat works without extra setup. The chat server then checks tokens with action "check".
    $secret = hash_hmac('sha256', 'compubrain-chat-token-v1', (string) $config['interakt_api_key'] . '|' . (string) ($config['db_password'] ?? ''));
}

/* ---------- helpers ---------- */

function b64url(string $raw): string
{
    return rtrim(strtr(base64_encode($raw), '+/', '-_'), '=');
}

/** Signed, expiring token: base64url(JSON {rid, ph, n, exp}) . "." . base64url(HMAC-SHA256). */
function chat_token_issue(string $secret, int $rowId, string $phone, string $name): array
{
    $exp = time() + CHAT_TOKEN_HOURS * 3600;
    $payload = b64url(json_encode(['rid' => $rowId, 'ph' => $phone, 'n' => $name, 'exp' => $exp], JSON_UNESCAPED_UNICODE));
    return [$payload . '.' . b64url(hash_hmac('sha256', $payload, $secret, true)), $exp];
}

function chat_token_read(string $secret, string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 2) return null;
    if (!hash_equals(b64url(hash_hmac('sha256', $parts[0], $secret, true)), $parts[1])) return null;
    $data = json_decode((string) base64_decode(strtr($parts[0], '-_', '+/')), true);
    if (!is_array($data) || (int) ($data['exp'] ?? 0) < time()) return null;
    return $data;
}

function chat_table(mysqli $conn): bool
{
    // LONGTEXT so a long chat (agent answers can be long) is never truncated; utf8mb4 keeps emoji.
    $ok = mysqli_query($conn, 'CREATE TABLE IF NOT EXISTS `' . CHAT_TABLE . '` (
        `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
        `name` varchar(100) NOT NULL,
        `phone` varchar(20) NOT NULL,
        `verified` varchar(3) NOT NULL DEFAULT \'NO\',
        `page` text NOT NULL,
        `ip` varchar(45) NOT NULL DEFAULT \'\',
        `conversations` longtext NOT NULL,
        `last_session` varchar(64) NOT NULL DEFAULT \'\',
        PRIMARY KEY (`id`),
        KEY `phone` (`phone`)
    ) DEFAULT CHARSET=utf8mb4');
    if (!$ok) {
        error_log('Chat table creation failed: ' . mysqli_error($conn));
        return false;
    }
    // Tables created by the first version have no `last_session` column (which page-load session wrote last).
    $col = mysqli_query($conn, 'SHOW COLUMNS FROM `' . CHAT_TABLE . "` LIKE 'last_session'");
    if ($col && mysqli_num_rows($col) === 0) {
        if (!mysqli_query($conn, 'ALTER TABLE `' . CHAT_TABLE . "` ADD COLUMN `last_session` varchar(64) NOT NULL DEFAULT ''")) {
            error_log('Chat last_session column creation failed: ' . mysqli_error($conn));
        }
    }
    if ($col) mysqli_free_result($col);
    return true;
}

/** The visitor's existing record (newest, if older duplicates exist), so a mobile number keeps one row. */
function chat_find(mysqli $conn, string $phone): ?array
{
    $stmt = mysqli_prepare($conn, 'SELECT `id`, `verified` FROM `' . CHAT_TABLE . '` WHERE `phone` = ? ORDER BY `id` DESC LIMIT 1');
    if (!$stmt) return null;
    mysqli_stmt_bind_param($stmt, 's', $phone);
    mysqli_stmt_execute($stmt);
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt)) ?: null;
    mysqli_stmt_close($stmt);
    return $row;
}

/**
 * WhatsApp inquiry alert to the team numbers (notify_numbers), sent exactly like the contact form's:
 * same template (verification_template, with the enquiry template as fallback), same moment (before the
 * response) and the same kind of values. The message field says the inquiry came from the chatbot.
 * Never throws: a failure is logged and the visitor's sign-in carries on. Returns team numbers reached.
 */
function chat_alert(array $config, string $status, array $p, string $page): int
{
    try {
        // compubrain_new_web2: {{1}} status, {{2}} name, {{3}} phone, {{4}} email, {{5}} landing page, {{6}} message
        $reached = notify_verification_status($config, $status, [
            'name' => $p['name'],
            'countryCode' => $p['countryCode'],
            'mobile' => $p['mobile'],
            'email' => 'Not provided (chatbot)',
            'page' => $page,
            'message' => 'This inquiry came from the chatbot.',
        ]);
        if ($reached === 0) error_log("Chat {$status} WhatsApp alert reached no team number for {$p['phone']} (see notify_log)");
        return $reached;
    } catch (\Throwable $e) {
        error_log('Chat WhatsApp alert error: ' . $e->getMessage());
        return 0;
    }
}

/** The page the visitor is on, as a full URL (the contact form sends the same). */
function chat_page(array $in): string
{
    $page = !empty($_SERVER['HTTP_REFERER']) ? (string) $_SERVER['HTTP_REFERER'] : field($in, 'page', 300);
    if (!str_starts_with($page, 'http://') && !str_starts_with($page, 'https://')) $page = 'https://compubrain.com/';
    return mb_substr($page, 0, 300);
}


/** Runs a prepared statement; values are always bound, never put into the SQL text. */
function chat_exec(mysqli $conn, string $sql, string $types, array $values): bool
{
    $stmt = mysqli_prepare($conn, $sql);
    if (!$stmt) {
        error_log('Chat query prepare failed: ' . mysqli_error($conn));
        return false;
    }
    mysqli_stmt_bind_param($stmt, $types, ...$values);
    $ok = mysqli_stmt_execute($stmt);
    if (!$ok) error_log('Chat query failed: ' . mysqli_stmt_error($stmt));
    mysqli_stmt_close($stmt);
    return $ok;
}

/** Message → bullet lines: list items keep their nesting, every other non-empty line becomes a bullet. */
function chat_bullets(string $text): string
{
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', str_replace(["\r\n", "\r"], "\n", $text)) ?? '';
    $out = [];
    $inFence = false;
    foreach (explode("\n", trim($text)) as $line) {
        $line = rtrim($line);
        if (preg_match('/^\s*```/', $line)) { $inFence = !$inFence; continue; }
        if (trim($line) === '' || preg_match('/^\s*(?:[-*_]\s*){3,}$/', $line)) continue;
        if ($inFence) { $out[] = '  ' . $line; continue; }
        if (preg_match('/^(\s*)(?:[-*•]|\d+[.)])\s+(.*)$/u', $line, $m)) {
            $depth = min(intdiv(strlen(str_replace("\t", '  ', $m[1])), 2), 3);
            $out[] = str_repeat('  ', $depth) . '- ' . $m[2];
            continue;
        }
        if (preg_match('/^\s*#{1,6}\s+(.*)$/u', $line, $m)) {
            $out[] = '- **' . str_replace('**', '', $m[1]) . '**';
            continue;
        }
        $out[] = '- ' . trim($line);
    }
    return $out ? implode("\n", $out) : '- …';
}

function chat_person(array $in): array
{
    [$p, $errors] = person($in);
    unset($errors['email']); // the chat asks only for name and mobile
    if ($errors) fail(422, 'Please check your name and mobile number.', ['fields' => $errors]);
    return $p;
}

/* ---------- actions ---------- */

// Server-to-server: the chat server (agent.compubrain.net.in) asks whether a visitor's token is valid.
if ($action === 'check') {
    if (!allow('chat-check:' . ($_SERVER['REMOTE_ADDR'] ?? ''), 3000)) fail(429, 'Too many checks.');
    $t = chat_token_read($secret, (string) ($in['token'] ?? ''));
    if (!$t) fail(401, 'Invalid or expired token.', ['verify' => true]);
    respond(200, ['ok' => true, 'name' => (string) ($t['n'] ?? ''), 'exp' => (int) $t['exp']]);
}

if ($action === 'send') {
    $p = chat_person($in);
    if (is_bot($in)) respond(200, ['ok' => true, 'expiresIn' => $config['otp_ttl'], 'resendIn' => $config['resend_after']]);
    $page = chat_page($in);
    send_otp($config, 'chat', $p, function () use ($config, $p, $page): array {
        // Saved as soon as the code is requested, so the visitor stays on record (Unverified) even if they
        // never enter it. One row per mobile number: a returning number updates its row instead of adding one,
        // and a number that was verified before keeps its Verified status.
        $id = 0;
        $conn = db_connect($config);
        if ($conn && chat_table($conn)) {
            $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
            $row = chat_find($conn, $p['phone']);
            if ($row) {
                $id = (int) $row['id'];
                chat_exec($conn, 'UPDATE `' . CHAT_TABLE . '` SET `name` = ?, `page` = ?, `ip` = ? WHERE `id` = ?', 'sssi', [$p['name'], $page, $ip, $id]);
            } elseif (chat_exec($conn, 'INSERT INTO `' . CHAT_TABLE . "` (`name`, `phone`, `verified`, `page`, `ip`, `conversations`) VALUES (?, ?, 'NO', ?, ?, '')", 'ssss', [$p['name'], $p['phone'], $page, $ip])) {
                $id = (int) mysqli_insert_id($conn);
            }
        }
        if ($conn) mysqli_close($conn);
        // A database outage must not lock visitors out of the chat; it is logged instead.
        if ($id < 1) error_log('Chat lead could not be saved for ' . $p['phone']);
        $_SESSION['chat_pending'] = ['id' => $id, 'phone' => $p['phone'], 'page' => $page];
        // One UNVERIFIED alert per number per browser session (a resent code doesn't repeat it);
        // only marked once it actually reached someone, so a failed alert is tried again next time.
        $alerted = $_SESSION['chat_alerted'] ?? [];
        $reached = 0;
        if (empty($alerted[$p['phone']])) {
            $reached = chat_alert($config, 'UNVERIFIED', $p, $page);
            if ($reached > 0) $_SESSION['chat_alerted'] = $alerted + [$p['phone'] => true];
        }
        return ['alerted' => $reached];
    });
}

if ($action === 'verify') {
    $p = chat_person($in);
    check_otp($config, 'chat', $p['phone'], (string) ($in['otp'] ?? ''));
    $pending = $_SESSION['chat_pending'] ?? null;
    unset($_SESSION['chat_pending']);
    $id = is_array($pending) && ($pending['phone'] ?? '') === $p['phone'] ? (int) ($pending['id'] ?? 0) : 0;
    $conn = db_connect($config);
    if ($conn && chat_table($conn)) {
        if ($id < 1) $id = (int) (chat_find($conn, $p['phone'])['id'] ?? 0);
        if ($id > 0) {
            chat_exec($conn, 'UPDATE `' . CHAT_TABLE . "` SET `name` = ?, `verified` = 'YES' WHERE `id` = ?", 'si', [$p['name'], $id]);
        } else {
            $page = is_array($pending) ? (string) ($pending['page'] ?? '') : '';
            $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
            if (chat_exec($conn, 'INSERT INTO `' . CHAT_TABLE . "` (`name`, `phone`, `verified`, `page`, `ip`, `conversations`) VALUES (?, ?, 'YES', ?, ?, '')", 'ssss', [$p['name'], $p['phone'], $page, $ip])) {
                $id = (int) mysqli_insert_id($conn);
            }
        }
    }
    if ($conn) mysqli_close($conn);
    if ($id < 1) error_log('Chat verified lead could not be saved for ' . $p['phone']);
    // A code works once, so each successful verification alerts once.
    $alerted = chat_alert($config, 'VERIFIED', $p, is_array($pending) && !empty($pending['page']) ? (string) $pending['page'] : chat_page($in));
    [$token, $exp] = chat_token_issue($secret, $id, $p['phone'], $p['name']);
    respond(200, ['ok' => true, 'name' => $p['name'], 'token' => $token, 'expiresAt' => $exp, 'alerted' => $alerted]);
}

if ($action === 'log') {
    $t = chat_token_read($secret, (string) ($in['token'] ?? ''));
    if (!$t) fail(401, 'Please verify your number again.', ['verify' => true]);
    $rid = (int) ($t['rid'] ?? 0);
    if ($rid < 1) respond(200, ['ok' => true, 'stored' => false]); // lead row was never saved (database outage)
    if (!allow('chat-log:' . $rid, 200)) fail(429, 'Too many messages.');
    // A new id on every page load; a change of id starts a new conversation in the same record.
    $session = preg_replace('/[^\w-]/', '', field($in, 'sessionId', 64)) ?: 'none';
    $question = field($in, 'question', 2000);
    $answer = field($in, 'answer', 20000);
    if ($question === '' || $answer === '') fail(422, 'Nothing to save.');
    $block = "**User:**\n" . chat_bullets($question) . "\n\n**Agent:**\n" . chat_bullets($answer);
    $conn = db_connect($config);
    // Appends, never overwrites: a blank line between exchanges of the same conversation, and a `---` line
    // before the first exchange of a new one (a new page load). `conversations` is assigned before
    // `last_session`, so the CASE still sees the previous session id. Verified rows only.
    $ok = $conn && chat_table($conn) && chat_exec(
        $conn,
        'UPDATE `' . CHAT_TABLE . "` SET
            `conversations` = CASE
                WHEN `conversations` = '' THEN ?
                WHEN `last_session` = ? THEN CONCAT(`conversations`, '\n\n', ?)
                ELSE CONCAT(`conversations`, '\n\n---\n\n', ?)
            END,
            `last_session` = ?
        WHERE `id` = ? AND `verified` = 'YES'",
        'sssssi',
        [$block, $session, $block, $block, $session, $rid],
    );
    if ($conn) mysqli_close($conn);
    if (!$ok) fail(502, 'Could not save the conversation.');
    respond(200, ['ok' => true, 'stored' => true]);
}

if ($action === 'list') {
    $adminToken = (string) (getenv('CHAT_ADMIN_TOKEN') ?: ($config['chat_admin_token'] ?? ''));
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    if (!allow('chat-admin:' . $ip, 60)) fail(429, 'Too many requests. Please wait a while.');
    if ($adminToken === '' || !hash_equals($adminToken, (string) ($in['adminToken'] ?? ''))) fail(401, 'Wrong admin token.');
    $offset = max(0, (int) ($in['offset'] ?? 0));
    $conn = db_connect($config);
    if (!$conn || !chat_table($conn)) fail(502, 'Could not reach the database.');
    $res = mysqli_query($conn, 'SELECT `id`, `name`, `phone`, `verified`, `page`, `conversations` FROM `' . CHAT_TABLE . '` ORDER BY `id` DESC LIMIT 50 OFFSET ' . $offset);
    $rows = $res ? mysqli_fetch_all($res, MYSQLI_ASSOC) : [];
    mysqli_close($conn);
    respond(200, ['ok' => true, 'conversations' => $rows]);
}

fail(400, 'Unknown action.');
