package com.cinebook.theatre.dto;

public class MovieDTO {

    private Integer movieId;
    private String slug;
    private String name;
    private boolean active;

    public MovieDTO() {
    }

    public MovieDTO(Integer movieId, String slug, String name, boolean active) {
        this.movieId = movieId;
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
