package com.cinebook.theatre.repository;

import com.cinebook.theatre.entity.Showtime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShowtimeRepository extends JpaRepository<Showtime, Integer> {

    Optional<Showtime> findByMovieIdAndShowDateAndShowTime(Integer movieId, LocalDate showDate, LocalTime showTime);

    List<Showtime> findByMovieIdAndShowDateAndActiveTrue(Integer movieId, LocalDate showDate);

    List<Showtime> findByShowDateAndActiveTrue(LocalDate showDate);
}
