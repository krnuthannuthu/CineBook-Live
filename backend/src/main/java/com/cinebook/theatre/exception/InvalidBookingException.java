package com.cinebook.theatre.exception;

/** Thrown for business-rule violations: seats <= 0, bad show time format, etc. */
public class InvalidBookingException extends RuntimeException {
    public InvalidBookingException(String message) {
        super(message);
    }
}
