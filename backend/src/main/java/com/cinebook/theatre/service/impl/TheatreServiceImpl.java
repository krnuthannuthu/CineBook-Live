package com.cinebook.theatre.service.impl;

import com.cinebook.theatre.config.PricingConfig;
import com.cinebook.theatre.dto.TheatreBookingDTO;
import com.cinebook.theatre.entity.BookedSeat;
import com.cinebook.theatre.entity.Showtime;
import com.cinebook.theatre.entity.TheatreBooking;
import com.cinebook.theatre.exception.InvalidBookingException;
import com.cinebook.theatre.exception.ResourceNotFoundException;
import com.cinebook.theatre.repository.BookedSeatRepository;
import com.cinebook.theatre.repository.TheatreRepository;
import com.cinebook.theatre.service.ShowtimeService;
import com.cinebook.theatre.service.TheatreService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Implementation of TheatreService.
 *
 * Business rules enforced here (spec Layer 2):
 *  - SeatsBooked must be greater than zero (also enforced via @Positive on the DTO,
 *    this is the belt-and-braces service-layer check).
 *  - ShowTime format is validated against a simple, permissive pattern that
 *    accepts both 24-hour ("19:30") and 12-hour with AM/PM ("07:30 PM") styles,
 *    matching the VARCHAR(20) free-text column from the spec.
 *  - TotalAmount = SeatsBooked x UnitPrice (UnitPrice comes from PricingConfig,
 *    i.e. application.properties, and is never stored as a column).
 */
@Service
public class TheatreServiceImpl implements TheatreService {

    // Accepts "HH:mm", "H:mm", "HH:mm:ss" (24h) or "h:mm AM/PM" (12h), e.g.
    // "19:30", "7:30 PM", "07:30 PM", "19:30:00".
    private static final Pattern SHOW_TIME_PATTERN = Pattern.compile(
            "^((([01]?\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?)|((0?[1-9]|1[0-2]):[0-5]\\d\\s?([AaPp][Mm])))$"
    );

    private final TheatreRepository theatreRepository;
    private final PricingConfig pricingConfig;
    private final ShowtimeService showtimeService;
    private final BookedSeatRepository bookedSeatRepository;

    public TheatreServiceImpl(TheatreRepository theatreRepository, PricingConfig pricingConfig,
                               ShowtimeService showtimeService, BookedSeatRepository bookedSeatRepository) {
        this.theatreRepository = theatreRepository;
        this.pricingConfig = pricingConfig;
        this.showtimeService = showtimeService;
        this.bookedSeatRepository = bookedSeatRepository;
    }

    @Override
    @Transactional
    public TheatreBookingDTO createBooking(TheatreBookingDTO dto) {
        List<String> seatLabels = dto.getSeatNumbers();
        boolean hasSeatSelection = seatLabels != null && !seatLabels.isEmpty();

        // When specific seats are chosen, their count IS the seat count - validate
        // that first so a missing/zero "seatsBooked" from the client can't block it.
        validateSeats(hasSeatSelection ? seatLabels.size() : dto.getSeatsBooked());

        // Backend enforcement of the rolling 3-day booking window, independent of
        // whether this request also carries a specific showtimeId. This applies to
        // every customer booking created through this endpoint.
        if (!showtimeService.isWithinBookingWindow(dto.getShowDate())) {
            throw new InvalidBookingException(
                    "ShowDate must be between today and the next 3 days (Asia/Kolkata timezone)");
        }

        TheatreBooking booking = new TheatreBooking();
        booking.setCustomerName(dto.getCustomerName());
        booking.setShowDate(dto.getShowDate());

        if (dto.getShowtimeId() != null) {
            // Real showtime-backed booking: STEP 6-9 of the required workflow.
            // The showtime/movie record - not client-sent strings - is the source
            // of truth for what is actually being booked.
            Showtime showtime = showtimeService.getBookableShowtimeOrThrow(dto.getShowtimeId());
            String resolvedMovieName = showtimeService.movieNameFor(showtime.getMovieId());
            if (resolvedMovieName == null) {
                throw new ResourceNotFoundException("Movie not found for showtime: " + dto.getShowtimeId());
            }

            booking.setMovieName(resolvedMovieName);
            booking.setShowDate(showtime.getShowDate());
            booking.setShowTime(formatShowTime(showtime.getShowTime()));
            booking.setShowtimeId(showtime.getShowtimeId());

            int seats = hasSeatSelection ? seatLabels.size() : dto.getSeatsBooked();
            validateSeats(seats);
            booking.setSeatsBooked(seats);
            booking.setTotalAmount(calculateTotal(seats));

            if (hasSeatSelection) {
                bookSeatsOrThrow(showtime.getShowtimeId(), seatLabels);
                booking.setSeatNumbers(String.join(",", seatLabels));
            }
        } else {
            // Legacy / manual path: unchanged behaviour (free-text movie name and show
            // time, seat count only, no per-seat tracking). Still subject to the date
            // window check above.
            validateShowTime(dto.getShowTime());
            booking.setMovieName(dto.getMovieName());
            booking.setShowTime(dto.getShowTime());
            booking.setSeatsBooked(dto.getSeatsBooked());
            booking.setTotalAmount(calculateTotal(dto.getSeatsBooked()));
        }

        TheatreBooking saved = theatreRepository.save(booking);

        if (hasSeatSelection && saved.getShowtimeId() != null) {
            bookedSeatRepository.findByShowtimeIdAndSeatLabelIn(saved.getShowtimeId(), seatLabels)
                    .forEach(seat -> {
                        if (seat.getBookingId() == null) {
                            seat.setBookingId(saved.getBookingId());
                            bookedSeatRepository.save(seat);
                        }
                    });
        }

        return toDTO(saved);
    }

    private void bookSeatsOrThrow(Integer showtimeId, List<String> seatLabels) {
        List<BookedSeat> alreadyTaken = bookedSeatRepository.findByShowtimeIdAndSeatLabelIn(showtimeId, seatLabels);
        if (!alreadyTaken.isEmpty()) {
            String taken = alreadyTaken.stream().map(BookedSeat::getSeatLabel).collect(Collectors.joining(", "));
            throw new InvalidBookingException("Seat(s) already booked for this showtime: " + taken);
        }
        List<BookedSeat> toSave = new ArrayList<>();
        for (String label : seatLabels) {
            toSave.add(new BookedSeat(showtimeId, label, null));
        }
        try {
            bookedSeatRepository.saveAll(toSave);
        } catch (DataIntegrityViolationException raceLost) {
            // Someone else booked one of these seats for this showtime in the same instant.
            throw new InvalidBookingException("One or more selected seats were just booked by someone else. Please re-select your seats.");
        }
    }

    private String formatShowTime(LocalTime time) {
        return time.toString().length() >= 5 ? time.toString().substring(0, 5) : time.toString();
    }

    @Override
    public List<TheatreBookingDTO> getAllBookings() {
        return theatreRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public TheatreBookingDTO getBookingById(Integer id) {
        TheatreBooking booking = findOrThrow(id);
        return toDTO(booking);
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        TheatreBooking booking = findOrThrow(id);

        validateSeats(dto.getSeatsBooked());
        validateShowTime(dto.getShowTime());

        booking.setCustomerName(dto.getCustomerName());
        booking.setMovieName(dto.getMovieName());
        booking.setShowDate(dto.getShowDate());
        booking.setShowTime(dto.getShowTime());
        booking.setSeatsBooked(dto.getSeatsBooked());
        booking.setTotalAmount(calculateTotal(dto.getSeatsBooked()));

        TheatreBooking updated = theatreRepository.save(booking);
        return toDTO(updated);
    }

    @Override
    @Transactional
    public void cancelBooking(Integer id) {
        TheatreBooking booking = findOrThrow(id);
        // Free up any seats this booking was holding for its showtime so they
        // become available again for other customers.
        bookedSeatRepository.deleteByBookingId(id);
        theatreRepository.delete(booking);
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByShowDate(LocalDate showDate) {
        return theatreRepository.findByShowDate(showDate).stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByMovieName(String movieName) {
        return theatreRepository.findByMovieNameIgnoreCase(movieName).stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByCustomerName(String customerName) {
        return theatreRepository.findByCustomerNameIgnoreCase(customerName).stream().map(this::toDTO).collect(Collectors.toList());
    }

    // ---------- helpers ----------

    private TheatreBooking findOrThrow(Integer id) {
        return theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    private void validateSeats(Integer seats) {
        if (seats == null || seats <= 0) {
            throw new InvalidBookingException("SeatsBooked must be greater than zero");
        }
    }

    private void validateShowTime(String showTime) {
        if (showTime == null || !SHOW_TIME_PATTERN.matcher(showTime.trim()).matches()) {
            throw new InvalidBookingException(
                    "ShowTime must be a valid time, e.g. '19:30' or '7:30 PM' (max 20 characters)");
        }
    }

    private BigDecimal calculateTotal(Integer seats) {
        return pricingConfig.getUnitPrice().multiply(BigDecimal.valueOf(seats));
    }

    private TheatreBookingDTO toDTO(TheatreBooking booking) {
        TheatreBookingDTO dto = new TheatreBookingDTO(
                booking.getBookingId(),
                booking.getCustomerName(),
                booking.getMovieName(),
                booking.getShowDate(),
                booking.getShowTime(),
                booking.getSeatsBooked(),
                booking.getTotalAmount()
        );
        dto.setShowtimeId(booking.getShowtimeId());
        if (booking.getSeatNumbers() != null && !booking.getSeatNumbers().isBlank()) {
            dto.setSeatNumbers(Arrays.asList(booking.getSeatNumbers().split(",")));
        }
        return dto;
    }
}
