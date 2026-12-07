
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
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class TheatreServiceImpl implements TheatreService {

    private static final Pattern SHOW_TIME_PATTERN = Pattern.compile(
            "^((([01]?\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?)|((0?[1-9]|1[0-2]):[0-5]\\d\\s?([AaPp][Mm])))$"
    );

    private static final Pattern SEAT_LABEL_PATTERN =
            Pattern.compile("^[A-E](10|[1-9])$");

    private final TheatreRepository theatreRepository;
    private final PricingConfig pricingConfig;
    private final ShowtimeService showtimeService;
    private final BookedSeatRepository bookedSeatRepository;

    public TheatreServiceImpl(
            TheatreRepository theatreRepository,
            PricingConfig pricingConfig,
            ShowtimeService showtimeService,
            BookedSeatRepository bookedSeatRepository) {

        this.theatreRepository = theatreRepository;
        this.pricingConfig = pricingConfig;
        this.showtimeService = showtimeService;
        this.bookedSeatRepository = bookedSeatRepository;
    }

    @Override
    @Transactional
    public TheatreBookingDTO createBooking(TheatreBookingDTO dto) {

        List<String> seatLabels = dto.getSeatNumbers();
        boolean hasSeatSelection =
                seatLabels != null && !seatLabels.isEmpty();

        validateSeats(dto.getSeatsBooked());

        if (!showtimeService.isWithinBookingWindow(dto.getShowDate())) {
            throw new InvalidBookingException(
                    "ShowDate must be between today and the next 3 days");
        }

        TheatreBooking booking = new TheatreBooking();

        booking.setCustomerName(dto.getCustomerName());
        booking.setShowDate(dto.getShowDate());

        if (dto.getShowtimeId() != null) {

            if (!hasSeatSelection) {
                throw new InvalidBookingException(
                        "Please select actual seats before booking");
            }

            validateSelectedSeats(seatLabels);

            if (dto.getSeatsBooked() != seatLabels.size()) {
                throw new InvalidBookingException(
                        "Seat count must match the selected seats");
            }

            Showtime showtime =
                    showtimeService.getBookableShowtimeOrThrow(
                            dto.getShowtimeId());

            String movieName =
                    showtimeService.movieNameFor(showtime.getMovieId());

            if (movieName == null) {
                throw new ResourceNotFoundException(
                        "Movie not found for showtime: "
                                + dto.getShowtimeId());
            }

            booking.setMovieName(movieName);
            booking.setShowDate(showtime.getShowDate());
            booking.setShowTime(formatShowTime(showtime.getShowTime()));
            booking.setShowtimeId(showtime.getShowtimeId());

            booking.setSeatsBooked(seatLabels.size());
            booking.setTotalAmount(calculateTotal(seatLabels));

            bookSeatsOrThrow(showtime.getShowtimeId(), seatLabels);

            booking.setSeatNumbers(String.join(",", seatLabels));

        } else {

            // Legacy booking support.
            validateShowTime(dto.getShowTime());

            booking.setMovieName(dto.getMovieName());
            booking.setShowTime(dto.getShowTime());
            booking.setSeatsBooked(dto.getSeatsBooked());
            booking.setTotalAmount(
                    calculateLegacyTotal(dto.getSeatsBooked()));
        }

        TheatreBooking saved = theatreRepository.save(booking);

        if (hasSeatSelection && saved.getShowtimeId() != null) {
            bookedSeatRepository
                    .findByShowtimeIdAndSeatLabelIn(
                            saved.getShowtimeId(), seatLabels)
                    .forEach(seat -> {
                        if (seat.getBookingId() == null) {
                            seat.setBookingId(saved.getBookingId());
                            bookedSeatRepository.save(seat);
                        }
                    });
        }

        return toDTO(saved);
    }

    private void bookSeatsOrThrow(
            Integer showtimeId, List<String> seatLabels) {

        List<BookedSeat> alreadyTaken =
                bookedSeatRepository
                        .findByShowtimeIdAndSeatLabelIn(
                                showtimeId, seatLabels);

        if (!alreadyTaken.isEmpty()) {
            String taken = alreadyTaken.stream()
                    .map(BookedSeat::getSeatLabel)
                    .collect(Collectors.joining(", "));

            throw new InvalidBookingException(
                    "Seat(s) already booked for this showtime: " + taken);
        }

        List<BookedSeat> seatsToSave = new ArrayList<>();

        for (String label : seatLabels) {
            seatsToSave.add(
                    new BookedSeat(showtimeId, label, null));
        }

        try {
            bookedSeatRepository.saveAll(seatsToSave);
        } catch (DataIntegrityViolationException exception) {
            throw new InvalidBookingException(
                    "One or more selected seats were just booked. "
                            + "Please select different seats.");
        }
    }

    private void validateSelectedSeats(List<String> seatLabels) {

        if (seatLabels == null || seatLabels.isEmpty()) {
            throw new InvalidBookingException(
                    "Please select at least one seat");
        }

        if (seatLabels.size() > 10) {
            throw new InvalidBookingException(
                    "You can select a maximum of 10 seats");
        }

        Set<String> uniqueSeats = new HashSet<>();

        for (String label : seatLabels) {
            if (label == null
                    || !SEAT_LABEL_PATTERN.matcher(label).matches()) {
                throw new InvalidBookingException(
                        "Invalid seat selected: " + label);
            }

            if (!uniqueSeats.add(label)) {
                throw new InvalidBookingException(
                        "Duplicate seat selected: " + label);
            }
        }
    }

    private BigDecimal calculateTotal(List<String> seatLabels) {

        BigDecimal total = BigDecimal.ZERO;

        for (String seat : seatLabels) {
            String row = seat.substring(0, 1);

            BigDecimal price;

            switch (row) {
                case "A":
                case "B":
                    price = BigDecimal.valueOf(150);
                    break;

                case "C":
                case "D":
                    price = BigDecimal.valueOf(250);
                    break;

                case "E":
                    price = BigDecimal.valueOf(350);
                    break;

                default:
                    throw new InvalidBookingException(
                            "Invalid seat row: " + row);
            }

            total = total.add(price);
        }

        return total;
    }

    private BigDecimal calculateLegacyTotal(Integer seats) {
        return pricingConfig.getUnitPrice()
                .multiply(BigDecimal.valueOf(seats));
    }

    private String formatShowTime(LocalTime time) {
        String value = time.toString();
        return value.length() >= 5
                ? value.substring(0, 5)
                : value;
    }

    @Override
    public List<TheatreBookingDTO> getAllBookings() {
        return theatreRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public TheatreBookingDTO getBookingById(Integer id) {
        return toDTO(findOrThrow(id));
    }

    @Override
    @Transactional
    public TheatreBookingDTO updateBooking(
            Integer id, TheatreBookingDTO dto) {

        TheatreBooking booking = findOrThrow(id);

        validateSeats(dto.getSeatsBooked());
        validateShowTime(dto.getShowTime());

        booking.setCustomerName(dto.getCustomerName());

        // For showtime-based bookings, keep the actual show and
        // selected seats unchanged when editing the booking.
        if (booking.getShowtimeId() != null) {

            List<String> existingSeats = null;

            if (booking.getSeatNumbers() != null
                    && !booking.getSeatNumbers().isBlank()) {
                existingSeats = Arrays.asList(
                        booking.getSeatNumbers().split(","));
            }

            if (existingSeats != null && !existingSeats.isEmpty()) {

                if (!dto.getSeatsBooked().equals(existingSeats.size())) {
                    throw new InvalidBookingException(
                            "The number of seats cannot be changed "
                                    + "without selecting different seats");
                }

                booking.setSeatsBooked(existingSeats.size());
                booking.setTotalAmount(calculateTotal(existingSeats));
            } else {
                booking.setSeatsBooked(dto.getSeatsBooked());
                booking.setTotalAmount(
                        calculateLegacyTotal(dto.getSeatsBooked()));
            }

        } else {

            booking.setMovieName(dto.getMovieName());
            booking.setShowDate(dto.getShowDate());
            booking.setShowTime(dto.getShowTime());
            booking.setSeatsBooked(dto.getSeatsBooked());
            booking.setTotalAmount(
                    calculateLegacyTotal(dto.getSeatsBooked()));
        }

        TheatreBooking updated = theatreRepository.save(booking);
        return toDTO(updated);
    }

    @Override
    @Transactional
    public void cancelBooking(Integer id) {

        TheatreBooking booking = findOrThrow(id);

        bookedSeatRepository.deleteByBookingId(id);
        theatreRepository.delete(booking);
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByShowDate(
            LocalDate showDate) {

        return theatreRepository.findByShowDate(showDate)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByMovieName(
            String movieName) {

        return theatreRepository.findByMovieNameIgnoreCase(movieName)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByCustomerName(
            String customerName) {

        return theatreRepository.findByCustomerNameIgnoreCase(customerName)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private TheatreBooking findOrThrow(Integer id) {
        return theatreRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Booking not found with id: " + id));
    }

    private void validateSeats(Integer seats) {
        if (seats == null || seats <= 0) {
            throw new InvalidBookingException(
                    "SeatsBooked must be greater than zero");
        }
    }

    private void validateShowTime(String showTime) {
        if (showTime == null
                || !SHOW_TIME_PATTERN.matcher(showTime.trim()).matches()) {
            throw new InvalidBookingException(
                    "ShowTime must be a valid time, e.g. '19:30' or '7:30 PM'");
        }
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

        if (booking.getSeatNumbers() != null
                && !booking.getSeatNumbers().isBlank()) {
            dto.setSeatNumbers(
                    Arrays.asList(booking.getSeatNumbers().split(",")));
        }

        return dto;
    }
}
