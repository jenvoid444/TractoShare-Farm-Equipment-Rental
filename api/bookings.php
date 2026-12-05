
<?php

require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ==========================================
    // GET - VIEW BOOKINGS
    // ==========================================

    case 'GET':

        $user = require_login();

        if ($user['role'] === 'manager') {

            // Manager can view all bookings
            $stmt = db()->query(
                "SELECT
                    bookings.*,
                    users.full_name AS member_name,
                    equipment.equipment_name,
                    equipment.rental_rate
                 FROM bookings
                 JOIN users ON bookings.member_id = users.id
                 JOIN equipment ON bookings.equipment_id = equipment.id
                 ORDER BY bookings.id DESC"
            );

        } else {

            // Member can only view their own bookings
            $stmt = db()->prepare(
                "SELECT
                    bookings.*,
                    users.full_name AS member_name,
                    equipment.equipment_name,
                    equipment.rental_rate
                 FROM bookings
                 JOIN users ON bookings.member_id = users.id
                 JOIN equipment ON bookings.equipment_id = equipment.id
                 WHERE bookings.member_id = ?
                 ORDER BY bookings.id DESC"
            );

            $stmt->execute([$user['id']]);
        }

        json_out([
            'bookings' => $stmt->fetchAll()
        ]);

        break;


    // ==========================================
    // POST - MEMBER REQUESTS A BOOKING
    // ==========================================

    case 'POST':

        $user = require_role('member');

        $data = json_in();

        $equipment_id = intval($data['equipment_id'] ?? 0);
        $start_date = $data['start_date'] ?? '';
        $end_date = $data['end_date'] ?? '';

        // Check required fields
        if (
            $equipment_id <= 0 ||
            $start_date === '' ||
            $end_date === ''
        ) {
            json_out([
                'error' => 'Equipment ID and booking dates are required'
            ], 400);
        }

        // Check date format
        $start = DateTime::createFromFormat('!Y-m-d', $start_date);
        $end = DateTime::createFromFormat('!Y-m-d', $end_date);

        if (
            !$start ||
            $start->format('Y-m-d') !== $start_date ||
            !$end ||
            $end->format('Y-m-d') !== $end_date ||
            !valid_booking_dates($start_date, $end_date)
        ) {
            json_out([
                'error' => 'Invalid booking dates'
            ], 400);
        }

        // Check if equipment exists
        $stmt = db()->prepare(
            "SELECT id, availability
             FROM equipment
             WHERE id = ?"
        );

        $stmt->execute([$equipment_id]);

        $equipment = $stmt->fetch();

        if (!$equipment) {
            json_out([
                'error' => 'Equipment not found'
            ], 404);
        }

        // Check equipment availability
        if ($equipment['availability'] !== 'available') {
            json_out([
                'error' => 'Equipment is not available'
            ], 409);
        }

        // Check for overlapping approved bookings
        if (
            has_booking_conflict(
                $equipment_id,
                $start_date,
                $end_date
            )
        ) {
            json_out([
                'error' => 'Equipment is already booked for these dates'
            ], 409);
        }

        // Save booking as pending
        $stmt = db()->prepare(
            "INSERT INTO bookings
            (member_id, equipment_id, start_date, end_date, status)
            VALUES (?, ?, ?, ?, 'pending')"
        );

        $stmt->execute([
            $user['id'],
            $equipment_id,
            $start_date,
            $end_date
        ]);

        json_out([
            'message' => 'Booking request submitted successfully',
            'booking_id' => db()->lastInsertId(),
            'status' => 'pending'
        ], 201);

        break;


    // ==========================================
    // PUT - APPROVE, REJECT, RELEASE, OR RETURN
    // ==========================================

    case 'PUT':

        require_role('manager');

        $data = json_in();

        $id = intval($data['id'] ?? 0);

        if ($id <= 0) {
            json_out([
                'error' => 'A valid booking ID is required'
            ], 400);
        }

        // Find the booking
        $stmt = db()->prepare(
            "SELECT *
             FROM bookings
             WHERE id = ?"
        );

        $stmt->execute([$id]);

        $booking = $stmt->fetch();

        if (!$booking) {
            json_out([
                'error' => 'Booking not found'
            ], 404);
        }

        // Get the new status
        $status = $data['status'] ?? $booking['status'];

        $allowed_statuses = [
            'pending',
            'approved',
            'rejected',
            'cancelled',
            'completed'
        ];

        if (!in_array($status, $allowed_statuses, true)) {
            json_out([
                'error' => 'Invalid booking status'
            ], 400);
        }

        // ==========================================
        // CHECK BEFORE APPROVING
        // ==========================================

        if ($status === 'approved') {

            // Check equipment availability
            $stmt = db()->prepare(
                "SELECT availability
                 FROM equipment
                 WHERE id = ?"
            );

            $stmt->execute([
                $booking['equipment_id']
            ]);

            $equipment = $stmt->fetch();

            if (
                !$equipment ||
                $equipment['availability'] !== 'available'
            ) {
                json_out([
                    'error' => 'Cannot approve. Equipment is currently unavailable'
                ], 409);
            }

            // Check for overlapping approved bookings
            $stmt = db()->prepare(
                "SELECT id
                 FROM bookings
                 WHERE equipment_id = ?
                 AND status = 'approved'
                 AND start_date <= ?
                 AND end_date >= ?
                 AND id <> ?
                 LIMIT 1"
            );

            $stmt->execute([
                $booking['equipment_id'],
                $booking['end_date'],
                $booking['start_date'],
                $id
            ]);

            if ($stmt->fetch()) {
                json_out([
                    'error' => 'Cannot approve. Equipment is already booked for these dates'
                ], 409);
            }
        }

        // ==========================================
        // RELEASE AND RETURN DETAILS
        // ==========================================

        $release_date = $data['release_date']
            ?? $booking['release_date'];

        $return_date = $data['return_date']
            ?? $booking['return_date'];

        $fuel_notes = $data['fuel_notes']
            ?? $booking['fuel_notes'];

        $condition_notes = $data['condition_notes']
            ?? $booking['condition_notes'];

        // Update booking
        $stmt = db()->prepare(
            "UPDATE bookings
             SET status = ?,
                 release_date = ?,
                 return_date = ?,
                 fuel_notes = ?,
                 condition_notes = ?
             WHERE id = ?"
        );

        $stmt->execute([
            $status,
            $release_date,
            $return_date,
            $fuel_notes,
            $condition_notes,
            $id
        ]);

        json_out([
            'message' => 'Booking updated successfully',
            'booking_id' => $id,
            'status' => $status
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
