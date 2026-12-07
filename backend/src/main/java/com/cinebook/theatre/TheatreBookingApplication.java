package com.cinebook.theatre;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Entry point for the CineBook Theatre Ticket Booking Management System backend.
 * Run this class (or `mvn spring-boot:run`) to start the REST API on port 8080.
 *
 * @EnableScheduling activates DailyShowtimeScheduler, which keeps the rolling
 * 3-day showtime window topped up automatically (Asia/Kolkata).
 */
@SpringBootApplication
@EnableScheduling
public class TheatreBookingApplication {

    public static void main(String[] args) {
        SpringApplication.run(TheatreBookingApplication.class, args);
    }
}
