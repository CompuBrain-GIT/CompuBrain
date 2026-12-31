<?php
/**
 * Careers application endpoint: WhatsApp OTP verification (Interakt) + application by email with CV.
 *
 *   POST JSON      {"action":"send", name, email, countryCode, mobile}  → sends the OTP
 *   POST multipart action=apply, all fields + otp + resume (file)        → verifies, emails HR
 *
 * CV: PDF, DOC, DOCX, JPG or PNG, up to 5 MB — checked by extension AND by file content.
 * Uploads larger than PHP's limits are rejected by PHP itself; public/api/.user.ini raises them
 * to fit 5 MB on hosts that read it (cPanel / PHP-FPM). Helpers and configuration: _shared.php.
 */
declare(strict_types=1);
require __DIR__ . '/_shared.php';

const DEPARTMENTS = [
    'Internship Program', 'Sales & Marketing', 'Management', 'Engineering', 'Branding', 'Design & Production',
    'Photo/Videography', 'Content Production', 'Search & Performance', 'Client Communication', 'Analyst',
    'Human Resource', 'Video Production', 'Network Administration', 'Finance & Accounts',
];
const GRADUATION = ['Under Graduation', 'Graduation', 'Post Graduation'];
const MAX_BYTES = 5 * 1024 * 1024;
/** extension → accepted detected types (Word files are often detected as zip / OLE containers) */
const RESUME_TYPES = [
    'pdf' => ['application/pdf'],
    'doc' => ['application/msword', 'application/x-ole-storage', 'application/CDFV2', 'application/vnd.ms-office'],
    'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/octet-stream'],
    'jpg' => ['image/jpeg'],
    'jpeg' => ['image/jpeg'],
    'png' => ['image/png'],
];
const SEND_TYPES = [
    'pdf' => 'application/pdf', 'doc' => 'application/msword',
    'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png',
];

// A POST bigger than post_max_size arrives with empty $_POST/$_FILES: report it as a size problem.
if (empty($_POST) && empty($_FILES) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0 && !str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'json')) {
    http_response_code(413);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Your CV is too large. Please upload a file up to 5 MB.', 'fields' => ['resume' => 'File is larger than 5 MB.']]);
    exit;
}

$config = boot();
$in = input();
$action = (string) ($in['action'] ?? '');
[$p, $errors] = person($in);
$dept = field($in, 'department', 60);
if (!in_array($dept, DEPARTMENTS, true)) $errors['department'] = 'Choose the department you are interested in.';

if ($action === 'send') {
    if ($errors) fail(422, 'Please check the highlighted fields.', ['fields' => $errors]);
    if (is_bot($in)) respond(200, ['ok' => true, 'expiresIn' => $config['otp_ttl'], 'resendIn' => $config['resend_after']]);
    recaptcha_check($config, $in, 'career_form');
    send_otp($config, 'careers', $p);
}

if ($action !== 'apply') fail(400, 'Unknown action.');

/* ---------- full application ---------- */
$a = [
    'experience' => field($in, 'experience', 20),
    'expr' => field($in, 'expr', 10),
    'curdesg' => field($in, 'curdesg', 80),
    'curcompany' => field($in, 'curcompany', 100),
    'curctc' => field($in, 'curctc', 40),
    'graduation' => field($in, 'graduation', 40),
    'qualification' => field($in, 'qualification', 80),
    'university' => field($in, 'university', 120),
];
$between = fn (string $v, int $min, int $max) => mb_strlen($v) >= $min && mb_strlen($v) <= $max;
if (!in_array($a['experience'], ['fresher', 'experienced'], true)) $errors['experience'] = 'Choose fresher or experienced.';
if ($a['experience'] === 'experienced') {
    if (!preg_match('/^\d{1,2}(\.\d{1,2})?$/', $a['expr'])) $errors['expr'] = 'Enter years and months as YY.MM, e.g. 03.06.';
    if (!$between($a['curdesg'], 2, 80)) $errors['curdesg'] = 'Enter your current designation.';
    if (!$between($a['curcompany'], 2, 100)) $errors['curcompany'] = 'Enter your current company.';
    if (!$between($a['curctc'], 1, 40)) $errors['curctc'] = 'Enter your current CTC.';
}
if (!in_array($a['graduation'], GRADUATION, true)) $errors['graduation'] = 'Choose your graduation level.';
if (!$between($a['qualification'], 2, 80)) $errors['qualification'] = 'Enter your qualification.';
if (!$between($a['university'], 2, 120)) $errors['university'] = 'Enter your institution.';

$file = $_FILES['resume'] ?? null;
$ext = '';
if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
    $errors['resume'] = 'Upload your CV.';
} elseif (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $file['size'] > MAX_BYTES) {
    $errors['resume'] = 'File is larger than 5 MB.';
} elseif ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name']) || $file['size'] === 0) {
    $errors['resume'] = 'The file could not be uploaded. Please try again.';
} else {
    $ext = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
    $detected = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']) ?: '';
    if (!isset(RESUME_TYPES[$ext]) || !in_array($detected, RESUME_TYPES[$ext], true)) {
        $errors['resume'] = 'Upload a PDF, Word (DOC/DOCX), JPG or PNG file.';
    }
}
if ($errors) fail(422, 'Please check the highlighted fields.', ['fields' => $errors]);
if (is_bot($in)) respond(200, ['ok' => true]);
recaptcha_check($config, $in, 'career_form'); // before the OTP, so a rejected token doesn't use up a code attempt

check_otp($config, 'careers', $p['phone'], field($in, 'otp', 10));

$safeName = preg_replace('/[^\p{L}\p{N}]+/u', '-', $p['name']);
$storedName = "CV-{$safeName}-" . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . ".{$ext}";
$uploadDir = dirname(__DIR__) . '/file_uploads';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
    error_log('Careers upload directory creation failed: ' . $uploadDir);
    fail(500, 'Your CV could not be saved. Please try again or email HR.');
}
$storedPath = $uploadDir . '/' . $storedName;
if (!move_uploaded_file($file['tmp_name'], $storedPath)) {
    error_log('Careers CV move failed: ' . $file['tmp_name'] . ' -> ' . $storedPath);
    fail(500, 'Your CV could not be saved. Please try again or email HR.');
}
$uploadBase = rtrim((string) ($config['uploads_url'] ?? 'https://compubrain.com'), '/');
$uploadPath = $uploadBase . '/file_uploads/' . rawurlencode($storedName);
$attachment = ['path' => $storedPath, 'name' => "CV-{$safeName}.{$ext}", 'type' => SEND_TYPES[$ext]];
$exp = $a['experience'] === 'experienced';
$body = implode("\n", array_filter([
    'New job application from the CompuBrain website (mobile number verified by WhatsApp OTP).',
    '',
    'Name:          ' . $p['name'],
    'Email:         ' . $p['email'],
    'Phone:         ' . $p['countryCode'] . ' ' . $p['mobile'] . ' (verified)',
    'Department:    ' . $dept,
    '',
    'Experience:    ' . ($exp ? 'Experienced' : 'Fresher'),
    $exp ? 'Years (YY.MM): ' . $a['expr'] : null,
    $exp ? 'Designation:   ' . $a['curdesg'] : null,
    $exp ? 'Company:       ' . $a['curcompany'] : null,
    $exp ? 'Current CTC:   ' . $a['curctc'] : null,
    '',
    'Graduation:    ' . $a['graduation'],
    'Qualification: ' . $a['qualification'],
    'Institution:   ' . $a['university'],
    '',
    'CV attached:   ' . $attachment['name'] . ' (original file: ' . header_safe((string) $file['name']) . ')',
    '',
    '—',
    'Sent ' . date('j M Y, H:i T') . ' from IP ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
], fn ($l) => $l !== null));

if (!deliver($config, $config['careers_mail_to'], "Job application: {$p['name']} — {$dept}", $body, $p['name'], $p['email'], $attachment)) {
    @unlink($storedPath);
    error_log('Careers delivery failed for verified application from ' . $p['phone']);
    fail(502, 'Your number is verified, but the application could not be delivered. Please email or WhatsApp HR.');
}

// Save to Database (supports both original Career and Career_new tables)
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$refPage = !empty($_SERVER['HTTP_REFERER']) ? $_SERVER['HTTP_REFERER'] : 'https://compubrain.com/careers/';
if (!str_starts_with($refPage, 'http://') && !str_starts_with($refPage, 'https://')) {
    $refPage = 'https://compubrain.com' . (str_starts_with($refPage, '/') ? $refPage : '/' . $refPage);
}

record_submission_to_db(
    $config,
    'Career_new',
    [
        'Name' => $p['name'],
        'Email' => $p['email'],
        'Country_code' => $p['countryCode'],
        'Contact_no' => $p['mobile'],
        'Department' => $dept,
        'Message' => "Experience: {$a['experience']} | Dept: {$dept} | Qualification: {$a['qualification']} | University: {$a['university']}",
        'uploads' => $uploadPath,
        'page' => $refPage,
        'ip' => $ip,
        'datetime' => date('Y-m-d H:i:s'),
    ],
    [
        'name' => $p['name'],
        'email' => $p['email'],
        'phone' => $p['phone'],
        'page' => $refPage,
        'ip' => $ip,
    ]
);

respond(200, ['ok' => true]);
