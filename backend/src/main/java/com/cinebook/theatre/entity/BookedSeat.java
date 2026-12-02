package com.cinebook.theatre.entity;

/**
 * NOTE: see the JPA entity declaration below - this comment exists only to
 * document intent for maintainers skimming the package.
 *
 * One row = one physical seat held against one specific showtime. This is
 * what makes "booked seats remain unavailable for that particular showtime"
 * and "booking seats for one showtime must not affect another showtime" true:
 * availability is always looked up per ShowtimeID, never globally.
 */

import jakarta.persistence.*;

@Entity
@Table(
        name = "BookedSeats",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_seat_per_showtime",
                columnNames = {"ShowtimeID", "SeatLabel"}
        )
)
public class BookedSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BookedSeatID")
    private Integer bookedSeatId;

    @Column(name = "ShowtimeID", nullable = false)
    private Integer showtimeId;

    @Column(name = "SeatLabel", length = 10, nullable = false)
    private String seatLabel;

    // Nullable link back to TheatreBookings.BookingID so a seat can be freed
    // again if that specific booking is later cancelled. Not a hard FK
    // relationship on purpose, to avoid touching the existing TheatreBooking
    // entity/table mapping that the original spec fixed column-for-column.
    @Column(name = "BookingID")
    private Integer bookingId;

    public BookedSeat() {
    }

    public BookedSeat(Integer showtimeId, String seatLabel, Integer bookingId) {
        this.showtimeId = showtimeId;
        this.seatLabel = seatLabel;
        this.bookingId = bookingId;
    }

    public Integer getBookedSeatId() {
        return bookedSeatId;
    }

    public void setBookedSeatId(Integer bookedSeatId) {
        this.bookedSeatId = bookedSeatId;
    }

    public Integer getShowtimeId() {
        return showtimeId;
    }

    public void setShowtimeId(Integer showtimeId) {
        this.showtimeId = showtimeId;
    }

    public String getSeatLabel() {
        return seatLabel;
    }

    public void setSeatLabel(String seatLabel) {
        this.seatLabel = seatLabel;
    }

    public Integer getBookingId() {
        return bookingId;
    }

    public void setBookingId(Integer bookingId) {
        this.bookingId = bookingId;
    }
}
