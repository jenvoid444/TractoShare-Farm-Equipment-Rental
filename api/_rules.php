<?php

require_once __DIR__ . '/_db.php';

function has_booking_conflict(
    int $equipment_id,
    string $start_date,
    string $end_date
): bool {

    $sql = "SELECT id FROM bookings
            WHERE equipment_id = ?
            AND status = 'approved'
            AND start_date <= ?
            AND end_date >= ?
            LIMIT 1";

    $stmt = db()->prepare($sql);

    $stmt->execute([
        $equipment_id,
        $end_date,
        $start_date
    ]);

    return $stmt->fetch() !== false;
}

function valid_booking_dates(
    string $start_date,
    string $end_date
): bool {

    return $start_date <= $end_date;
}