
-- ==========================================
-- TRACTOSHARE: FARM EQUIPMENT RENTAL
-- ACTIVITY #3 - DATABASE
-- Developer: Jenny Mabao (BSIT-3D)
-- ==========================================

CREATE DATABASE IF NOT EXISTS tractoshare_db;
USE tractoshare_db;

-- ==========================================
-- DROP EXISTING TABLES
-- Child tables first to avoid foreign key errors
-- ==========================================

DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS equipment;
DROP TABLE IF EXISTS users;

-- ==========================================
-- 1. USERS TABLE
-- Stores cooperative members and manager
-- ==========================================

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('manager', 'member') NOT NULL DEFAULT 'member',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==========================================
-- 2. EQUIPMENT TABLE
-- Stores tractors and rice thresher
-- ==========================================

CREATE TABLE equipment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipment_name VARCHAR(100) NOT NULL,
    rental_rate DECIMAL(10,2) NOT NULL,
    availability ENUM('available', 'unavailable', 'maintenance')
        NOT NULL DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==========================================
-- 3. BOOKINGS TABLE
-- Stores equipment rental requests
-- ==========================================

CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    equipment_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'cancelled', 'completed')
        NOT NULL DEFAULT 'pending',

    -- Equipment release and return details
    release_date DATETIME DEFAULT NULL,
    return_date DATETIME DEFAULT NULL,
    fuel_notes TEXT DEFAULT NULL,
    condition_notes TEXT DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_booking_member
        FOREIGN KEY (member_id) REFERENCES users(id),

    CONSTRAINT fk_booking_equipment
        FOREIGN KEY (equipment_id) REFERENCES equipment(id),

    INDEX idx_booking_dates (equipment_id, start_date, end_date, status)
) ENGINE=InnoDB;

-- ==========================================
-- 4. PAYMENTS TABLE
-- Stores rental payment records
-- ==========================================

CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE DEFAULT NULL,
    payment_status ENUM('unpaid', 'paid')
        NOT NULL DEFAULT 'unpaid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_payment_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB;

-- ==========================================
-- SAMPLE DATA
-- ==========================================

-- 1. USERS
-- Sample login accounts:
-- Manager: manager@tractoshare.com / manager123
-- Member: member@tractoshare.com / member123

INSERT INTO users (full_name, email, password, role) VALUES
('Cooperative Manager', 'manager@tractoshare.com',
 '$2y$12$JpIgCg9KAdm7h7YpKHCAM.0dCq5wu2crK7UgPeBtMmzkp3O5N13Py',
 'manager'),

('Juan Dela Cruz', 'member@tractoshare.com',
 '$2y$12$dAW33lH60yUdIskJXi/ITevs3eEBeBk.9I3V0AMJE91SaK/C4.0wK',
 'member'),

('Maria Santos', 'maria@tractoshare.com',
 '$2y$12$dAW33lH60yUdIskJXi/ITevs3eEBeBk.9I3V0AMJE91SaK/C4.0wK',
 'member'),

('Pedro Reyes', 'pedro@tractoshare.com',
 '$2y$12$dAW33lH60yUdIskJXi/ITevs3eEBeBk.9I3V0AMJE91SaK/C4.0wK',
 'member');

-- 2. EQUIPMENT
-- Two hand tractors and one rice thresher

INSERT INTO equipment (equipment_name, rental_rate, availability) VALUES
('Hand Tractor 1', 1000.00, 'available'),
('Hand Tractor 2', 1000.00, 'available'),
('Rice Thresher 1', 1500.00, 'available');

-- 3. BOOKINGS
-- Sample approved bookings for testing date conflicts

INSERT INTO bookings
(member_id, equipment_id, start_date, end_date, status)
VALUES
-- Juan has an approved booking for Hand Tractor 1
(2, 1, '2026-12-01', '2026-12-03', 'approved'),

-- Maria has an approved booking for Hand Tractor 2
-- Same dates are allowed because this is different equipment
(3, 2, '2026-12-01', '2026-12-03', 'approved'),

-- Pedro has a pending request for the rice thresher
(4, 3, '2026-12-04', '2026-12-05', 'pending');

-- 4. PAYMENTS
-- Sample paid and unpaid rental records

INSERT INTO payments
(booking_id, amount, payment_date, payment_status)
VALUES
-- Juan has not paid yet
(1, 3000.00, NULL, 'unpaid'),

-- Maria has already paid
(2, 3000.00, '2026-11-26', 'paid'),

-- Pedro has not paid yet
(3, 3000.00, NULL, 'unpaid');

-- ==========================================
-- END OF DATABASE
-- ==========================================
