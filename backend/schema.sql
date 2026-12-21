
CREATE DATABASE IF NOT EXISTS smart_travel_db;
USE smart_travel_db;

-- 1. USERS TABLE : Stores customer and admin account details
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. DESTINATIONS TABLE : Stores unique travel destinations (avoids repeating city/country in packages)
CREATE TABLE destinations (
    destination_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(80) NOT NULL,
    country VARCHAR(80) NOT NULL,
    category ENUM('Beach', 'Mountain', 'Heritage', 'Adventure', 'City') NOT NULL,
    description TEXT,
    best_time_to_visit VARCHAR(60),
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. PACKAGES TABLE : Each destination can have multiple travel packages (1:N with destinations)
CREATE TABLE packages (
    package_id INT AUTO_INCREMENT PRIMARY KEY,
    destination_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    duration_days INT NOT NULL CHECK (duration_days > 0),
    price_per_person DECIMAL(10, 2) NOT NULL CHECK (price_per_person >= 0),
    max_group_size INT DEFAULT 20,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_package_destination
        FOREIGN KEY (destination_id) REFERENCES destinations(destination_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- 4. ITINERARIES TABLE : Day-by-day plan for each package (1:N with packages)
-- Keeps multi-day schedules out of packages table (1NF & 2NF)
CREATE TABLE itineraries (
    itinerary_id INT AUTO_INCREMENT PRIMARY KEY,
    package_id INT NOT NULL,
    day_number INT NOT NULL CHECK (day_number > 0),
    activity_title VARCHAR(150) NOT NULL,
    activity_description TEXT,
    meal_included ENUM('None', 'Breakfast', 'Lunch', 'Dinner', 'All Meals') DEFAULT 'Breakfast',
    stay_location VARCHAR(120),

    -- Prevent duplicate day numbers for the same package
    UNIQUE KEY uq_package_day (package_id, day_number),

    CONSTRAINT fk_itinerary_package
        FOREIGN KEY (package_id) REFERENCES packages(package_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- 5. BOOKINGS TABLE : Links users to the packages they book (M:N resolved via bookings)
CREATE TABLE bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NOT NULL,
    travel_date DATE NOT NULL,
    num_travelers INT NOT NULL CHECK (num_travelers > 0),
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
    booking_status ENUM('Pending', 'Confirmed', 'Cancelled') DEFAULT 'Pending',
    payment_status ENUM('Unpaid', 'Paid', 'Refunded') DEFAULT 'Unpaid',
    booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_booking_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_booking_package
        FOREIGN KEY (package_id) REFERENCES packages(package_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- Helpful indexes for faster search & filtering
CREATE INDEX idx_destinations_name ON destinations(name);
CREATE INDEX idx_destinations_category ON destinations(category);
CREATE INDEX idx_packages_destination ON packages(destination_id);
CREATE INDEX idx_packages_budget ON packages(price_per_person);
CREATE INDEX idx_packages_dest_budget ON packages(destination_id, price_per_person);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_package ON bookings(package_id);
CREATE INDEX idx_bookings_travel_date ON bookings(travel_date);
CREATE INDEX idx_bookings_booked_at ON bookings(booked_at);
CREATE INDEX idx_bookings_pkg_date ON bookings(package_id, travel_date);
