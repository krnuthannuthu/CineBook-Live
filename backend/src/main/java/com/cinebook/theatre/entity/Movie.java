package com.cinebook.theatre.entity;

import jakarta.persistence.*;

/**
 * Lightweight, additive entity used ONLY to drive the database-backed
 * showtime schedule (booking-logic change requested on top of CineBook).
 *
 * This does NOT replace or duplicate the frontend's demo movie catalog
 * (frontend/src/data/movies.js), which still owns posters, genres, ratings
 * and synopsis text for display. "slug" here is kept identical to the
 * frontend's slug values purely so the two can be matched up when the
 * booking page asks the backend "what showtimes exist for this movie".
 */
@Entity
@Table(name = "Movies")
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MovieID")
    private Integer movieId;

    @Column(name = "Slug", length = 100, nullable = false, unique = true)
    private String slug;

    @Column(name = "Name", length = 100, nullable = false)
    private String name;

    @Column(name = "Active", nullable = false)
    private boolean active = true;

    public Movie() {
    }

    public Movie(String slug, String name, boolean active) {
        this.slug = slug;
        this.name = name;
        this.active = active;
    }

    public Integer getMovieId() {
        return movieId;
    }

    public void setMovieId(Integer movieId) {
        this.movieId = movieId;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
