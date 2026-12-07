package com.cinebook.theatre.dto;

import java.util.List;

public class SeatMapDTO {

    private Integer showtimeId;
    private List<String> rows;
    private int seatsPerRow;
    private List<String> bookedSeats;

    public SeatMapDTO() {
    }

    public SeatMapDTO(Integer showtimeId, List<String> rows, int seatsPerRow, List<String> bookedSeats) {
        this.showtimeId = showtimeId;
        this.rows = rows;
        this.seatsPerRow = seatsPerRow;
        this.bookedSeats = bookedSeats;
    }

    public Integer getShowtimeId() {
        return showtimeId;
    }

    public void setShowtimeId(Integer showtimeId) {
        this.showtimeId = showtimeId;
    }

    public List<String> getRows() {
        return rows;
    }

    public void setRows(List<String> rows) {
        this.rows = rows;
    }

    public int getSeatsPerRow() {
        return seatsPerRow;
    }

    public void setSeatsPerRow(int seatsPerRow) {
        this.seatsPerRow = seatsPerRow;
    }

    public List<String> getBookedSeats() {
        return bookedSeats;
    }

    public void setBookedSeats(List<String> bookedSeats) {
        this.bookedSeats = bookedSeats;
    }
}
