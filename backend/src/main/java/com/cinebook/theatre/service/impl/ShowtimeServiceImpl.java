package com.cinebook.theatre.service.impl;

import com.cinebook.theatre.dto.BookingWindowDTO;
import com.cinebook.theatre.dto.MovieDTO;
import com.cinebook.theatre.dto.SeatMapDTO;
import com.cinebook.theatre.dto.ShowtimeDTO;
import com.cinebook.theatre.entity.BookedSeat;
import com.cinebook.theatre.entity.Movie;
import com.cinebook.theatre.entity.Showtime;
import com.cinebook.theatre.exception.InvalidBookingException;
import com.cinebook.theatre.exception.ResourceNotFoundException;
import com.cinebook.theatre.repository.BookedSeatRepository;
import com.cinebook.theatre.repository.MovieRepository;
import com.cinebook.theatre.repository.ShowtimeRepository;
import com.cinebook.theatre.service.ShowtimeService;
import jakarta.annotation.PostConstruct;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Implements the rolling 3-day, database-backed showtime schedule.
 *
 * Design notes (why this shape, in plain terms):
 *  - A fixed daily template of showtimes per movie (not random, not
 *    hardcoded as the ONLY option in code the way the old 12-hour dropdown
 *    was - this template is the single place to change the schedule).
 *  - ensureRollingWindow() is idempotent: it only INSERTs a (movie, date,
 *    time) row that doesn't already exist, so restarting the app, or the
 *    daily scheduler firing, never creates duplicates.
 *  - All "today"/"now" calculations use Asia/Kolkata, per spec.
 */
@Service
public class ShowtimeServiceImpl implements ShowtimeService {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");

    /** Rolling booking window size: today + the next 3 days = 4 bookable days total. */
    private static final int WINDOW_DAYS_AHEAD = 3;

    /** Predictable daily cinema schedule (replaces the old generic hour-by-hour dropdown). */
    private static final List<LocalTime> DAILY_SHOWTIMES = Arrays.asList(
            LocalTime.of(9, 30),
            LocalTime.of(12, 45),
            LocalTime.of(16, 0),
            LocalTime.of(19, 15),
            LocalTime.of(22, 0)
    );

    /** Seed catalog - kept in sync with frontend/src/data/movies.js slugs/names only (no poster/genre data lives here). */
    private static final List<String[]> SEED_MOVIES = Arrays.asList(
            new String[]{"the-last-kingdom", "The Last Kingdom"},
            new String[]{"dune part-2", "Dune part-2"},
            new String[]{"kgf-1", "kgf-1"},
            new String[]{"ramayana part-1", "Ramayana part-1"},
            new String[]{"jailer-2", "Jailer-2"},
            new String[]{"kantara part-2", "Kantara part-2"},
            new String[]{"marco", "Marco"},
            new String[]{"dhurandhar Part-2", "Dhurandhar Part-2"},
            new String[]{"animal", "Animal"},
            new String[]{"avatar: The Way of Water (2022)", "Avatar: The Way of Water (2022)"}
    );

    static final List<String> SEAT_ROWS = Arrays.asList("A", "B", "C", "D", "E");
    static final int SEATS_PER_ROW = 10;

    private final MovieRepository movieRepository;
    private final ShowtimeRepository showtimeRepository;
    private final BookedSeatRepository bookedSeatRepository;

    public ShowtimeServiceImpl(MovieRepository movieRepository,
                                ShowtimeRepository showtimeRepository,
                                BookedSeatRepository bookedSeatRepository) {
        this.movieRepository = movieRepository;
        this.showtimeRepository = showtimeRepository;
        this.bookedSeatRepository = bookedSeatRepository;
    }

    @PostConstruct
    public void init() {
        seedMoviesIfEmpty();
        ensureRollingWindow();
    }

    private void seedMoviesIfEmpty() {
        // Add any missing catalog entries even when the database already
        // contains older movies. This keeps existing bookings/data intact.
        for (String[] m : SEED_MOVIES) {
            if (!movieRepository.existsBySlug(m[0])) {
                movieRepository.save(new Movie(m[0], m[1], true));
            }
        }
    }

    @Override
    @Transactional
    public void ensureRollingWindow() {
        LocalDate today = LocalDate.now(IST);
        List<Movie> activeMovies = movieRepository.findByActiveTrue();

        for (int offset = 0; offset <= WINDOW_DAYS_AHEAD; offset++) {
            LocalDate date = today.plusDays(offset);
            for (Movie movie : activeMovies) {
                for (LocalTime time : DAILY_SHOWTIMES) {
                    boolean exists = showtimeRepository
                            .findByMovieIdAndShowDateAndShowTime(movie.getMovieId(), date, time)
                            .isPresent();
                    if (!exists) {
                        try {
                            showtimeRepository.save(new Showtime(movie.getMovieId(), date, time, true));
                        } catch (DataIntegrityViolationException alreadyCreatedConcurrently) {
                            // Another request/scheduler tick won the race for this exact
                            // (movie, date, time) row - that's fine, it exists now either way.
                        }
                    }
                }
            }
        }
    }

    @Override
    public List<MovieDTO> getAllMovies() {
        return movieRepository.findByActiveTrue().stream()
                .map(m -> new MovieDTO(m.getMovieId(), m.getSlug(), m.getName(), m.isActive()))
                .collect(Collectors.toList());
    }

    @Override
    public BookingWindowDTO getBookingWindow() {
        LocalDate today = LocalDate.now(IST);
        List<LocalDate> dates = new ArrayList<>();
        for (int offset = 0; offset <= WINDOW_DAYS_AHEAD; offset++) {
            dates.add(today.plusDays(offset));
        }
        return new BookingWindowDTO(today, today.plusDays(WINDOW_DAYS_AHEAD), dates);
    }

    @Override
    public boolean isWithinBookingWindow(LocalDate date) {
        if (date == null) {
            return false;
        }
        LocalDate today = LocalDate.now(IST);
        LocalDate max = today.plusDays(WINDOW_DAYS_AHEAD);
        return !date.isBefore(today) && !date.isAfter(max);
    }

    @Override
    public List<ShowtimeDTO> getShowtimes(String movieSlug, LocalDate date) {
        if (!isWithinBookingWindow(date)) {
            throw new InvalidBookingException(
                    "ShowDate must be between today and the next " + WINDOW_DAYS_AHEAD + " days (Asia/Kolkata)");
        }

        Movie movie = movieRepository.findBySlug(movieSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Unknown movie: " + movieSlug));

        if (!movie.isActive()) {
            return new ArrayList<>();
        }

        // Make sure today's..+3 days of rows exist even if the scheduler hasn't ticked yet
        // (e.g. a brand-new movie added after startup). Cheap and fully idempotent.
        ensureRollingWindow();

        List<Showtime> showtimes = showtimeRepository
                .findByMovieIdAndShowDateAndActiveTrue(movie.getMovieId(), date);

        LocalDateTime now = LocalDateTime.now(IST);
        boolean isToday = date.isEqual(LocalDate.now(IST));

        return showtimes.stream()
                // Hide shows that have already started today; future dates show everything active.
                .filter(st -> !isToday || LocalDateTime.of(st.getShowDate(), st.getShowTime()).isAfter(now))
                .sorted((a, b) -> a.getShowTime().compareTo(b.getShowTime()))
                .map(st -> new ShowtimeDTO(st.getShowtimeId(), movie.getMovieId(), movie.getSlug(), movie.getName(),
                        st.getShowDate(), st.getShowTime()))
                .collect(Collectors.toList());
    }

    @Override
    public SeatMapDTO getSeatMap(Integer showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new ResourceNotFoundException("Showtime not found with id: " + showtimeId));

        List<String> booked = bookedSeatRepository.findByShowtimeId(showtime.getShowtimeId()).stream()
                .map(BookedSeat::getSeatLabel)
                .collect(Collectors.toList());

        return new SeatMapDTO(showtime.getShowtimeId(), SEAT_ROWS, SEATS_PER_ROW, booked);
    }

    @Override
    public Showtime getBookableShowtimeOrThrow(Integer showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new ResourceNotFoundException("Showtime not found with id: " + showtimeId));

        if (!showtime.isActive()) {
            throw new InvalidBookingException("Selected showtime is no longer active");
        }
        if (!isWithinBookingWindow(showtime.getShowDate())) {
            throw new InvalidBookingException(
                    "Selected showtime's date is outside the allowed booking window (today + " + WINDOW_DAYS_AHEAD + " days)");
        }

        LocalDate today = LocalDate.now(IST);
        if (showtime.getShowDate().isEqual(today)) {
            LocalDateTime now = LocalDateTime.now(IST);
            LocalDateTime showStart = LocalDateTime.of(showtime.getShowDate(), showtime.getShowTime());
            if (!showStart.isAfter(now)) {
                throw new InvalidBookingException("Selected showtime has already started and can no longer be booked");
            }
        }

        return showtime;
    }

    @Override
    public String movieNameFor(Integer movieId) {
        return movieRepository.findById(movieId).map(Movie::getName).orElse(null);
    }
}
