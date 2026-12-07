package com.cinebook.theatre.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * JPA entity mapped to the mandatory "TheatreBookings" table.
 * Column names and types follow the lecturer's specification exactly:
 *
 *   BookingID    INT PRIMARY KEY AUTO_INCREMENT
 *   CustomerName VARCHAR(100) NOT NULL
 *   MovieName    VARCHAR(100) NOT NULL
 *   ShowDate     DATE NOT NULL
 *   ShowTime     VARCHAR(20) NOT NULL
 *   SeatsBooked  INT NOT NULL
 *   TotalAmount  DECIMAL(10,2) NOT NULL
 *
 * NOTE: UnitPrice is intentionally NOT a column on this table (per spec,
 * section 2). It lives only in application.properties / PricingConfig and is
 * used to calculate TotalAmount at booking time.
 */
@Entity
@Table(name = "TheatreBookings")
public class TheatreBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BookingID")
    private Integer bookingId;

    @Column(name = "CustomerName", length = 100, nullable = false)
    private String customerName;

    @Column(name = "MovieName", length = 100, nullable = false)
    private String movieName;

    @Column(name = "ShowDate", nullable = false)
    private LocalDate showDate;

    @Column(name = "ShowTime", length = 20, nullable = false)
    private String showTime;

    @Column(name = "SeatsBooked", nullable = false)
    private Integer seatsBooked;

    @Column(name = "TotalAmount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    // --- Additive columns for the database-driven showtime/seat feature ---
    // Both nullable so existing rows and any booking created without going
    // through the new showtime flow (e.g. the admin "enter number" path)
    // continue to work exactly as before.

    @Column(name = "ShowtimeID")
    private Integer showtimeId;

    @Column(name = "SeatNumbers", length = 150)
    private String seatNumbers;

    public TheatreBooking() {
    }

    public TheatreBooking(Integer bookingId, String customerName, String movieName, LocalDate showDate,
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

    public String getSeatNumbers() {
        return seatNumbers;
    }

    public void setSeatNumbers(String seatNumbers) {
        this.seatNumbers = seatNumbers;
    }
}
