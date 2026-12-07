package com.cinebook.theatre.controller;

import com.cinebook.theatre.dto.TheatreBookingDTO;
import com.cinebook.theatre.service.TheatreService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Presentation layer (spec Layer 1). Endpoint paths, HTTP verbs, payloads
 * and status codes match the lecturer's REST API specification table exactly:
 *
 *  BookingAdd      POST   /api/v1/theatre-bookings                       -> 201
 *  BookingDisplay  GET    /api/v1/theatre-bookings                       -> 200
 *  BookingGetById  GET    /api/v1/theatre-bookings/{id}                  -> 200
 *  BookingUpdate   PUT    /api/v1/theatre-bookings/{id}                  -> 200
 *  BookingCancel   DELETE /api/v1/theatre-bookings/{id}                  -> 204
 *  Rep: Date       GET    /api/v1/theatre-bookings/reports/date          -> 200
 *  Rep: Movie      GET    /api/v1/theatre-bookings/reports/movie         -> 200
 *  Rep: Customer   GET    /api/v1/theatre-bookings/reports/customer      -> 200
 */
@RestController
@RequestMapping("/api/v1/theatre-bookings")
public class TheatreBookingController {

    private final TheatreService theatreService;

    public TheatreBookingController(TheatreService theatreService) {
        this.theatreService = theatreService;
    }

    @PostMapping
    public ResponseEntity<TheatreBookingDTO> addBooking(@Valid @RequestBody TheatreBookingDTO dto) {
        TheatreBookingDTO created = theatreService.createBooking(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<TheatreBookingDTO>> getAllBookings() {
        return ResponseEntity.ok(theatreService.getAllBookings());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> getBookingById(@PathVariable Integer id) {
        return ResponseEntity.ok(theatreService.getBookingById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> updateBooking(@PathVariable Integer id,
                                                            @Valid @RequestBody TheatreBookingDTO dto) {
        return ResponseEntity.ok(theatreService.updateBooking(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelBooking(@PathVariable Integer id) {
        theatreService.cancelBooking(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/date")
    public ResponseEntity<List<TheatreBookingDTO>> getReportByDate(
            @RequestParam("showDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
        return ResponseEntity.ok(theatreService.getBookingsByShowDate(showDate));
    }

    @GetMapping("/reports/movie")
    public ResponseEntity<List<TheatreBookingDTO>> getReportByMovie(@RequestParam("movieName") String movieName) {
        return ResponseEntity.ok(theatreService.getBookingsByMovieName(movieName));
    }

    @GetMapping("/reports/customer")
    public ResponseEntity<List<TheatreBookingDTO>> getReportByCustomer(@RequestParam("customerName") String customerName) {
        return ResponseEntity.ok(theatreService.getBookingsByCustomerName(customerName));
    }
}
