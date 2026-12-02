package com.cinebook.theatre.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Data Transfer Object for TheatreBooking, used as the request/response body
 * for all REST endpoints (BookingAdd, BookingDisplay, BookingGetById,
 * BookingUpdate, and the three report endpoints).
 *
 * totalAmount is read-only from the client's point of view: the service layer
 * always recalculates it server-side as SeatsBooked x UnitPrice, so a client
 * cannot forge the total. Any value sent by the client in this field is ignored.
 */
public class TheatreBookingDTO {

    private Integer bookingId;

    @NotBlank(message = "CustomerName is required")
    @Size(max = 100, message = "CustomerName must not exceed 100 characters")
    private String customerName;

    @NotBlank(message = "MovieName is required")
    @Size(max = 100, message = "MovieName must not exceed 100 characters")
    private String movieName;

    @NotNull(message = "ShowDate is required")
    private LocalDate showDate;

    @NotBlank(message = "ShowTime is required")
    @Size(max = 20, message = "ShowTime must not exceed 20 characters")
    private String showTime;

    @NotNull(message = "SeatsBooked is required")
    @Positive(message = "SeatsBooked must be greater than zero")
    private Integer seatsBooked;

    private BigDecimal totalAmount;

    // --- Optional fields for the database-driven showtime/seat booking flow ---
    // Both are optional: a request with neither set behaves exactly like the
    // original API (manual seat count, free-text show time, no seat tracking).
    private Integer showtimeId;

    private List<String> seatNumbers;

    public TheatreBookingDTO() {
    }

    public TheatreBookingDTO(Integer bookingId, String customerName, String movieName, LocalDate showDate,
                              String showTime, Integer seatsBooked, BigDecimal totalAmount) {
        this.bookingId = bookingId;
        this.customerName = customerName;
        this.movieName = movieName;
        this.showDate = showDate;
        this.showTime = showTime;
        this.seatsBooked = seatsBooked;
        this.totalAmount = totalAmount;
    }

    public Integer getBookingId() {
        return bookingId;
    }

    public void setBookingId(Integer bookingId) {
        this.bookingId = bookingId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getMovieName() {
        return movieName;
    }

    public void setMovieName(String movieName) {
        this.movieName = movieName;
    }

    public LocalDate getShowDate() {
        return showDate;
    }

    public void setShowDate(LocalDate showDate) {
        this.showDate = showDate;
    }

    public String getShowTime() {
        return showTime;
    }

    public void setShowTime(String showTime) {
        this.showTime = showTime;
    }

    public Integer getSeatsBooked() {
        return seatsBooked;
    }

    public void setSeatsBooked(Integer seatsBooked) {
        this.seatsBooked = seatsBooked;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public Integer getShowtimeId() {
        return showtimeId;
    }

    public void setShowtimeId(Integer showtimeId) {
        this.showtimeId = showtimeId;
    }

    public List<String> getSeatNumbers() {
        return seatNumbers;
    }

    public void setSeatNumbers(List<String> seatNumbers) {
        this.seatNumbers = seatNumbers;
    }
}
