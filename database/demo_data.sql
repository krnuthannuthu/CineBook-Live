-- =====================================================================
-- CineBook - OPTIONAL demo seed data
-- =====================================================================
-- These are clearly-labeled SAMPLE bookings for demoing the UI (dashboard
-- stats, reports, tables). They are NOT real customer data.
-- Run this only AFTER theatre_booking_db.sql. Safe to skip entirely -
-- the application and dashboard/report calculations work correctly
-- against an empty table too, since all figures are computed live from
-- whatever rows actually exist in TheatreBookings.
--
-- Usage:
--   mysql -u root -p theatre_booking_db < demo_data.sql
-- =====================================================================

USE theatre_booking_db;

INSERT INTO TheatreBookings (CustomerName, MovieName, ShowDate, ShowTime, SeatsBooked, TotalAmount) VALUES
('Nuthan Kumar',    'The Last Kingdom',   '2026-12-05', '07:00 PM', 2, 400.00),
('Megha Rao',       'Shadow Protocol',    '2026-12-05', '09:30 PM', 3, 600.00),
('Rahul Sharma',    'Beyond the Stars',   '2026-12-06', '04:00 PM', 1, 200.00),
('Ananya Iyer',     'Dark Horizon',       '2026-12-06', '07:00 PM', 4, 800.00),
('Vikram Shetty',   'Lost in Time',       '2026-12-07', '10:00 AM', 2, 400.00),
('Priya Menon',     'The Final Mission',  '2026-12-07', '06:30 PM', 5, 1000.00),
('Arjun Verma',     'Cosmic Journey',     '2026-12-08', '09:00 PM', 2, 400.00),
('Sneha Reddy',     'Silent Revenge',     '2026-12-08', '07:00 PM', 3, 600.00),
('Karthik Nair',    'The Last Kingdom',   '2026-12-09', '04:00 PM', 2, 400.00),
('Divya Pillai',    'Shadow Protocol',    '2026-12-10', '07:00 PM', 1, 200.00);

-- These rows are sample/demo data only, clearly separate from any real
-- booking a user creates through the application.
