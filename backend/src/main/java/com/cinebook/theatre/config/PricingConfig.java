package com.cinebook.theatre.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Holds the configurable ticket UnitPrice read from application.properties
 * (cinebook.ticket.unit-price). This keeps UnitPrice OUT of the TheatreBookings
 * table (per spec section 2) while still letting TotalAmount be calculated as
 * SeatsBooked x UnitPrice.
 */
@Component
public class PricingConfig {

    @Value("${cinebook.ticket.unit-price:200.00}")
    private BigDecimal unitPrice;

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }
}
