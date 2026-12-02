package com.cinebook.theatre.repository;

import com.cinebook.theatre.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Integer> {

    Optional<Movie> findBySlug(String slug);

    List<Movie> findByActiveTrue();

    boolean existsBySlug(String slug);
}
