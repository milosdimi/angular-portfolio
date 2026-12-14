<?php

// Do not tell attackers which PHP version runs
header_remove('X-Powered-By');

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
// Helpers
// ===============================

/** Send a JSON answer with status code and stop. */
function respond(int $status, array $payload): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($payload);
  exit;
}

/** Bot detected: answer "ok" so the bot does not learn anything - but send nothing. */
function fakeSuccess(): void {
  respond(200, ['ok' => true]);
}

/** Read a text field from the JSON. Arrays/numbers/... become '' (no crash on trim()). */
function textField(array $data, string $key): string {
  $value = $data[$key] ?? '';
  return is_string($value) ? trim($value) : '';
}


// ===============================
// CORS (only allow listed origins)
// ===============================
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$originAllowed = in_array($origin, $allowedOrigins, true);

if ($originAllowed) {
  header("Access-Control-Allow-Origin: $origin");
  header("Vary: Origin");
  header("Access-Control-Allow-Methods: POST, OPTIONS");
  header("Access-Control-Allow-Headers: Content-Type");
}

// Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

// Only POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  respond(405, ['ok' => false, 'error' => 'Method not allowed']);
}

// Only requests from our own website. The browser always sends "Origin" with a POST,
// so other websites cannot use the browsers of their visitors to send mails to us.
if (!$originAllowed) {
  respond(403, ['ok' => false, 'error' => 'Forbidden']);
}

// Only JSON. "text/plain" would be a "simple request" without CORS preflight.
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
  respond(415, ['ok' => false, 'error' => 'Unsupported Media Type']);
}


// ===============================
// Read + validate JSON input
// ===============================
$data = json_decode((string)file_get_contents('php://input'), true);

if (!is_array($data)) {
  respond(400, ['ok' => false, 'error' => 'Invalid JSON']);
}


// ===============================
// Spam protection (no captcha, no cookies)
// ===============================

// 1) Honeypot: the "website" field is invisible in the form, people leave it empty
$honeypot = $data['website'] ?? '';
if (!is_string($honeypot) || trim($honeypot) !== '') {
  fakeSuccess();
}

// 2) Time check: ms between first click into the form and sending.
//    People need several seconds, simple bots send instantly (or never run the JavaScript).
$elapsed = is_numeric($data['elapsed'] ?? null) ? (int)$data['elapsed'] : 0;
if ($elapsed < 3000) {
  fakeSuccess();
}

// Name goes into the mail body only. Control chars (line breaks, ...) are removed anyway.
$name = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', textField($data, 'name')) ?? '');
$email = textField($data, 'email');
$message = textField($data, 'message');

// Required fields
if ($name === '' || $email === '' || $message === '') {
  respond(400, ['ok' => false, 'error' => 'Missing fields']);
}

// Length limits
if (mb_strlen($name) > 80 || mb_strlen($email) > 120 || mb_strlen($message) > 4000) {
  respond(400, ['ok' => false, 'error' => 'Input too long']);
}

// Validate email (after this it can not contain line breaks, spaces, <, > or commas)
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  respond(400, ['ok' => false, 'error' => 'Invalid email']);
}

// 3) Link spam: real contact requests rarely contain more than 3 links
if (preg_match_all('~https?://|www\.~i', $message) > 3) {
  fakeSuccess();
}


// ===============================
// 4) Rate limit: max. 5 mails per IP and hour
// ===============================
// Only a hash of the IP is stored (no plain IP), outside of public_html.
// The file stays locked from "read" until "write", so many parallel requests
// can not all slip through at the same time.
$rateLimitMax = 5;
$rateLimitWindow = 3600;

$homeTmp = dirname(__DIR__, 2) . '/tmp'; // /home/<user>/tmp (public_html/api -> 2 levels up)
$rateDir = (is_dir($homeTmp) && is_writable($homeTmp)) ? $homeTmp : sys_get_temp_dir();
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = rtrim($rateDir, '/\\') . '/dimit_contact_' . hash('sha256', 'dimit.cc|' . $ip);

$now = time();
$timestamps = [];
$rateHandle = @fopen($rateFile, 'c+');

if ($rateHandle) {
  flock($rateHandle, LOCK_EX); // waits until other requests of this IP are done
  $stored = json_decode((string)stream_get_contents($rateHandle), true);
  if (is_array($stored)) {
    // keep only sends from the last hour
    $timestamps = array_values(array_filter($stored, fn($t) => is_int($t) && $t > $now - $rateLimitWindow));
  }

  if (count($timestamps) >= $rateLimitMax) {
    flock($rateHandle, LOCK_UN);
    fclose($rateHandle);
    respond(429, ['ok' => false, 'error' => 'Too many requests']);
  }
}


// ===============================
// Build email
// ===============================
$safeName = htmlspecialchars($name, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeMsg = nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_HTML5, 'UTF-8'));

// Header values: $email is validated above (no line breaks possible)
$subject = $subjectPrefix . ' <' . $email . '>';

$body = "
  <h2>New portfolio contact</h2>
  <p><strong>Name:</strong> {$safeName}</p>
  <p><strong>Email:</strong> {$safeEmail}</p>
  <p><strong>Message:</strong><br>{$safeMsg}</p>
";

$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-type: text/html; charset=utf-8';
$headers[] = "From: {$subjectPrefix} <{$fromEmail}>";
// ✅ Reply-To = only the validated address. The name is NOT used here,
// otherwise a name like "x@evil.com," would add a second address when you click "Reply".
$headers[] = 'Reply-To: ' . $email;


// ===============================
// Send
// ===============================
$sent = mail($recipient, $subject, $body, implode("\r\n", $headers));

if ($rateHandle) {
  if ($sent) {
    // count this send for the rate limit
    $timestamps[] = $now;
    ftruncate($rateHandle, 0);
    rewind($rateHandle);
    fwrite($rateHandle, json_encode($timestamps));
    fflush($rateHandle);
  }
  flock($rateHandle, LOCK_UN);
  fclose($rateHandle);
}

if ($sent) {
  respond(200, ['ok' => true]);
}
respond(500, ['ok' => false, 'error' => 'Mail failed']);
