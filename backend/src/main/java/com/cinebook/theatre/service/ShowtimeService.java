package com.cinebook.theatre.service;

import com.cinebook.theatre.dto.BookingWindowDTO;
import com.cinebook.theatre.dto.MovieDTO;
import com.cinebook.theatre.dto.SeatMapDTO;
import com.cinebook.theatre.dto.ShowtimeDTO;
import com.cinebook.theatre.entity.Showtime;

import java.time.LocalDate;
import java.util.List;

/**
 * Database-driven showtime scheduling and seat-availability logic (the
 * "actual cinema showtime booking system" requested in place of the old
 * generic hourly dropdown).
 */
public interface ShowtimeService {

    /** Ensures today..+3 days of showtimes exist for every active movie. Idempotent - never creates duplicates. */
    void ensureRollingWindow();

    List<MovieDTO> getAllMovies();

    BookingWindowDTO getBookingWindow();

    /** Active, non-expired showtimes for a movie on a date. Validates the date is within the allowed window. */
    List<ShowtimeDTO> getShowtimes(String movieSlug, LocalDate date);

    SeatMapDTO getSeatMap(Integer showtimeId);

    /** Looks up a showtime and validates it is active, exists, and still bookable (within window, not started). */
    Showtime getBookableShowtimeOrThrow(Integer showtimeId);

    boolean isWithinBookingWindow(LocalDate date);

    /** Resolves a movie's display name by its internal id (used when confirming a showtime-backed booking). */
    String movieNameFor(Integer movieId);
}
