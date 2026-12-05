<?php
/**
 * Contact form endpoint: WhatsApp OTP verification (Interakt) + enquiry delivery by email.
 *
 *   POST {"action":"send",   name, email, countryCode, mobile, message, topic?, dept?, page?}
 *        → validates the form and sends a 6-digit OTP on WhatsApp.
 *   POST {"action":"verify", ...same fields, otp}
 *        → checks the OTP; when it matches, emails the enquiry to `mail_to` and sends the team a
 *          WhatsApp alert (template `notify_template`) on each of `notify_numbers`.
 *
 * Limits: 30 s between codes, 5 codes per number and 8 per IP per hour, 5 wrong guesses per code,
 * codes expire after 5 minutes. Helpers and configuration: _shared.php.
 */
declare(strict_types=1);
require __DIR__ . '/_shared.php';

$config = boot();
$in = input();
[$p, $errors] = person($in);
$f = $p + [
    'message' => field($in, 'message', 2000),
    'topic' => field($in, 'topic', 120),
    'dept' => field($in, 'dept', 40),
    'page' => field($in, 'page', 200),
];
$len = mb_strlen($f['message']);
if ($len < 10 || $len > 1000) $errors['message'] = 'Write a short message (10 to 1,000 characters).';
if ($errors) fail(422, 'Please check the highlighted fields.', ['fields' => $errors]);

$action = (string) ($in['action'] ?? '');
if (is_bot($in)) respond(200, $action === 'send' ? ['ok' => true, 'expiresIn' => $config['otp_ttl'], 'resendIn' => $config['resend_after']] : ['ok' => true]);

if ($action === 'send') send_otp($config, 'contact', $p);

if ($action === 'verify') {
    check_otp($config, 'contact', $p['phone'], (string) ($in['otp'] ?? ''));
    $body = implode("\n", array_filter([
        'New enquiry from the CompuBrain website (mobile number verified by WhatsApp OTP).',
        '',
        'Name:    ' . $f['name'],
        'Email:   ' . $f['email'],
        'Mobile:  ' . $f['countryCode'] . ' ' . $f['mobile'] . ' (verified)',
        $f['topic'] !== '' ? 'Topic:   ' . $f['topic'] : null,
        $f['dept'] !== '' ? 'Dept:    ' . $f['dept'] : null,
        $f['page'] !== '' ? 'Page:    ' . $f['page'] : null,
        '',
        'Message:',
        $f['message'],
        '',
        '—',
        'Sent ' . date('j M Y, H:i T') . ' from IP ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
    ], fn ($l) => $l !== null));
    $subject = 'Website enquiry: ' . $f['name'] . ($f['topic'] !== '' ? ' — ' . $f['topic'] : '');
    $mailed = deliver($config, $config['mail_to'], $subject, $body, $f['name'], $f['email']);
    if (!$mailed) error_log('Contact form email failed for verified enquiry from ' . $p['phone']);

    // Save to Database (supports both original Contact_Us and Contact_us_new tables)
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $refPage = !empty($_SERVER['HTTP_REFERER']) ? $_SERVER['HTTP_REFERER'] : ($f['page'] !== '' ? $f['page'] : 'https://compubrain.com/');
    if (!str_starts_with($refPage, 'http://') && !str_starts_with($refPage, 'https://')) {
        $refPage = 'https://compubrain.com' . (str_starts_with($refPage, '/') ? $refPage : '/' . $refPage);
    }

    record_submission_to_db(
        $config,
        'Contact_Us',
        [
            'Name' => $f['name'],
            'Email' => $f['email'],
            'Country_code' => $p['countryCode'],
            'Contact_no' => $p['mobile'],
            'Message' => $f['message'],
            'page' => $refPage,
            'ip' => $ip,
            'datetime' => date('Y-m-d H:i:s'),
        ],
        [
            'name' => $f['name'],
            'email' => $f['email'],
            'phone' => $p['phone'],
            'page' => $refPage,
            'ip' => $ip,
        ]
    );

    // WhatsApp alert to the team: only after validation + OTP; its failure never blocks the enquiry.
    $alerted = notify_team($config, $f);
    // The enquiry counts as received if it reached the team by email or by WhatsApp.
    if (!$mailed && $alerted === 0) {
        fail(502, 'Your number is verified, but the message could not be delivered. Please call or WhatsApp us.');
    }
    respond(200, ['ok' => true]);
}

fail(400, 'Unknown action.');
