
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // VIEW ALL EQUIPMENT
    case 'GET':

        require_login();

        $sql = "SELECT * FROM equipment ORDER BY id ASC";
        $stmt = db()->query($sql);

        json_out([
            'equipment' => $stmt->fetchAll()
        ]);

        break;


    // ADD EQUIPMENT
    case 'POST':

        require_role('manager');

        $data = json_in();

        $name = trim($data['equipment_name'] ?? '');
        $rate = $data['rental_rate'] ?? null;
        $availability = $data['availability'] ?? 'available';

        if ($name === '' || !is_numeric($rate) || $rate < 0) {
            json_out([
                'error' => 'Equipment name and a valid rental rate are required'
            ], 400);
        }

        $allowed = ['available', 'unavailable', 'maintenance'];

        if (!in_array($availability, $allowed, true)) {
            json_out([
                'error' => 'Invalid equipment availability'
            ], 400);
        }

        $sql = "INSERT INTO equipment
                (equipment_name, rental_rate, availability)
                VALUES (?, ?, ?)";

        $stmt = db()->prepare($sql);
        $stmt->execute([$name, $rate, $availability]);

        json_out([
            'message' => 'Equipment added successfully',
            'id' => db()->lastInsertId()
        ], 201);

        break;


    // UPDATE EQUIPMENT
    case 'PUT':

        require_role('manager');

        $data = json_in();

        $id = intval($data['id'] ?? 0);
        $name = trim($data['equipment_name'] ?? '');
        $rate = $data['rental_rate'] ?? null;
        $availability = $data['availability'] ?? '';

        if ($id <= 0 || $name === '' || !is_numeric($rate) || $rate < 0) {
            json_out([
                'error' => 'Valid equipment ID, name, and rental rate are required'
            ], 400);
        }

        $allowed = ['available', 'unavailable', 'maintenance'];

        if (!in_array($availability, $allowed, true)) {
            json_out([
                'error' => 'Invalid equipment availability'
            ], 400);
        }

        $sql = "UPDATE equipment
                SET equipment_name = ?,
                    rental_rate = ?,
                    availability = ?
                WHERE id = ?";

        $stmt = db()->prepare($sql);
        $stmt->execute([$name, $rate, $availability, $id]);

        if ($stmt->rowCount() === 0) {
            $check = db()->prepare("SELECT id FROM equipment WHERE id = ?");
            $check->execute([$id]);

            if (!$check->fetch()) {
                json_out([
                    'error' => 'Equipment not found'
                ], 404);
            }
        }

        json_out([
            'message' => 'Equipment updated successfully'
        ]);

        break;


    // DELETE EQUIPMENT
    case 'DELETE':

        require_role('manager');

        $data = json_in();
        $id = intval($data['id'] ?? 0);

        if ($id <= 0) {
            json_out([
                'error' => 'A valid equipment ID is required'
            ], 400);
        }

        // Check whether the equipment has existing bookings
        $check = db()->prepare(
            "SELECT id FROM bookings WHERE equipment_id = ? LIMIT 1"
        );

        $check->execute([$id]);

        if ($check->fetch()) {
            json_out([
                'error' => 'Cannot delete equipment with existing bookings'
            ], 409);
        }

        $stmt = db()->prepare("DELETE FROM equipment WHERE id = ?");
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            json_out([
                'error' => 'Equipment not found'
            ], 404);
        }

        json_out([
            'message' => 'Equipment deleted successfully'
        ]);

        break;


    default:

        json_out([
            'error' => 'Method not allowed'
        ], 405);
}
