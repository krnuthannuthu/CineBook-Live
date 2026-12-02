package com.cinebook.theatre.exception;

/** Thrown when a booking id looked up via GET/PUT/DELETE does not exist. */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
