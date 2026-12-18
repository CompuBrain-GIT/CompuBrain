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
    'verification_template' => 'compubrain_new_web2', // {{1}} status, {{2}} name, {{3}} phone, {{4}} email, {{5}} page, {{6}} message
    'mail_to'          => 'info@compubrain.com',       // where verified enquiries are emailed
    'careers_mail_to'  => 'info@compubrain.com',       // where job applications (with CV) are emailed
    'mail_from'        => 'CompuBrain Website <no-reply@compubrain.com>',
    'db_server'        => '65.0.39.16',
    'db_username'      => 'combri_compubrai',
    'db_password'      => '*S]*XPanzBs8',
    'db_database'      => 'combri_dbformcompubrain',
    'uploads_url'      => 'https://compubrain.com',     // public base URL for saved CV files
    // AI assistant sign-in (api/chat.php). Long random strings, e.g. `openssl rand -hex 32`.
    'chat_token_secret' => '',  // optional; if set, use the same value as CHAT_TOKEN_SECRET on the chat server
    'chat_admin_token'  => '',  // opens the transcript viewer at /chat-admin.html; '' = viewer off
    // Google reCAPTCHA v3 secret key (contact + careers forms). Never put it in frontend code.
    'recaptcha_secret'    => '',
    'recaptcha_min_score' => 0.5,  // 0.0 (bot) … 1.0 (human)
];
