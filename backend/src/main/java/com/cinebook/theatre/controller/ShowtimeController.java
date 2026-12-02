package com.cinebook.theatre.controller;

import com.cinebook.theatre.dto.SeatMapDTO;
import com.cinebook.theatre.dto.ShowtimeDTO;
import com.cinebook.theatre.service.ShowtimeService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * STEP 3/4 of the required booking workflow: given a movie + a date inside
 * the allowed window, return the real, persisted showtimes (not a generic
 * hourly list) - and STEP 6: seat availability for one specific showtime.
 */
@RestController
@RequestMapping("/api/v1/showtimes")
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    public ShowtimeController(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    @GetMapping
    public ResponseEntity<List<ShowtimeDTO>> getShowtimes(
            @RequestParam("movieSlug") String movieSlug,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(showtimeService.getShowtimes(movieSlug, date));
    }

    @GetMapping("/{id}/seats")
    public ResponseEntity<SeatMapDTO> getSeatMap(@PathVariable("id") Integer showtimeId) {
        return ResponseEntity.ok(showtimeService.getSeatMap(showtimeId));
    }
}
