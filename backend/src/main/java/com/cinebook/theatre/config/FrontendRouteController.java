package com.cinebook.theatre.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Forwards React Router page URLs to the Vite-built index.html. */
@Controller
public class FrontendRouteController {
    @GetMapping({"/booking", "/booking/{movieSlug}", "/admin", "/reports", "/confirmation/{bookingId}"})
    public String forwardToFrontend() {
        return "forward:/index.html";
    }
}
