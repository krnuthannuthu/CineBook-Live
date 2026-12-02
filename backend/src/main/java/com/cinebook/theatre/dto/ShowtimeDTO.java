package com.cinebook.theatre.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public class ShowtimeDTO {

    private Integer showtimeId;
    private Integer movieId;
    private String movieSlug;
    private String movieName;
    private LocalDate showDate;
    private LocalTime showTime;

    public ShowtimeDTO() {
    }

    public ShowtimeDTO(Integer showtimeId, Integer movieId, String movieSlug, String movieName,
                        LocalDate showDate, LocalTime showTime) {
        this.showtimeId = showtimeId;
        this.movieId = movieId;
        this.movieSlug = movieSlug;
        this.movieName = movieName;
        this.showDate = showDate;
        this.showTime = showTime;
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

    public String getMovieSlug() {
        return movieSlug;
    }

    public void setMovieSlug(String movieSlug) {
        this.movieSlug = movieSlug;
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

    public LocalTime getShowTime() {
        return showTime;
    }

    public void setShowTime(LocalTime showTime) {
        this.showTime = showTime;
    }
}
