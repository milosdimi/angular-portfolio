<?php

// ===============================
// CONFIG
// ===============================

// ✅ Set your recipient email here
$recipient = 'dm@dimit.cc';

// ✅ Should match your domain for better deliverability
$fromEmail = 'noreply@dimit.cc';

// ✅ Allowed frontend origins (CORS)
$allowedOrigins = [
  'https://dimit.cc',
  'https://www.dimit.cc',
  // Uncomment for local dev:
  // 'http://localhost:4200',
];

$subjectPrefix = 'Portfolio Contact';


// ===============================
// CORS (only allow listed origins)
// ===============================
function setCorsHeaders(array $allowedOrigins): void {
  if (!isset($_SERVER['HTTP_ORIGIN'])) return;

  $origin = $_SERVER['HTTP_ORIGIN'];
  if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Vary: Origin");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");
  }
}

setCorsHeaders($allowedOrigins);

// Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

// Only POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

header('Content-Type: application/json; charset=utf-8');


// ===============================
// Read + validate JSON input
// ===============================
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
  exit;
}


// ===============================
// Spam protection (no captcha, no cookies)
// ===============================

/** Bot detected: answer "ok" so the bot does not learn anything - but send nothing. */
function fakeSuccess(): void {
  echo json_encode(['ok' => true]);
  exit;
}

// 1) Honeypot: the "website" field is invisible in the form, people leave it empty
if (trim((string)($data['website'] ?? '')) !== '') {
  fakeSuccess();
}

// 2) Time check: ms between first click into the form and sending.
//    People need several seconds, bots send instantly (or never run the JavaScript).
$elapsed = (int)($data['elapsed'] ?? 0);
if ($elapsed < 3000) {
  fakeSuccess();
}

// 3) Rate limit: max. 5 messages per IP and hour.
//    Only a hash of the IP is stored (no plain IP), in the server's temp folder (not public).
$rateLimitMax = 5;
$rateLimitWindow = 3600;
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = rtrim(sys_get_temp_dir(), '/\\') . '/dimit_contact_' . hash('sha256', 'dimit.cc|' . $ip);

$now = time();
$timestamps = [];
if (is_file($rateFile)) {
  $stored = json_decode((string)file_get_contents($rateFile), true);
  if (is_array($stored)) {
    // keep only sends from the last hour
    $timestamps = array_values(array_filter($stored, fn($t) => is_int($t) && $t > $now - $rateLimitWindow));
  }
}

if (count($timestamps) >= $rateLimitMax) {
  http_response_code(429);
  echo json_encode(['ok' => false, 'error' => 'Too many requests']);
  exit;
}

// Name goes into the Reply-To header -> remove line breaks (and other control chars),
// otherwise an attacker could inject extra headers like "Bcc:" (header injection / spam relay)
$name = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string)($data['name'] ?? '')));
$email = trim($data['email'] ?? '');
$message = trim($data['message'] ?? '');

// Required fields
if ($name === '' || $email === '' || $message === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Missing fields']);
  exit;
}

// Length limits
if (mb_strlen($name) > 80 || mb_strlen($email) > 120 || mb_strlen($message) > 4000) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Input too long']);
  exit;
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid email']);
  exit;
}

// 4) Link spam: real contact requests rarely contain more than 3 links
if (preg_match_all('~https?://|www\.~i', $message) > 3) {
  fakeSuccess();
}


// ===============================
// Sanitize + build email
// ===============================
$safeName = htmlspecialchars($name, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeMsg = nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_HTML5, 'UTF-8'));

$subject = $subjectPrefix . " <$safeEmail>";

$body = "
  <h2>New portfolio contact</h2>
  <p><strong>Name:</strong> {$safeName}</p>
  <p><strong>Email:</strong> {$safeEmail}</p>
  <p><strong>Message:</strong><br>{$safeMsg}</p>
";

// Headers
$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-type: text/html; charset=utf-8';
$headers[] = "From: {$subjectPrefix} <{$fromEmail}>";
// ✅ Reply-To is important so you can answer directly to the sender
$headers[] = "Reply-To: {$safeName} <{$email}>";


// ===============================
// Send
// ===============================
$sent = mail($recipient, $subject, $body, implode("\r\n", $headers));

if ($sent) {
  // count this send for the rate limit (see 3)
  $timestamps[] = $now;
  @file_put_contents($rateFile, json_encode($timestamps), LOCK_EX);

  echo json_encode(['ok' => true]);
} else {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Mail failed']);
}
