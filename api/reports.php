
<?php
require_once __DIR__ . '/_auth.php';

$user = require_role('manager');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_out(['error' => 'Method not allowed'], 405);
}

try {
    // Get total equipment
    $equipmentCount = db()->query(
        "SELECT COUNT(*) AS total FROM equipment"
    )->fetch()['total'];

    // Get booking counts
    $bookingCounts = db()->query(
        "SELECT
            COUNT(*) AS total,
            SUM(status = 'pending') AS pending,
            SUM(status = 'approved') AS approved,
            SUM(status = 'completed') AS completed
         FROM bookings"
    )->fetch();

    // Get total paid and unpaid amounts
    $paymentTotals = db()->query(
        "SELECT
            COALESCE(SUM(CASE WHEN payment_status = 'paid'
                THEN amount ELSE 0 END), 0) AS total_paid,
            COALESCE(SUM(CASE WHEN payment_status = 'unpaid'
                THEN amount ELSE 0 END), 0) AS total_unpaid
         FROM payments"
    )->fetch();

    // Get unpaid rentals with member and equipment details
    $stmt = db()->query(
        "SELECT
            payments.id AS payment_id,
            bookings.id AS booking_id,
            users.full_name AS member_name,
            equipment.equipment_name,
            bookings.start_date,
            bookings.end_date,
            payments.amount,
            payments.payment_status
         FROM payments
         INNER JOIN bookings ON payments.booking_id = bookings.id
         INNER JOIN users ON bookings.member_id = users.id
         INNER JOIN equipment ON bookings.equipment_id = equipment.id
         WHERE payments.payment_status = 'unpaid'
         ORDER BY bookings.start_date ASC"
    );

    $unpaidRentals = $stmt->fetchAll();


// Get equipment usage report
$usageStmt = db()->query(
    "SELECT
        equipment.id AS equipment_id,
        equipment.equipment_name,
        COUNT(bookings.id) AS total_bookings,
        SUM(bookings.status = 'approved') AS approved_bookings,
        SUM(bookings.status = 'completed') AS completed_bookings,
        COALESCE(
            SUM(
                CASE
                    WHEN bookings.status IN ('approved', 'completed')
                    THEN DATEDIFF(bookings.end_date, bookings.start_date) + 1
                    ELSE 0
                END
            ), 0
        ) AS total_rental_days
     FROM equipment
     LEFT JOIN bookings ON equipment.id = bookings.equipment_id
     GROUP BY equipment.id, equipment.equipment_name
     ORDER BY total_bookings DESC"
);

$equipmentUsage = $usageStmt->fetchAll();


    json_out([
        'summary' => [
            'total_equipment' => (int) $equipmentCount,
            'total_bookings' => (int) $bookingCounts['total'],
            'pending_bookings' => (int) $bookingCounts['pending'],
            'approved_bookings' => (int) $bookingCounts['approved'],
            'completed_bookings' => (int) $bookingCounts['completed'],
            'total_paid' => (float) $paymentTotals['total_paid'],
            'total_unpaid' => (float) $paymentTotals['total_unpaid']
        ],
        'unpaid_rentals' => $unpaidRentals,
        'equipment_usage' => $equipmentUsage
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    json_out(['error' => 'Unable to load reports'], 500);
}
