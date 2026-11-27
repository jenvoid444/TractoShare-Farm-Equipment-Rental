
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // CHECK LOGGED-IN USER
    case 'GET':

        $user = require_login();

        json_out([
            'message' => 'User is logged in',
            'user' => $user
        ]);

        break;


    // LOGIN
    case 'POST':

        $data = json_in();

        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        if ($email === '' || $password === '') {
            json_out([
                'error' => 'Email and password are required'
            ], 400);
        }

        $sql = "SELECT id, full_name, email, password, role
                FROM users
                WHERE email = ?
                LIMIT 1";

        $stmt = db()->prepare($sql);
        $stmt->execute([$email]);

        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            json_out([
                'error' => 'Invalid email or password'
            ], 401);
        }

        unset($user['password']);

        session_regenerate_id(true);

        $_SESSION['user'] = $user;

        json_out([
            'message' => 'Login successful',
            'user' => $user
        ]);

        break;


    // LOGOUT
    case 'DELETE':

        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();

            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }

        session_destroy();

        json_out([
            'message' => 'Logout successful'
        ]);

        break;


    default:

        json_out([
            'error' => 'Method not allowed'
        ], 405);
}
