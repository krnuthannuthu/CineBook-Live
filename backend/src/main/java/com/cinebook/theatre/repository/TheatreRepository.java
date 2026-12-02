package com.cinebook.theatre.repository;

import com.cinebook.theatre.entity.TheatreBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Repository for TheatreBooking. Extends JpaRepository<TheatreBooking, Integer>
 * exactly as mandated, plus the three mandatory custom query methods.
 */
@Repository
public interface TheatreRepository extends JpaRepository<TheatreBooking, Integer> {

    List<TheatreBooking> findByShowDate(LocalDate showDate);

    List<TheatreBooking> findByMovieNameIgnoreCase(String movieName);

    List<TheatreBooking> findByCustomerNameIgnoreCase(String customerName);
}
