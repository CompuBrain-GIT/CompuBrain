<?php
/**
 * Shared helpers for the form endpoints (contact.php, careers.php): configuration, validation,
 * rate limits, WhatsApp OTP through Interakt, and email delivery. Not an endpoint itself.
 *
 * SECRETS: the Interakt API key is read from the INTERAKT_API_KEY environment variable or from
 * `compubrain-config.php` ONE LEVEL ABOVE the web root (never inside it). See
 * compubrain-config.example.php in the project root.
 */
declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(int $status, string $message, array $extra = []): never
{
    respond($status, ['ok' => false, 'error' => $message] + $extra);
}

/**
 * Finds compubrain-config.php whether the site is at the web root or in a subfolder such as
 * /beta/. COMPUBRAIN_CONFIG still wins when set.
 */
function cb_config_path(): string
{
    $dir = __DIR__;
    for ($i = 0; $i < 8; $i++) {
        $candidate = $dir . '/compubrain-config.php';
        if (is_file($candidate)) return $candidate;
        $parent = dirname($dir);
        if ($parent === $dir) break;
        $dir = $parent;
    }
    $docRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    return ($docRoot ? dirname($docRoot) : dirname(__DIR__, 2)) . '/compubrain-config.php';
}

/** Common request set-up; returns the merged configuration. */
function boot(): array
{
    ini_set('display_errors', '0'); // errors go to the server log, never into the JSON response
    date_default_timezone_set('Asia/Kolkata');
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');

    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        fail(405, 'Method not allowed.');
    }

    // Same-origin only (localhost is allowed for the Vite dev proxy under `php -S`)
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
    $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
    $devOrigin = PHP_SAPI === 'cli-server' && in_array($originHost, ['localhost', '127.0.0.1'], true);
    if ($origin !== '' && $originHost !== $host && !$devOrigin) {
        fail(403, 'Requests from other sites are not accepted.');
    }

    $config = [
        'interakt_api_key' => 'X25oZFVIUTQzWDdUeW9XdDhEM25FanpmUnU4OFdfNlhmel9iMXhqMFd6RTo=',
        'interakt_endpoint' => 'https://api.interakt.ai/v1/public/message/',
        'otp_template' => 'otp_verification',
        'otp_language' => 'en',
        // WhatsApp "authentication" templates have a copy-code button that also needs the OTP.
        // Set to false if the otp_verification template has no button.
        'otp_button' => true,
        'mail_to' => 'avadh@compubrain.com',          // contact enquiries
        'careers_mail_to' => 'avadh@compubrain.com',  // job applications
        'mail_from' => 'CompuBrain Website <no-reply@compubrain.com>',
        'otp_ttl' => 300,
        'resend_after' => 30,
        'max_attempts' => 5,
        'max_per_number_hour' => 5,
        'max_per_ip_hour' => 8,
        // New-enquiry alert on WhatsApp, sent to the team after a verified contact form submission.
        // Template body: Name {{1}} · Phone {{2}} · Email {{3}} · Landing Page {{4}}.
        'notify_template' => 'compubrain_newinquiryv5',
        // Template body: {{1}} status, {{2}} name, {{3}} phone, {{4}} email, {{5}} page, {{6}} message.
        'verification_template' => 'compubrain_new_web2',
        'notify_language' => 'en',
        'notify_numbers' => ['+919909979222', '+918805500000'],
        // 'notify_numbers' => '8396850000',
        'notify_landing' => 'Contact Us',
        // Optional log file for alert API responses (keep it above the web root); '' = PHP error log.
        'notify_log' => '',
        // Database credentials (from thankyou.php)
        'db_server' => '65.0.39.16',
        'db_username' => 'compubrainnew',
        'db_password' => 'bFyBLsUdExVQgK62',
        'db_database' => 'combri_dbcompubrainnew',
        // Public base URL for uploaded files (CVs). The database stores the full file URL.
        'uploads_url' => 'https://compubrain.com',
    ];
    $configFile = getenv('COMPUBRAIN_CONFIG') ?: cb_config_path();
    if (is_file($configFile)) {
        $loaded = require $configFile;
        if (is_array($loaded)) $config = array_merge($config, $loaded);
    }
    if (getenv('INTERAKT_API_KEY')) $config['interakt_api_key'] = getenv('INTERAKT_API_KEY');
    if ($config['interakt_api_key'] === '') {
        fail(503, 'Mobile verification is not configured yet. Please call or WhatsApp us instead.');
    }

    // Sessions must be scoped to this deployment's /api/ folder, not the domain root.
    $scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/api/'));
    $cookiePath = rtrim($scriptDir, '/');
    if ($cookiePath === '' || $cookiePath === '.') $cookiePath = '/';
    session_name('cb_forms');
    session_set_cookie_params([
        'lifetime' => 0, 'path' => $cookiePath, 'httponly' => true, 'samesite' => 'Strict',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
    ]);
    session_start();
    return $config;
}

/** Request fields from a JSON body or a multipart/urlencoded form, trimmed and length-capped. */
function input(): array
{
    $type = $_SERVER['CONTENT_TYPE'] ?? '';
    $data = str_contains($type, 'application/json') ? json_decode((string) file_get_contents('php://input'), true) : $_POST;
    if (!is_array($data)) fail(400, 'Invalid request.');
    return $data;
}
function field(array $in, string $key, int $max = 2000): string
{
    return mb_substr(trim((string) ($in[$key] ?? '')), 0, $max);
}

/** Name, email and mobile — the same rules as the browser (src/lib/validation.ts). */
function person(array $in): array
{
    $p = [
        'name' => preg_replace('/\s+/u', ' ', field($in, 'name', 100)),
        'email' => field($in, 'email', 254),
        'countryCode' => '+' . ltrim(preg_replace('/[^\d+]/', '', field($in, 'countryCode', 6)), '+'),
        'mobile' => preg_replace('/\D/', '', field($in, 'mobile', 20)),
    ];
    $e = [];
    $len = mb_strlen($p['name']);
    if ($len < 2 || $len > 60 || !preg_match("/^\\p{L}[\\p{L}\\p{M} .'\\-]*$/u", $p['name'])) {
        $e['name'] = 'Enter your full name (letters only).';
    }
    if (strlen($p['email']) > 254 || !filter_var($p['email'], FILTER_VALIDATE_EMAIL)) {
        $e['email'] = 'Enter a valid email address.';
    }
    if (!preg_match('/^\+[1-9]\d{0,3}$/', $p['countryCode'])) {
        $e['countryCode'] = 'Enter a valid country code, e.g. +91.';
    } elseif ($p['countryCode'] === '+91' ? !preg_match('/^[6-9]\d{9}$/', $p['mobile'])
        : (!preg_match('/^\d{6,14}$/', $p['mobile']) || strlen($p['countryCode']) - 1 + strlen($p['mobile']) > 15)) {
        $e['mobile'] = $p['countryCode'] === '+91' ? 'Enter a valid 10-digit mobile number.' : 'Enter a valid mobile number.';
    }
    $p['phone'] = $p['countryCode'] . $p['mobile'];
    return [$p, $e];
}

/** Honeypot: real visitors never fill the hidden "website" field. */
function is_bot(array $in): bool
{
    return trim((string) ($in['website'] ?? '')) !== '';
}

/**
 * Google reCAPTCHA v3 check for a form submission. Fails (and exits) when the token is missing,
 * invalid, expired or already used, for another action, or scores below recaptcha_min_score.
 *
 * Secret: RECAPTCHA_SECRET environment variable or `recaptcha_secret` in compubrain-config.php (never
 * in the frontend). Not configured → skipped with a log line, so a missing setting can't take the forms down.
 * Google unreachable → allowed with a log line (the WhatsApp OTP still has to be passed).
 */
function recaptcha_check(array $config, array $in, string $action): void
{
    // Local development (`npm run dev` runs PHP's built-in server, never used in production): the site key
    // is registered for the live domain, so skip unless RECAPTCHA_FORCE=1 is set to test the check locally.
    if (PHP_SAPI === 'cli-server' && getenv('RECAPTCHA_FORCE') !== '1') return;
    $secret = (string) (getenv('RECAPTCHA_SECRET') ?: ($config['recaptcha_secret'] ?? ''));
    if ($secret === '') {
        error_log("reCAPTCHA skipped for {$action}: recaptcha_secret is not configured");
        return;
    }
    $token = field($in, 'recaptchaToken', 4000);
    if ($token === '') {
        fail(400, 'Our spam check could not load. Please refresh the page and try again, or call us instead.', ['recaptcha' => 'missing']);
    }

    $ch = curl_init('https://www.google.com/recaptcha/api/siteverify');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 6,
        CURLOPT_POSTFIELDS => http_build_query(['secret' => $secret, 'response' => $token, 'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '']),
    ]);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    $r = is_string($raw) ? json_decode($raw, true) : null;
    if ($status !== 200 || !is_array($r)) {
        error_log("reCAPTCHA verify unreachable for {$action}: HTTP {$status} {$curlError}");
        return;
    }

    $codes = array_map('strval', (array) ($r['error-codes'] ?? []));
    if (($r['success'] ?? false) !== true) {
        if (in_array('timeout-or-duplicate', $codes, true)) {
            fail(400, 'The spam check expired. Please submit again.', ['recaptcha' => 'expired']);
        }
        if (array_intersect($codes, ['missing-input-secret', 'invalid-input-secret'])) {
            error_log('reCAPTCHA secret rejected by Google: ' . implode(',', $codes) . ' (check recaptcha_secret)');
            return; // our configuration problem, not the visitor's
        }
        error_log("reCAPTCHA rejected {$action}: " . implode(',', $codes));
        fail(400, 'We could not confirm this submission. Please refresh the page and try again.', ['recaptcha' => 'failed']);
    }
    if (($r['action'] ?? '') !== $action) {
        error_log("reCAPTCHA action mismatch: expected {$action}, got " . ($r['action'] ?? ''));
        fail(400, 'We could not confirm this submission. Please refresh the page and try again.', ['recaptcha' => 'failed']);
    }
    $min = (float) ($config['recaptcha_min_score'] ?? 0.5);
    $score = (float) ($r['score'] ?? 0);
    if ($score < $min) {
        error_log("reCAPTCHA low score for {$action}: {$score} < {$min}");
        fail(403, 'This submission looks automated, so we could not accept it. Please try again, or call or WhatsApp us.', ['recaptcha' => 'low_score']);
    }
}

/** Sliding-window counter stored in the system temp folder; false when the limit is reached. */
function allow(string $key, int $limit, int $window = 3600): bool
{
    $file = sys_get_temp_dir() . '/cb-forms-' . hash('sha256', $key) . '.json';
    $fh = fopen($file, 'c+');
    if (!$fh) return true;
    flock($fh, LOCK_EX);
    $now = time();
    $hits = array_values(array_filter(json_decode((string) stream_get_contents($fh), true) ?: [], fn ($t) => $t > $now - $window));
    $ok = count($hits) < $limit;
    if ($ok) $hits[] = $now;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($hits));
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ok;
}

/**
 * Sends a 6-digit OTP on WhatsApp and stores its hash in the session under `$scope`
 * (separate scopes keep the contact and careers forms independent). Responds and exits.
 */
function send_otp(array $config, string $scope, array $p, ?callable $afterSent = null): never
{
    $key = "otp_{$scope}";
    $last = (int) ($_SESSION["{$key}_last_sent"] ?? 0);
    $wait = $last + (int) $config['resend_after'] - time();
    if ($wait > 0) fail(429, "Please wait {$wait} seconds before requesting a new code.", ['retryAfter' => $wait]);
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!allow('ip:' . $ip, (int) $config['max_per_ip_hour']) || !allow('phone:' . $p['phone'], (int) $config['max_per_number_hour'])) {
        fail(429, 'Too many codes requested. Please try again in an hour, or call us instead.');
    }

    $otp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $template = ['name' => $config['otp_template'], 'languageCode' => $config['otp_language'], 'bodyValues' => [$otp]];
    if ($config['otp_button']) $template['buttonValues'] = (object) ['0' => [$otp]]; // {"0": ["123456"]}
    $payload = [
        'countryCode' => $p['countryCode'],
        'phoneNumber' => $p['mobile'],
        'callbackData' => "website-{$scope}-otp",
        'type' => 'Template',
        'template' => $template,
    ];

    $r = interakt_send($config, $payload, 15);
    if (!$r['ok']) {
        error_log('Interakt OTP send failed: HTTP ' . $r['status'] . ' ' . $r['detail']);
        fail(502, 'We could not send the code to this number. Check it is on WhatsApp, or call us instead.');
    }

    $_SESSION[$key] = [
        'hash' => password_hash($otp, PASSWORD_DEFAULT),
        'phone' => $p['phone'],
        'expires' => time() + (int) $config['otp_ttl'],
        'attempts' => 0,
    ];
    $_SESSION["{$key}_last_sent"] = time();
    // The callback may add fields to the response (the chat reports how many team alerts went out).
    $extra = $afterSent !== null ? $afterSent() : null;
    respond(200, ['ok' => true, 'expiresIn' => $config['otp_ttl'], 'resendIn' => $config['resend_after']] + (is_array($extra) ? $extra : []));
}

/** Checks the OTP for `$scope`; fails (and exits) unless it matches. A matched code is used up. */
function check_otp(array $config, string $scope, string $phone, string $code): void
{
    $key = "otp_{$scope}";
    $code = preg_replace('/\D/', '', $code);
    $s = $_SESSION[$key] ?? null;
    if (!is_array($s) || $s['phone'] !== $phone) fail(400, 'Request a code for this number first.', ['restart' => true]);
    if (time() > $s['expires']) {
        unset($_SESSION[$key]);
        fail(400, 'This code has expired. Request a new one.', ['expired' => true]);
    }
    if ($s['attempts'] >= $config['max_attempts']) {
        unset($_SESSION[$key]);
        fail(429, 'Too many incorrect attempts. Request a new code.', ['expired' => true]);
    }
    if (strlen($code) !== 6 || !password_verify($code, $s['hash'])) {
        $_SESSION[$key]['attempts'] = $s['attempts'] + 1;
        $left = $config['max_attempts'] - $_SESSION[$key]['attempts'];
        fail(400, $left > 0 ? "Incorrect code. {$left} " . ($left === 1 ? 'attempt' : 'attempts') . ' left.' : 'Too many incorrect attempts. Request a new code.',
            ['fields' => ['otp' => 'Incorrect code.'], 'expired' => $left <= 0]);
    }
    unset($_SESSION[$key]);
}

/**
 * One Interakt "send message" API call. Returns ok (HTTP 2xx and result:true), the HTTP status,
 * Interakt's message id when given, and a short detail string for logs (never the API key).
 */
function interakt_send(array $config, array $payload, int $timeout = 10): array
{
    $ch = curl_init($config['interakt_endpoint']);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_HTTPHEADER => ['Authorization: Basic ' . $config['interakt_api_key'], 'Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload),
    ]);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    $res = is_string($raw) ? json_decode($raw, true) : null;
    $ok = $status >= 200 && $status < 300 && is_array($res) && ($res['result'] ?? false) === true;
    return [
        'ok' => $ok,
        'status' => $status,
        'id' => is_array($res) ? (string) ($res['id'] ?? '') : '',
        'detail' => $curlError ?: substr((string) $raw, 0, 500),
    ];
}

/** Appends one line to the alert log (config notify_log), falling back to the PHP error log. */
function notify_log(array $config, string $line): void
{
    $line = '[' . date('Y-m-d H:i:s T') . '] ' . $line;
    $file = (string) ($config['notify_log'] ?? '');
    if ($file === '' || @file_put_contents($file, $line . "\n", FILE_APPEND | LOCK_EX) === false) error_log($line);
}

/**
 * WhatsApp "new enquiry" alert (template notify_template) to every number in notify_numbers.
 * Never throws or exits: a failure is logged and reported back, and the enquiry still goes through.
 * The same enquiry (number + email + message) alerts only once in 10 minutes, so repeated
 * submissions cannot send duplicate alerts. Returns how many numbers were reached.
 */
function notify_team(array $config, array $f): int
{
    $numbers = array_values(array_filter((array) ($config['notify_numbers'] ?? [])));
    if (!$numbers || ($config['notify_template'] ?? '') === '') return 0;

    $fingerprint = hash('sha256', $f['phone'] . '|' . mb_strtolower($f['email']) . '|' . ($f['message'] ?? ''));
    if (!allow('alert:' . $fingerprint, 1, 600)) {
        notify_log($config, 'Enquiry alert skipped (duplicate submission within 10 minutes)');
        return count($numbers);
    }

    $values = [$f['name'], $f['countryCode'] . ' ' . $f['mobile'], $f['email'], (string) $config['notify_landing']];
    $reached = 0;
    foreach ($numbers as $n) {
        $digits = preg_replace('/\D/', '', (string) $n);
        // stored as +91XXXXXXXXXX; a bare 10-digit number is treated as Indian
        [$cc, $num] = strlen($digits) === 10 ? ['+91', $digits] : ['+' . substr($digits, 0, strlen($digits) - 10), substr($digits, -10)];
        $r = interakt_send($config, [
            'countryCode' => $cc,
            'phoneNumber' => $num,
            'callbackData' => 'website-contact-alert',
            'type' => 'Template',
            'template' => ['name' => $config['notify_template'], 'languageCode' => $config['notify_language'], 'bodyValues' => $values],
        ]);
        $masked = $cc . str_repeat('*', 6) . substr($num, -4);
        if ($r['ok']) {
            $reached++;
            notify_log($config, "Enquiry alert sent to {$masked}: HTTP {$r['status']} id={$r['id']}");
        } else {
            notify_log($config, "Enquiry alert FAILED to {$masked}: HTTP {$r['status']} {$r['detail']}");
        }
    }
    return $reached;
}

/** Sends the contact OTP status and enquiry details to each configured team number; alert failure never blocks the form. */
function notify_verification_status(array $config, string $status, array $f = []): int
{
    $numbers = array_values(array_filter((array) ($config['notify_numbers'] ?? [])));
    $template = (string) ($config['verification_template'] ?? '');
    if (!$numbers || $template === '') {
        notify_log($config, 'Verification status alert skipped (no recipients or template configured)');
        return 0;
    }

    // compubrain_new_web2 body: {{1}} status, {{2}} name, {{3}} phone, {{4}} email,
    // {{5}} landing page, {{6}} message.
    $values = $f === [] ? [$status] : [
        $status,
        (string) ($f['name'] ?? ''),
        trim((string) ($f['countryCode'] ?? '') . ' ' . (string) ($f['mobile'] ?? '')),
        (string) ($f['email'] ?? ''),
        (string) ($f['page'] ?? ''),
        (string) ($f['message'] ?? ''),
    ];
    $reached = 0;
    foreach ($numbers as $n) {
        $digits = preg_replace('/\D/', '', (string) $n);
        if (strlen($digits) < 10) {
            notify_log($config, 'Verification status alert skipped (invalid recipient number)');
            continue;
        }
        [$cc, $num] = strlen($digits) === 10
            ? ['+91', $digits]
            : ['+' . substr($digits, 0, strlen($digits) - 10), substr($digits, -10)];
        $r = interakt_send($config, [
            'countryCode' => $cc,
            'phoneNumber' => $num,
            'callbackData' => 'website-contact-verification',
            'type' => 'Template',
            'template' => [
                'name' => $template,
                'languageCode' => $config['notify_language'],
                'bodyValues' => $values,
            ],
        ]);
        $masked = $cc . str_repeat('*', 6) . substr($num, -4);

        // If the status template is rejected, still deliver the enquiry with the older alert template.
        if (!$r['ok'] && $f !== [] && ($config['notify_template'] ?? '') !== '') {
            $fallback = interakt_send($config, [
                'countryCode' => $cc,
                'phoneNumber' => $num,
                'callbackData' => 'website-contact-alert-fallback',
                'type' => 'Template',
                'template' => [
                    'name' => $config['notify_template'],
                    'languageCode' => $config['notify_language'],
                    'bodyValues' => [
                        (string) ($f['name'] ?? ''),
                        trim((string) ($f['countryCode'] ?? '') . ' ' . (string) ($f['mobile'] ?? '')),
                        (string) ($f['email'] ?? ''),
                        (string) ($f['page'] ?? ''),
                    ],
                ],
            ]);
            if ($fallback['ok']) {
                $reached++;
                notify_log($config, "Verification status ({$status}) primary failed; enquiry fallback sent to {$masked}: HTTP {$fallback['status']} id={$fallback['id']}");
                continue;
            }
            notify_log($config, "Verification status ({$status}) primary failed and fallback FAILED to {$masked}: HTTP {$fallback['status']} {$fallback['detail']}");
        }

        if ($r['ok']) {
            $reached++;
            notify_log($config, "Contact verification status ({$status}) sent to {$masked}: HTTP {$r['status']} id={$r['id']}");
        } else {
            notify_log($config, "Contact verification status ({$status}) FAILED to {$masked}: HTTP {$r['status']} {$r['detail']}");
        }
    }
    return $reached;
}

/** Saves or updates the contact's pending row and returns its id, or false on a database error. */
function save_pending_submission_to_db(array $config, string $table, array $data, ?int $id = null): int|false
{
    $server = (string) ($config['db_server'] ?? '');
    $user = (string) ($config['db_username'] ?? '');
    $pass = (string) ($config['db_password'] ?? '');
    $dbName = (string) ($config['db_database'] ?? '');
    if ($server === '' || $user === '' || $dbName === '' || !preg_match('/^\w+$/', $table)) return false;

    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @mysqli_connect($server, $user, $pass, $dbName);
    if (!$conn) {
        error_log('DB connection error: ' . mysqli_connect_error());
        return false;
    }

    $columns = [];
    foreach ($data as $col => $_) {
        $safeCol = preg_replace('/[^\w]/u', '_', (string) $col);
        $columns[] = "`{$safeCol}` text NOT NULL";
    }
    $createSql = "CREATE TABLE IF NOT EXISTS `{$table}` (
        `id` int(11) unsigned NOT NULL auto_increment,
        " . implode(', ', $columns) . ",
        `verified` varchar(3) NOT NULL DEFAULT 'NO',
        PRIMARY KEY (`id`)
    );";
    if (!mysqli_query($conn, $createSql)) {
        error_log('Contact pending table creation failed: ' . mysqli_error($conn));
        mysqli_close($conn);
        return false;
    }

    $verifiedColumn = mysqli_query($conn, "SHOW COLUMNS FROM `{$table}` LIKE 'verified'");
    if (!$verifiedColumn || mysqli_num_rows($verifiedColumn) === 0) {
        if (!mysqli_query($conn, "ALTER TABLE `{$table}` ADD COLUMN `verified` varchar(3) NOT NULL DEFAULT 'NO'")) {
            error_log('Contact verified column creation failed: ' . mysqli_error($conn));
            mysqli_close($conn);
            return false;
        }
    }
    if ($verifiedColumn) mysqli_free_result($verifiedColumn);
    // Normalise values written by older versions of the form.
    mysqli_query($conn, "UPDATE `{$table}` SET `verified` = UPPER(`verified`) WHERE `verified` IN ('yes', 'no')");

    $assignments = [];
    foreach ($data as $col => $value) {
        $safeCol = preg_replace('/[^\w]/u', '_', (string) $col);
        $escaped = mysqli_real_escape_string($conn, (string) $value);
        $assignments[] = "`{$safeCol}` = '{$escaped}'";
    }

    if ($id !== null && $id > 0) {
        $sql = "UPDATE `{$table}` SET " . implode(', ', $assignments) . ", `verified` = 'NO' WHERE `id` = " . (int) $id;
        $ok = mysqli_query($conn, $sql);
        $savedId = $ok && mysqli_affected_rows($conn) >= 0 ? $id : false;
    } else {
        $cols = [];
        $vals = [];
        foreach ($data as $col => $value) {
            $safeCol = preg_replace('/[^\w]/u', '_', (string) $col);
            $cols[] = "`{$safeCol}`";
            $vals[] = "'" . mysqli_real_escape_string($conn, (string) $value) . "'";
        }
        $sql = "INSERT INTO `{$table}` (" . implode(', ', $cols) . ", `verified`) VALUES ("
            . implode(', ', $vals) . ", 'NO')";
        $ok = mysqli_query($conn, $sql);
        $savedId = $ok ? (int) mysqli_insert_id($conn) : false;
    }

    if ($savedId === false) error_log('Contact pending submission save failed: ' . mysqli_error($conn));
    mysqli_close($conn);
    return $savedId;
}

/** Updates the matching pending contact row to verified after a correct OTP. */
function mark_submission_verified_in_db(array $config, string $table, int $id, array $data): bool
{
    $server = (string) ($config['db_server'] ?? '');
    $user = (string) ($config['db_username'] ?? '');
    $pass = (string) ($config['db_password'] ?? '');
    $dbName = (string) ($config['db_database'] ?? '');
    if ($server === '' || $user === '' || $dbName === '' || $id < 1 || !preg_match('/^\w+$/', $table)) return false;

    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @mysqli_connect($server, $user, $pass, $dbName);
    if (!$conn) {
        error_log('DB connection error: ' . mysqli_connect_error());
        return false;
    }

    $assignments = [];
    foreach ($data as $col => $value) {
        $safeCol = preg_replace('/[^\w]/u', '_', (string) $col);
        $escaped = mysqli_real_escape_string($conn, (string) $value);
        $assignments[] = "`{$safeCol}` = '{$escaped}'";
    }
    $sql = "UPDATE `{$table}` SET " . implode(', ', $assignments)
        . ", `verified` = 'YES' WHERE `id` = " . (int) $id;
    $ok = mysqli_query($conn, $sql);
    if (!$ok || mysqli_affected_rows($conn) < 1) {
        error_log('Contact verified submission update failed: ' . mysqli_error($conn));
        $ok = false;
    }
    mysqli_close($conn);
    return $ok;
}

/** Opens the site database (same credentials as the form tables) with utf8mb4, or returns null. */
function db_connect(array $config): ?mysqli
{
    $server = (string) ($config['db_server'] ?? '');
    $user = (string) ($config['db_username'] ?? '');
    $dbName = (string) ($config['db_database'] ?? '');
    if ($server === '' || $user === '' || $dbName === '') return null;
    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @mysqli_connect($server, $user, (string) ($config['db_password'] ?? ''), $dbName);
    if (!$conn) {
        error_log('DB connection error: ' . mysqli_connect_error());
        return null;
    }
    mysqli_set_charset($conn, 'utf8mb4');
    return $conn;
}

function header_safe(string $v): string
{
    return str_replace(["\r", "\n"], ' ', $v);
}

/**
 * Emails a plain-text message, optionally with one attachment ['path','name','type'].
 * Under `php -S` (local development) it writes to contact-dev.log in the project root instead.
 */
function deliver(array $config, string $to, string $subject, string $body, string $replyName, string $replyEmail, ?array $attachment = null): bool
{
    if (PHP_SAPI === 'cli-server') {
        $note = $attachment ? "\n[attachment: {$attachment['name']}, {$attachment['type']}, " . filesize($attachment['path']) . " bytes]" : '';
        return (bool) file_put_contents(dirname(__DIR__, 2) . '/contact-dev.log', "=== To: {$to} | {$subject}\n{$body}{$note}\n\n", FILE_APPEND);
    }
    $headers = [
        'From: ' . header_safe($config['mail_from']),
        'Reply-To: ' . header_safe($replyName) . ' <' . header_safe($replyEmail) . '>',
        'MIME-Version: 1.0',
    ];
    if ($attachment) {
        $boundary = 'cb-' . bin2hex(random_bytes(12));
        $headers[] = "Content-Type: multipart/mixed; boundary=\"{$boundary}\"";
        $name = header_safe(str_replace('"', '', $attachment['name']));
        $message = "--{$boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n{$body}\r\n"
            . "--{$boundary}\r\nContent-Type: {$attachment['type']}; name=\"{$name}\"\r\nContent-Transfer-Encoding: base64\r\n"
            . "Content-Disposition: attachment; filename=\"{$name}\"\r\n\r\n"
            . chunk_split(base64_encode((string) file_get_contents($attachment['path']))) . "--{$boundary}--";
    } else {
        $headers[] = 'Content-Type: text/plain; charset=UTF-8';
        $headers[] = 'Content-Transfer-Encoding: 8bit';
        $message = $body;
    }
    return mail($to, '=?UTF-8?B?' . base64_encode(header_safe($subject)) . '?=', $message, implode("\r\n", $headers));
}

/**
 * Saves verified form submissions to the database matching thankyou.php schema.
 * Stores in both a specific table (e.g. Contact_us_new, Career_new) and `collective_data`.
 */
function record_submission_to_db(array $config, string $table, array $data, array $collective, ?int $id = null): bool
{
    $server = (string) ($config['db_server'] ?? '');
    $user = (string) ($config['db_username'] ?? '');
    $pass = (string) ($config['db_password'] ?? '');
    $dbName = (string) ($config['db_database'] ?? '');

    if ($server === '' || $user === '' || $dbName === '') {
        return false;
    }

    try {
        mysqli_report(MYSQLI_REPORT_OFF);
        $conn = @mysqli_connect($server, $user, $pass, $dbName);
        if (!$conn) {
            error_log('DB connection error: ' . mysqli_connect_error());
            return false;
        }

        // 1. Create table if not exists, ensure the `verified` column exists and save the row.
        $assignments = [];
        $cols = [];
        $vals = [];
        $createCols = ["`id` int(11) unsigned NOT NULL auto_increment"];
        foreach ($data as $col => $val) {
            $safeCol = preg_replace('/[^\w]/u', '_', (string) $col);
            $escaped = mysqli_real_escape_string($conn, (string) $val);
            $createCols[] = "`{$safeCol}` text NOT NULL";
            $cols[] = "`{$safeCol}`";
            $vals[] = "'{$escaped}'";
            $assignments[] = "`{$safeCol}` = '{$escaped}'";
        }
        $createCols[] = "`verified` varchar(3) NOT NULL DEFAULT 'YES'";
        $createCols[] = "PRIMARY KEY (`id`)";

        $createSql = "CREATE TABLE IF NOT EXISTS `{$table}` (" . implode(', ', $createCols) . ");";
        if (!mysqli_query($conn, $createSql)) {
            error_log('Submission table creation failed: ' . mysqli_error($conn));
            mysqli_close($conn);
            return false;
        }

        $verifiedColumn = mysqli_query($conn, "SHOW COLUMNS FROM `{$table}` LIKE 'verified'");
        if (!$verifiedColumn || mysqli_num_rows($verifiedColumn) === 0) {
            if (!mysqli_query($conn, "ALTER TABLE `{$table}` ADD COLUMN `verified` varchar(3) NOT NULL DEFAULT 'YES'")) {
                error_log('Submission verified column creation failed: ' . mysqli_error($conn));
                mysqli_close($conn);
                return false;
            }
        }
        if ($verifiedColumn) mysqli_free_result($verifiedColumn);
        // Normalise values written by older versions of the form.
        mysqli_query($conn, "UPDATE `{$table}` SET `verified` = UPPER(`verified`) WHERE `verified` IN ('yes', 'no')");

        if ($id !== null && $id > 0) {
            $assignments[] = "`verified` = 'YES'";
            $saved = mysqli_query($conn, "UPDATE `{$table}` SET " . implode(', ', $assignments) . " WHERE `id` = " . (int) $id);
        } else {
            $cols[] = '`verified`';
            $vals[] = "'YES'";
            $saved = mysqli_query($conn, "INSERT INTO `{$table}` (" . implode(', ', $cols) . ") VALUES (" . implode(', ', $vals) . ");");
        }
        if (!$saved) {
            error_log('Submission save failed: ' . mysqli_error($conn));
            mysqli_close($conn);
            return false;
        }

        // 2. Collective data table (name, email, phone, page, ip, datetime)
        $collCreate = "CREATE TABLE IF NOT EXISTS `collective_data` (
            `id` int(11) unsigned NOT NULL auto_increment,
            `name` varchar(150) NOT NULL,
            `email` varchar(150) NOT NULL,
            `phone` varchar(150) NOT NULL,
            `page` text NOT NULL,
            `ip` varchar(20) NOT NULL,
            `datetime` datetime NOT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `email_phone` (`email`, `phone`)
        );";
        mysqli_query($conn, $collCreate);

        $safeName = mysqli_real_escape_string($conn, (string) ($collective['name'] ?? ''));
        $safeEmail = mysqli_real_escape_string($conn, (string) ($collective['email'] ?? ''));
        $safePhone = mysqli_real_escape_string($conn, (string) ($collective['phone'] ?? ''));
        $safePage = mysqli_real_escape_string($conn, (string) ($collective['page'] ?? ''));
        $safeIp = mysqli_real_escape_string($conn, (string) ($collective['ip'] ?? ''));
        $now = date('Y-m-d H:i:s');

        $collInsert = "INSERT INTO `collective_data` (`name`, `email`, `phone`, `page`, `ip`, `datetime`)
            VALUES ('{$safeName}', '{$safeEmail}', '{$safePhone}', '{$safePage}', '{$safeIp}', '{$now}')
            ON DUPLICATE KEY UPDATE `page` = VALUES(`page`), `ip` = VALUES(`ip`), `datetime` = VALUES(`datetime`);";
        mysqli_query($conn, $collInsert);

        mysqli_close($conn);
        return true;
    } catch (\Throwable $e) {
        error_log('Database record error: ' . $e->getMessage());
        return false;
    }
}

