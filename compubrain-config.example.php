<?php
/**
 * Server-side settings for /api/contact.php. Copy to `compubrain-config.php` and upload it ONE LEVEL
 * ABOVE the web root (next to public_html, never inside it), so it can never be downloaded.
 * Only the API key is required; every other value shown is the default.
 */
return [
    'interakt_api_key' => 'X25oZFVIUTQzWDdUeW9XdDhEM25FanpmUnU4OFdfNlhmel9iMXhqMFd6RTo=',   // Interakt → Settings → Developer Settings
    'otp_template'     => 'otp_verification',
    'otp_language'     => 'en',                       // the template's language code in Interakt
    'otp_button'       => true,                       // false if the template has no copy-code button
    'mail_to'          => 'info@compubrain.com',       // where verified enquiries are emailed
    'careers_mail_to'  => 'info@compubrain.com',       // where job applications (with CV) are emailed
    'mail_from'        => 'CompuBrain Website <no-reply@compubrain.com>',
    'db_server'        => '65.0.39.16',
    'db_username'      => 'combri_compubrai',
    'db_password'      => '*S]*XPanzBs8',
    'db_database'      => 'combri_dbformcompubrain',
];
