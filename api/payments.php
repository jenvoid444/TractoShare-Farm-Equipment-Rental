
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ==========================================
    // GET - VIEW PAYMENTS
    // ==========================================

    case 'GET':

        $user = require_login();

        if ($user['role'] === 'manager') {

            // Manager can view all payments
            $sql = "SELECT
                        p.*,
                        b.member_id,
                        b.equipment_id,
                        b.start_date,
                        b.end_date,
                        u.full_name AS member_name,
                        e.equipment_name
                    FROM payments p
                    JOIN bookings b ON p.booking_id = b.id
                    JOIN users u ON b.member_id = u.id
                    JOIN equipment e ON b.equipment_id = e.id
                    ORDER BY p.id DESC";

            $stmt = db()->query($sql);

        } else {

            // Member can only view their own payments
            $sql = "SELECT
                        p.*,
                        b.member_id,
                        b.equipment_id,
                        b.start_date,
                        b.end_date,
                        u.full_name AS member_name,
                        e.equipment_name
                    FROM payments p
                    JOIN bookings b ON p.booking_id = b.id
                    JOIN users u ON b.member_id = u.id
                    JOIN equipment e ON b.equipment_id = e.id
                    WHERE b.member_id = ?
                    ORDER BY p.id DESC";

            $stmt = db()->prepare($sql);
            $stmt->execute([$user['id']]);
        }

        json_out([
            'payments' => $stmt->fetchAll()
        ]);

        break;


    // ==========================================
    // POST - CREATE PAYMENT RECORD
    // ==========================================

    case 'POST':

        require_role('manager');

        $data = json_in();

        $booking_id = intval($data['booking_id'] ?? 0);
        $amount = $data['amount'] ?? null;
        $payment_status = $data['payment_status'] ?? 'unpaid';
        $payment_date = $data['payment_date'] ?? null;

        // Validate booking ID and amount
        if (
            $booking_id <= 0 ||
            !is_numeric($amount) ||
            !is_finite((float) $amount) ||
            (float) $amount <= 0
        ) {
            json_out([
                'error' => 'Valid booking ID and payment amount are required'
            ], 400);
        }

        // Validate payment status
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

        // Automatically set payment date if marked as paid
        if ($payment_status === 'paid' && !$payment_date) {
            $payment_date = date('Y-m-d');
        }

        // Unpaid payments should not have a payment date
        if ($payment_status === 'unpaid') {
            $payment_date = null;
        }

        // Validate payment date
        if ($payment_date !== null) {

            $date = DateTime::createFromFormat(
                '!Y-m-d',
                $payment_date
            );

            if (
                !$date ||
                $date->format('Y-m-d') !== $payment_date
            ) {
                json_out([
                    'error' => 'Invalid payment date'
                ], 400);
            }
        }

        // Insert payment record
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
            'payment_id' => db()->lastInsertId(),
            'payment_status' => $payment_status,
            'payment_date' => $payment_date
        ], 201);

        break;


    // ==========================================
    // PUT - UPDATE PAYMENT
    // ==========================================

    case 'PUT':

        require_role('manager');

        $data = json_in();

        $id = intval($data['id'] ?? 0);
        $amount = $data['amount'] ?? null;
        $payment_status = $data['payment_status'] ?? '';

        // Validate payment ID and amount
        if (
            $id <= 0 ||
            !is_numeric($amount) ||
            !is_finite((float) $amount) ||
            (float) $amount <= 0
        ) {
            json_out([
                'error' => 'Valid payment ID and amount are required'
            ], 400);
        }

        // Validate payment status
        if (!in_array($payment_status, ['paid', 'unpaid'], true)) {
            json_out([
                'error' => 'Invalid payment status'
            ], 400);
        }

        $payment_date = $data['payment_date'] ?? null;

        // Automatically set today's date when marked as paid
        if ($payment_status === 'paid' && !$payment_date) {
            $payment_date = date('Y-m-d');
        }

        // Clear payment date when marked as unpaid
        if ($payment_status === 'unpaid') {
            $payment_date = null;
        }

        // Validate payment date
        if ($payment_date !== null) {

            $date = DateTime::createFromFormat(
                '!Y-m-d',
                $payment_date
            );

            if (
                !$date ||
                $date->format('Y-m-d') !== $payment_date
            ) {
                json_out([
                    'error' => 'Invalid payment date'
                ], 400);
            }
        }

        // Check if payment exists
        $check = db()->prepare(
            "SELECT id FROM payments WHERE id = ?"
        );

        $check->execute([$id]);

        if (!$check->fetch()) {
            json_out([
                'error' => 'Payment not found'
            ], 404);
        }

        // Update payment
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

        json_out([
            'message' => 'Payment updated successfully',
            'payment_id' => $id,
            'payment_status' => $payment_status,
            'payment_date' => $payment_date
        ]);

        break;


    // ==========================================
    // UNSUPPORTED METHOD
    // ==========================================

    default:

        json_out([
            'error' => 'Method not allowed'
        ], 405);

        break;
}
