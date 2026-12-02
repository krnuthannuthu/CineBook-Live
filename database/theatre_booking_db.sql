-- =====================================================================
-- CineBook Theatre Ticket Booking Management System
-- Database schema (MySQL)
-- =====================================================================
-- This script creates the database and the single mandatory table
-- required by the lecturer's specification. Column names, types and
-- constraints match the spec exactly. No UnitPrice column is created
-- (UnitPrice is configurable in the backend's application.properties).
--
-- Usage (MySQL Workbench or CLI):
--   mysql -u root -p < theatre_booking_db.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS theatre_booking_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE theatre_booking_db;

DROP TABLE IF EXISTS TheatreBookings;

CREATE TABLE TheatreBookings (
    BookingID    INT AUTO_INCREMENT PRIMARY KEY,
    CustomerName VARCHAR(100) NOT NULL,
    MovieName    VARCHAR(100) NOT NULL,
    ShowDate     DATE NOT NULL,
    ShowTime     VARCHAR(20) NOT NULL,
    SeatsBooked  INT NOT NULL,
    TotalAmount  DECIMAL(10,2) NOT NULL,
    CONSTRAINT chk_seats_booked_positive CHECK (SeatsBooked > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Helpful indexes for the mandatory report endpoints
-- (findByShowDate / findByMovieNameIgnoreCase / findByCustomerNameIgnoreCase).
CREATE INDEX idx_theatrebookings_showdate ON TheatreBookings (ShowDate);
CREATE INDEX idx_theatrebookings_moviename ON TheatreBookings (MovieName);
CREATE INDEX idx_theatrebookings_customername ON TheatreBookings (CustomerName);

-- NOTE: the application also works correctly against an EMPTY TheatreBookings
-- table. Run demo_data.sql only if you want sample rows for demonstration.
