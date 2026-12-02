package com.cinebook.theatre.service;

import com.cinebook.theatre.dto.TheatreBookingDTO;

import java.time.LocalDate;
import java.util.List;

/**
 * Service interface for reservations and ticket queries, as required by
 * spec Layer 2 (Business Logic Layer).
 */
public interface TheatreService {

    TheatreBookingDTO createBooking(TheatreBookingDTO dto);

    List<TheatreBookingDTO> getAllBookings();

    TheatreBookingDTO getBookingById(Integer id);

    TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto);

    void cancelBooking(Integer id);

    List<TheatreBookingDTO> getBookingsByShowDate(LocalDate showDate);

    List<TheatreBookingDTO> getBookingsByMovieName(String movieName);

    List<TheatreBookingDTO> getBookingsByCustomerName(String customerName);
}
