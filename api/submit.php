<?php
declare(strict_types=1);

/**
 * Online Application & Registration Form Processor
 * BCSL504 Web Technology Laboratory - Programming Assignment 2
 *
 * Supports:
 * 1) jQuery AJAX submissions (returns structured JSON)
 * 2) Standard HTTP POST submissions (renders styled HTML confirmation receipt)
 */

date_default_timezone_set('Asia/Kolkata');

/**
 * Escape string safely for HTML output.
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Portable UTF-8 string length helper.
 */
function strLength(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

/**
 * Read and trim a POST field safely.
 */
function postString(string $key): string
{
    if (!isset($_POST[$key]) || !is_string($_POST[$key])) {
        return '';
    }
    return trim($_POST[$key]);
}

/**
 * Detect whether the request expects a JSON response (AJAX).
 */
function isAjaxRequest(): bool
{
    $requestedWith = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    return strtolower($requestedWith) === 'xmlhttprequest'
        || stripos($accept, 'application/json') !== false;
}

/**
 * Send a JSON response and terminate execution.
 */
function sendJson(int $statusCode, array $payload): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$isAjax = isAjaxRequest();

// Handle non-POST visits cleanly
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    if ($isAjax) {
        sendJson(405, [
            'status' => 'error',
            'message' => 'Method not allowed. Submit the form via POST.'
        ]);
    }
    header('Location: ../index.html');
    exit;
}

// Collect inputs
$firstName       = postString('firstName');
$lastName        = postString('lastName');
$dob             = postString('dob');
$nationality     = postString('nationality');
$gender          = postString('gender');
$category        = postString('category');
$email           = postString('email');
$phone           = postString('phone');
$resAddress      = postString('resAddress');
$resCity         = postString('resCity');
$resState        = postString('resState');
$resPincode      = postString('resPincode');
$sameAddress     = isset($_POST['sameAddress']) && $_POST['sameAddress'] === 'yes';
$permAddress     = $sameAddress ? $resAddress : postString('permAddress');
$permCity        = $sameAddress ? $resCity : postString('permCity');
$permState       = $sameAddress ? $resState : postString('permState');
$permPincode     = $sameAddress ? $resPincode : postString('permPincode');
$declaration     = isset($_POST['declaration']) && $_POST['declaration'] === 'accepted';

// Server-side validation
$errors = [];
$namePattern = '/^[A-Za-z][A-Za-z\s\'.-]*$/';

if ($firstName === '' || strLength($firstName) < 2 || !preg_match($namePattern, $firstName)) {
    $errors['firstName'] = 'Enter a valid first name (minimum 2 letters).';
}
if ($lastName === '' || !preg_match($namePattern, $lastName)) {
    $errors['lastName'] = 'Enter a valid last name.';
}

$age = null;
$dobFormatted = '';
if ($dob === '') {
    $errors['dob'] = 'Date of birth is required.';
} elseif (!preg_match('/^\d{2}-\d{2}-\d{4}$/', $dob)) {
    $errors['dob'] = 'Enter date of birth in DD-MM-YYYY format (e.g., 14-08-2005).';
} else {
    $dobObj = DateTimeImmutable::createFromFormat('!d-m-Y', $dob);
    $today = new DateTimeImmutable('today');
    if (!$dobObj || $dobObj->format('d-m-Y') !== $dob || $dobObj > $today) {
        $errors['dob'] = 'Enter a valid past calendar date in DD-MM-YYYY format.';
    } else {
        $age = $dobObj->diff($today)->y;
        if ($age < 15 || $age > 80) {
            $errors['dob'] = 'Applicant age must be between 15 and 80 years.';
        }
        $dobFormatted = $dobObj->format('d-m-Y');
    }
}

if ($nationality === '') {
    $errors['nationality'] = 'Please select your nationality.';
}
if (!in_array($gender, ['Male', 'Female'], true)) {
    $errors['gender'] = 'Please tick Male or Female for gender.';
}
if ($category === '') {
    $errors['category'] = 'Please select your admission category.';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address.';
}
if (!preg_match('/^\d{10}$/', $phone)) {
    $errors['phone'] = 'Enter a valid 10-digit mobile number.';
}
if ($resAddress === '' || strLength($resAddress) < 5) {
    $errors['resAddress'] = 'Enter a complete residential address.';
}
if ($resCity === '' || strLength($resCity) < 2) {
    $errors['resCity'] = 'Enter a valid city name.';
}
if ($resState === '' || strLength($resState) < 2) {
    $errors['resState'] = 'Enter a valid state name.';
}
if (!preg_match('/^\d{6}$/', $resPincode)) {
    $errors['resPincode'] = 'Enter a valid 6-digit PIN code.';
}

if (!$sameAddress) {
    if ($permAddress === '' || strLength($permAddress) < 5) {
        $errors['permAddress'] = 'Enter a complete permanent address.';
    }
    if ($permCity === '' || strLength($permCity) < 2) {
        $errors['permCity'] = 'Enter a valid permanent city.';
    }
    if ($permState === '' || strLength($permState) < 2) {
        $errors['permState'] = 'Enter a valid permanent state.';
    }
    if (!preg_match('/^\d{6}$/', $permPincode)) {
        $errors['permPincode'] = 'Enter a valid 6-digit permanent PIN code.';
    }
}

if (!$declaration) {
    $errors['declaration'] = 'You must accept the declaration to submit.';
}

// Return validation errors
if (!empty($errors)) {
    if ($isAjax) {
        sendJson(422, [
            'status' => 'error',
            'message' => 'Please correct the highlighted fields and try again.',
            'errors' => $errors,
        ]);
    }

    http_response_code(422);
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Validation Error | Online Application</title>
        <link rel="stylesheet" href="../css/style.css">
    </head>
    <body>
        <div class="page-wrapper">
            <section class="card form-card">
                <div class="alert alert-error">
                    <strong>Submission Incomplete:</strong> Please fix the following issues:
                </div>
                <ul>
                    <?php foreach ($errors as $msg): ?>
                        <li><?php echo e($msg); ?></li>
                    <?php endforeach; ?>
                </ul>
                <div class="form-actions">
                    <a href="javascript:history.back()" class="btn btn-secondary">Go Back</a>
                    <a href="../index.html" class="btn btn-primary">New Form</a>
                </div>
            </section>
        </div>
    </body>
    </html>
    <?php
    exit;
}

// Build verified application payload
$applicationId = 'APP-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));
$submittedAt = date('d M Y, h:i A T');
$residentialFull = sprintf('%s, %s, %s - %s', $resAddress, $resCity, $resState, $resPincode);
$permanentFull = sprintf('%s, %s, %s - %s', $permAddress, $permCity, $permState, $permPincode);

$application = [
    'applicationId'   => $applicationId,
    'submittedAt'     => $submittedAt,
    'firstName'       => $firstName,
    'lastName'        => $lastName,
    'dob'             => $dob,
    'dobFormatted'    => $dobFormatted,
    'age'             => $age,
    'gender'          => $gender,
    'nationality'     => $nationality,
    'category'        => $category,
    'email'           => $email,
    'phone'           => $phone,
    'sameAddress'     => $sameAddress,
    'residentialFull' => $residentialFull,
    'permanentFull'   => $permanentFull,
];

if ($isAjax) {
    sendJson(200, [
        'status' => 'success',
        'application' => $application,
    ]);
}

// Non-AJAX fallback: render full formatted & styled HTML confirmation sheet directly from PHP
$initials = strtoupper(substr($firstName, 0, 1) . substr($lastName, 0, 1));
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Submitted | <?php echo e($applicationId); ?></title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/style.css">
</head>
<body>
    <div class="page-wrapper">
        <main class="main-container">
            <section class="card receipt-card">
                <div class="receipt-banner">
                    <div class="receipt-status">
                        <span class="status-icon" aria-hidden="true">&#10003;</span>
                        <div>
                            <span class="status-kicker">Registration Confirmed</span>
                            <h2>Application Submitted Successfully</h2>
                        </div>
                    </div>
                    <div class="receipt-ref-box">
                        <span class="ref-label">Application ID</span>
                        <strong class="ref-code"><?php echo e($applicationId); ?></strong>
                        <span class="ref-time"><?php echo e($submittedAt); ?></span>
                    </div>
                </div>

                <div class="receipt-profile-bar">
                    <div class="receipt-avatar">
                        <span class="avatar-initials"><?php echo e($initials); ?></span>
                    </div>
                    <div class="receipt-profile-meta">
                        <h3><?php echo e($firstName . ' ' . $lastName); ?></h3>
                        <p><?php echo e($email); ?></p>
                        <span class="entry-badge"><?php echo e($nationality . ' • ' . $category); ?></span>
                    </div>
                </div>

                <div class="receipt-sections">
                    <div class="receipt-block">
                        <h4>Personal Information</h4>
                        <dl class="detail-grid">
                            <div class="detail-item"><dt>Date of Birth</dt><dd><?php echo e($dobFormatted); ?></dd></div>
                            <div class="detail-item"><dt>Age</dt><dd><?php echo e((string) $age); ?> years</dd></div>
                            <div class="detail-item"><dt>Gender</dt><dd><?php echo e($gender); ?></dd></div>
                            <div class="detail-item"><dt>Nationality</dt><dd><?php echo e($nationality); ?></dd></div>
                            <div class="detail-item"><dt>Admission Category</dt><dd><?php echo e($category); ?></dd></div>
                        </dl>
                    </div>

                    <div class="receipt-block">
                        <h4>Contact &amp; Address</h4>
                        <dl class="detail-grid">
                            <div class="detail-item"><dt>Email Address</dt><dd><?php echo e($email); ?></dd></div>
                            <div class="detail-item"><dt>Mobile Number</dt><dd><?php echo e($phone); ?></dd></div>
                            <div class="detail-item span-2"><dt>Residential Address</dt><dd><?php echo e($residentialFull); ?></dd></div>
                            <div class="detail-item span-2">
                                <dt>Permanent Address</dt>
                                <dd><?php echo $sameAddress ? 'Same as Residential Address' : e($permanentFull); ?></dd>
                            </div>
                        </dl>
                    </div>
                </div>

                <div class="receipt-footer-note">
                    <span>Verified via PHP server processing • Declaration Accepted</span>
                    <span class="print-only-stamp">Generated by Online Application Portal</span>
                </div>

                <div class="receipt-actions no-print">
                    <button type="button" onclick="window.print()" class="btn btn-primary">Print / Save as PDF</button>
                    <a href="../index.html" class="btn btn-secondary">Submit Another Application</a>
                </div>
            </section>
        </main>
    </div>
</body>
</html>
