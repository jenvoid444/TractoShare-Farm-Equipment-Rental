
<?php

require_once __DIR__ . '/_auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out([
        'error' => 'Method not allowed'
    ], 405);
}

$data = json_in();

$fullName = trim($data['full_name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($fullName === '' || $email === '' || $password === '') {
    json_out([
        'error' => 'Please complete all required fields.'
    ], 400);
}

if (strlen($fullName) > 100) {
    json_out([
        'error' => 'Full name must not exceed 100 characters.'
    ], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_out([
        'error' => 'Please enter a valid email address.'
    ], 400);
}

if (strlen($password) < 8) {
    json_out([
        'error' => 'Password must be at least 8 characters.'
    ], 400);
}

try {
    // Check if the email is already registered
    $check = db()->prepare(
        "SELECT id FROM users WHERE email = ? LIMIT 1"
    );

    $check->execute([$email]);

    if ($check->fetch()) {
        json_out([
            'error' => 'This email address is already registered.'
        ], 409);
    }

    // Securely hash the password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    // New public registrations are always members
    $insert = db()->prepare(
        "INSERT INTO users (full_name, email, password, role)
         VALUES (?, ?, ?, 'member')"
    );

    $insert->execute([
        $fullName,
        $email,
        $hashedPassword
    ]);

    $newUser = [
        'id' => (int) db()->lastInsertId(),
        'full_name' => $fullName,
        'email' => $email,
        'role' => 'member'
    ];

    // Automatically log in the newly registered member
    session_regenerate_id(true);
    $_SESSION['user'] = $newUser;

    json_out([
        'message' => 'Account created successfully!',
        'user' => $newUser
    ], 201);

} catch (PDOException $e) {
    error_log($e->getMessage());

    // Handle a duplicate email caused by a simultaneous registration
    if ($e->getCode() === '23000') {
        json_out([
            'error' => 'This email address is already registered.'
        ], 409);
    }

    json_out([
        'error' => 'Unable to create your account. Please try again.'
    ], 500);
}
