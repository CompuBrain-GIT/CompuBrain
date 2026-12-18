<?php
/**
 * Contact form endpoint: WhatsApp OTP verification (Interakt) + enquiry delivery by email.
 *
 *   POST {"action":"send",   name, email, countryCode, mobile, message, topic?, dept?, page?}
 *        → validates the form and sends a 6-digit OTP on WhatsApp, then alerts the team with the
 *          enquiry details and status "Unverified".
 *   POST {"action":"verify", ...same fields, otp}
 *        → checks the OTP; when it matches, emails the enquiry to `mail_to` and sends the team the
 *          same enquiry details again with status "Verified".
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
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$refPage = !empty($_SERVER['HTTP_REFERER']) ? $_SERVER['HTTP_REFERER'] : ($f['page'] !== '' ? $f['page'] : 'https://compubrain.com/');
if (!str_starts_with($refPage, 'http://') && !str_starts_with($refPage, 'https://')) {
    $refPage = 'https://compubrain.com' . (str_starts_with($refPage, '/') ? $refPage : '/' . $refPage);
}
$submissionData = [
    'Name' => $f['name'],
    'Email' => $f['email'],
    'Country_code' => $p['countryCode'],
    'Contact_no' => $p['mobile'],
    'Message' => $f['message'],
    'page' => $refPage,
    'ip' => $ip,
    'datetime' => date('Y-m-d H:i:s'),
];
$collectiveData = [
    'name' => $f['name'],
    'email' => $f['email'],
    'phone' => $p['phone'],
    'page' => $refPage,
    'ip' => $ip,
];
$len = mb_strlen($f['message']);
if ($len < 10 || $len > 1000) $errors['message'] = 'Write a short message (10 to 1,000 characters).';
if ($errors) fail(422, 'Please check the highlighted fields.', ['fields' => $errors]);

$alertData = $f;
$alertData['page'] = $refPage;
$submissionFingerprint = hash('sha256', json_encode($submissionData));

$action = (string) ($in['action'] ?? '');
if (is_bot($in)) respond(200, $action === 'send' ? ['ok' => true, 'expiresIn' => $config['otp_ttl'], 'resendIn' => $config['resend_after']] : ['ok' => true]);
if ($action === 'send' || $action === 'verify') recaptcha_check($config, $in, 'contact_form');

if ($action === 'send') {
    send_otp($config, 'contact', $p, function () use ($config, $p, $submissionData, $submissionFingerprint, $alertData): void {
        $pending = $_SESSION['contact_pending_submission'] ?? null;
        $existingId = is_array($pending) && ($pending['phone'] ?? '') === $p['phone']
            ? (int) ($pending['id'] ?? 0)
            : null;
        $isResend = is_array($pending) && ($pending['fingerprint'] ?? '') === $submissionFingerprint;
        $id = save_pending_submission_to_db($config, 'Contact_Us', $submissionData, $existingId);
        if ($id === false) {
            unset($_SESSION['otp_contact']);
            fail(502, 'We could not save your enquiry. Please try again or call us instead.');
        }
        $_SESSION['contact_pending_submission'] = ['id' => $id, 'phone' => $p['phone'], 'fingerprint' => $submissionFingerprint];
        // Send the details once as Unverified; a resend of the same OTP does not duplicate it.
        if (!$isResend) notify_verification_status($config, 'Unverified', $alertData);
    });
}

if ($action === 'verify') {
    check_otp($config, 'contact', $p['phone'], (string) ($in['otp'] ?? ''));
    $pending = $_SESSION['contact_pending_submission'] ?? null;
    if (!is_array($pending) || ($pending['phone'] ?? '') !== $p['phone'] || (int) ($pending['id'] ?? 0) < 1) {
        fail(400, 'Request a code for this number first.', ['restart' => true]);
    }
    $saved = record_submission_to_db($config, 'Contact_Us', $submissionData, $collectiveData, (int) $pending['id']);
    unset($_SESSION['contact_pending_submission']);
    // Send the same details again with the verified status.
    $alerted = notify_verification_status($config, 'Verified', $alertData);
    if (!$saved) {
        fail(502, 'Your number is verified, but we could not finish saving your enquiry. Please call or WhatsApp us.');
    }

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

    // The enquiry counts as received if it reached the team by email or by WhatsApp.
    if (!$mailed && $alerted === 0) {
        fail(502, 'Your number is verified, but the message could not be delivered. Please call or WhatsApp us.');
    }
    respond(200, ['ok' => true]);
}

fail(400, 'Unknown action.');
