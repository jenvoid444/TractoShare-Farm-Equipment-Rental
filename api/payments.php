
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // VIEW PAYMENTS
    case 'GET':

        $user = require_login();

        if ($user['role'] === 'manager') {

            $sql = "SELECT p.*, b.member_id, b.equipment_id
                    FROM payments p
                    JOIN bookings b ON p.booking_id = b.id
                    ORDER BY p.id DESC";

            $stmt = db()->query($sql);

        } else {

            $sql = "SELECT p.*, b.member_id, b.equipment_id
                    FROM payments p
                    JOIN bookings b ON p.booking_id = b.id
                    WHERE b.member_id = ?
                    ORDER BY p.id DESC";

            $stmt = db()->prepare($sql);
            $stmt->execute([$user['id']]);
        }

        json_out([
            'payments' => $stmt->fetchAll()
        ]);

        break;


    // RECORD PAYMENT
    case 'POST':

        require_role('manager');

        $data = json_in();

        $booking_id = intval($data['booking_id'] ?? 0);
        $amount = $data['amount'] ?? null;
        $payment_status = $data['payment_status'] ?? 'unpaid';
        $payment_date = $data['payment_date'] ?? null;

        if (
            $booking_id <= 0 ||
            !is_numeric($amount) ||
            $amount <= 0
        ) {
            json_out([
                'error' => 'Valid booking ID and payment amount are required'
            ], 400);
        }

        if (!in_array($payment_status, ['paid', 'unpaid'], true)) {
            json_out([
                'error' => 'Invalid payment status'
            ], 400);
        }

        // Check if booking exists
        $check = db()->prepare(
            "SELECT id FROM bookings WHERE id = ?"
        );

        $check->execute([$booking_id]);

        if (!$check->fetch()) {
            json_out([
                'error' => 'Booking not found'
            ], 404);
        }

        // Check if payment already exists
        $check = db()->prepare(
            "SELECT id FROM payments WHERE booking_id = ?"
        );

        $check->execute([$booking_id]);

        if ($check->fetch()) {
            json_out([
                'error' => 'A payment record already exists for this booking'
            ], 409);
        }

        // Validate payment date
        if ($payment_date !== null) {
            $date = DateTime::createFromFormat('!Y-m-d', $payment_date);

            if (!$date || $date->format('Y-m-d') !== $payment_date) {
                json_out([
                    'error' => 'Invalid payment date'
                ], 400);
            }
        }

        $sql = "INSERT INTO payments
                (booking_id, amount, payment_date, payment_status)
                VALUES (?, ?, ?, ?)";

        $stmt = db()->prepare($sql);

        $stmt->execute([
            $booking_id,
            $amount,
            $payment_date,
            $payment_status
        ]);

        json_out([
            'message' => 'Payment recorded successfully',
            'payment_id' => db()->lastInsertId()
        ], 201);

        break;


    // UPDATE PAYMENT
    case 'PUT':

        require_role('manager');

        $data = json_in();

        $id = intval($data['id'] ?? 0);
        $amount = $data['amount'] ?? null;
        $payment_status = $data['payment_status'] ?? '';

        if (
            $id <= 0 ||
            !is_numeric($amount) ||
            $amount <= 0
        ) {
            json_out([
                'error' => 'Valid payment ID and amount are required'
            ], 400);
        }

        if (!in_array($payment_status, ['paid', 'unpaid'], true)) {
            json_out([
                'error' => 'Invalid payment status'
            ], 400);
        }

        $payment_date = $data['payment_date'] ?? null;

        if ($payment_date !== null) {
            $date = DateTime::createFromFormat('!Y-m-d', $payment_date);

            if (!$date || $date->format('Y-m-d') !== $payment_date) {
                json_out([
                    'error' => 'Invalid payment date'
                ], 400);
            }
        }

        $stmt = db()->prepare(
            "UPDATE payments
             SET amount = ?,
                 payment_status = ?,
                 payment_date = ?
             WHERE id = ?"
        );

        $stmt->execute([
            $amount,
            $payment_status,
            $payment_date,
            $id
        ]);

        if ($stmt->rowCount() === 0) {
            $check = db()->prepare(
                "SELECT id FROM payments WHERE id = ?"
            );

            $check->execute([$id]);

            if (!$check->fetch()) {
                json_out([
                    'error' => 'Payment not found'
                ], 404);
            }
        }

        json_out([
            'message' => 'Payment updated successfully'
        ]);

        break;


    default:

        json_out([
            'error' => 'Method not allowed'
        ], 405);
}
