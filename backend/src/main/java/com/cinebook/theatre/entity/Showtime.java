package com.cinebook.theatre.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * A single scheduled cinema show: one movie, on one date, at one actual time.
 * Replaces the old generic "pick any hour from a dropdown" approach with a
 * real, persisted, reusable schedule - this is the row the rest of the
 * booking flow (seat availability, booking confirmation) keys off of.
 *
 * Uniqueness of (movieId, showDate, showTime) prevents duplicate/conflicting
 * showtime records, including across application restarts.
 */
@Entity
@Table(
        name = "Showtimes",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_showtime_movie_date_time",
                columnNames = {"MovieID", "ShowDate", "ShowTime"}
        )
)
public class Showtime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ShowtimeID")
    private Integer showtimeId;

    @Column(name = "MovieID", nullable = false)
    private Integer movieId;

    @Column(name = "ShowDate", nullable = false)
    private LocalDate showDate;

    @Column(name = "ShowTime", nullable = false)
    private LocalTime showTime;

    @Column(name = "Active", nullable = false)
    private boolean active = true;

    public Showtime() {
    }

    public Showtime(Integer movieId, LocalDate showDate, LocalTime showTime, boolean active) {
        this.movieId = movieId;
        this.showDate = showDate;
        this.showTime = showTime;
        this.active = active;
    }

    public Integer getShowtimeId() {
        return showtimeId;
    }

    public void setShowtimeId(Integer showtimeId) {
        this.showtimeId = showtimeId;
    }

    public Integer getMovieId() {
        return movieId;
    }

    public void setMovieId(Integer movieId) {
        this.movieId = movieId;
    }

    public LocalDate getShowDate() {
        return showDate;
    }

    public void setShowDate(LocalDate showDate) {
        this.showDate = showDate;
    }

    public LocalTime getShowTime() {
        return showTime;
    }

    public void setShowTime(LocalTime showTime) {
        this.showTime = showTime;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
