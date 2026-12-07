package com.cinebook.theatre.repository;

import com.cinebook.theatre.entity.BookedSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookedSeatRepository extends JpaRepository<BookedSeat, Integer> {

    List<BookedSeat> findByShowtimeId(Integer showtimeId);

    List<BookedSeat> findByShowtimeIdAndSeatLabelIn(Integer showtimeId, List<String> seatLabels);

    void deleteByBookingId(Integer bookingId);
}
