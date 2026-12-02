package com.cinebook.theatre.controller;

import com.cinebook.theatre.dto.BookingWindowDTO;
import com.cinebook.theatre.dto.MovieDTO;
import com.cinebook.theatre.service.ShowtimeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Read-only endpoints backing the booking page's movie/date selection step.
 * New endpoints only - nothing here replaces or touches TheatreBookingController.
 */
@RestController
@RequestMapping("/api/v1")
public class MovieController {

    private final ShowtimeService showtimeService;

    public MovieController(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    @GetMapping("/movies")
    public ResponseEntity<List<MovieDTO>> getAllMovies() {
        return ResponseEntity.ok(showtimeService.getAllMovies());
    }

    @GetMapping("/booking-window")
    public ResponseEntity<BookingWindowDTO> getBookingWindow() {
        return ResponseEntity.ok(showtimeService.getBookingWindow());
    }
}
