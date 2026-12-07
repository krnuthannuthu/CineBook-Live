package com.cinebook.theatre.scheduler;

import com.cinebook.theatre.service.ShowtimeService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Keeps the rolling 3-day showtime window topped up every day without any
 * manual intervention. ShowtimeServiceImpl already seeds/ensures the window
 * once at startup (@PostConstruct); this scheduler re-runs the same
 * idempotent check once a day (just after midnight, Asia/Kolkata) so that as
 * "today" rolls forward, a new 4th day is always populated and nothing is
 * ever duplicated.
 */
@Component
public class DailyShowtimeScheduler {

    private final ShowtimeService showtimeService;

    public DailyShowtimeScheduler(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    // Runs at 00:05 Asia/Kolkata every day.
    @Scheduled(cron = "0 5 0 * * *", zone = "Asia/Kolkata")
    public void refreshRollingWindow() {
        showtimeService.ensureRollingWindow();
    }
}
