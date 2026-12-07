package com.cinebook.theatre.dto;

import java.time.LocalDate;
import java.util.List;

/** Backend-computed source of truth for the rolling 3-day booking window (Asia/Kolkata). */
public class BookingWindowDTO {

    private LocalDate today;
    private LocalDate maxDate;
    private List<LocalDate> allowedDates;

    public BookingWindowDTO() {
    }

    public BookingWindowDTO(LocalDate today, LocalDate maxDate, List<LocalDate> allowedDates) {
        this.today = today;
        this.maxDate = maxDate;
        this.allowedDates = allowedDates;
    }

    public LocalDate getToday() {
        return today;
    }

    public void setToday(LocalDate today) {
        this.today = today;
    }

    public LocalDate getMaxDate() {
        return maxDate;
    }

    public void setMaxDate(LocalDate maxDate) {
        this.maxDate = maxDate;
    }

    public List<LocalDate> getAllowedDates() {
        return allowedDates;
    }

    public void setAllowedDates(List<LocalDate> allowedDates) {
        this.allowedDates = allowedDates;
    }
}
