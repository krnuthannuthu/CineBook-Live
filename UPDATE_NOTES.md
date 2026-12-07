# CineBook update notes

This updated package contains targeted fixes while preserving the existing CineBook design and required REST API/database specification.

## Database-driven showtime booking + rolling 3-day date window (BookMyShow-style)
Scope: ONLY the date-selection and showtime-booking logic described below. No
colours, CSS, layout, component structure, admin dashboard, reports, auth, or
existing seat-category/price calculations were changed.

**New (additive) backend pieces** - `backend/src/main/java/com/cinebook/theatre/`:
- `entity/Movie.java`, `entity/Showtime.java`, `entity/BookedSeat.java` - new
  JPA entities. `Showtime` has a unique constraint on (MovieID, ShowDate,
  ShowTime) so restarts/concurrent requests never create duplicates.
  `BookedSeat` has a unique constraint on (ShowtimeID, SeatLabel) so a seat can
  never be double-booked for the same show.
- `repository/MovieRepository.java`, `repository/ShowtimeRepository.java`,
  `repository/BookedSeatRepository.java`
- `service/ShowtimeService.java` + `service/impl/ShowtimeServiceImpl.java` -
  seeds the 8 movies (matching `frontend/src/data/movies.js` slugs exactly),
  maintains a rolling "today + next 3 days" window of showtimes per movie
  using a predictable daily template (09:30, 12:45, 16:00, 19:15, 22:00 -
  configurable in one place), all computed in **Asia/Kolkata**. Fully
  idempotent: safe to call on every request and on every restart.
- `scheduler/DailyShowtimeScheduler.java` - re-runs that same idempotent check
  once a day (00:05 IST) so the window keeps rolling forward automatically.
  `@EnableScheduling` was added to `TheatreBookingApplication.java`.
- `controller/MovieController.java` (`GET /api/v1/movies`,
  `GET /api/v1/booking-window`) and `controller/ShowtimeController.java`
  (`GET /api/v1/showtimes?movieSlug=&date=`,
  `GET /api/v1/showtimes/{id}/seats`) - new, read-only endpoints.

**Modified (additive only) backend pieces:**
- `entity/TheatreBooking.java` / `dto/TheatreBookingDTO.java` gained two
  nullable fields: `showtimeId` and `seatNumbers`. Existing columns, existing
  rows, and any request that omits these fields behave exactly as before.
- `service/impl/TheatreServiceImpl.createBooking()` now: (1) always rejects a
  `showDate` outside today..+3 days (Asia/Kolkata) server-side; (2) when a
  `showtimeId` is supplied, re-validates it against the database (active,
  within the window, not already started) and derives movie name/date/time
  from that record rather than trusting client strings; (3) when specific
  `seatNumbers` are supplied, locks them atomically against `BookedSeats`,
  rejecting the request if any seat is already taken. The original
  manual-seat-count path (no `showtimeId`) is untouched. `cancelBooking()`
  now also frees any seats held by the cancelled booking.

**Frontend changes** - only the customer booking page and its seat widget:
- `src/utils/dateWindow.js` (new) - computes "today" and the "+3 days" max
  date in Asia/Kolkata for the date picker's `min`/`max`, independent of the
  visitor's own device timezone.
- `src/services/showtimeService.js` (new) - thin wrappers for the 3 new GET
  endpoints above. `src/services/bookingService.js` (the mandatory booking
  CRUD endpoints) is unchanged.
- `src/pages/MovieBooking.jsx` - the hardcoded 14-slot hourly `TIME_SLOTS`
  dropdown is gone. Selecting a movie/date now fetches real showtimes from the
  database; selecting a showtime fetches that showtime's own seat map. Movie
  or date changes clear the previously selected showtime and seats. If no
  showtimes exist for a movie/date, the page shows "No shows available for
  this movie on the selected date." Markup/classes/styling are unchanged.
- `src/components/SeatSelector.jsx` / `.css` - gained an optional
  `bookedSeats` prop so seats already taken **for the currently selected
  showtime** render disabled/greyed using the existing colour variables (no
  new colours introduced). Manual "Enter Number" mode is capped to the
  showtime's remaining capacity.

Not touched: `src/pages/AdminDashboard.jsx`, `src/components/BookingFormModal.jsx`
(admin booking edit keeps its own independent free-text time list, as before),
`src/pages/Home.jsx`, `src/pages/Reports.jsx`, navigation, auth, pricing config,
seat categories, and all CSS/colour theme files.

## Fixes included
- Show-time dropdowns now include the requested daytime/evening options plus 07:30 PM.
- The booking and edit forms display 12-hour times but submit canonical 24-hour `HH:mm` values to the API.
- Backend validation accepts zero-padded 12-hour values such as `01:00 PM` as well as 24-hour values, including existing saved values.
- Date fields use the browser's native calendar picker and prevent selecting dates before the computer's local current date.
- The duplicate homepage hero heading/subtitle was removed from the SVG background. The visible copy is rendered once by React, with responsive text-left/artwork-right styling.

## Colour theme update: deep emerald teal + ivory + champagne gold
This was a **colour-only** transformation to match a new reference screenshot
(deep teal replacing the previous ivory/champagne-only look). No React logic,
API calls, routing, seat-selection logic, booking calculations, backend code,
or database schema were touched.

What changed:
- **`src/styles/global.css`**: the `:root` palette was rebuilt with three
  colour families - warm ivory/cream backgrounds, a champagne-gold family
  (now 4 tones: primary/light/amber/dark, up from 3), and a **new deep
  emerald teal family** (`--cb-teal`, `--cb-teal-dark`, `--cb-teal-accent`).
  As before, every component already paints itself from these `--cb-*`
  tokens, so most of the app re-themed by repointing values in one place.
- **Teal was applied exactly where the reference uses it** - prominent
  section headers and navigation highlights - via a few new, narrowly-scoped
  rules that needed no JSX changes:
  - The navbar's active link is now a filled teal pill (`.navbar-link.active`)
    instead of a plain underline.
  - The Booking, Admin, and Reports pages' section headings (e.g. "Book Your
    Tickets", "Admin Dashboard") get a teal gradient bar, via
    `.booking-page .section-title` / `.admin-page .section-title` /
    `.reports-page .section-title` descendant selectors - the Home page's
    "Now Showing" / "Quick Links" headings are deliberately left on the
    plain dark-text + gold-underline style, matching the reference exactly.
  - The booking table's header row (`thead`) is now teal with cream text
    ("teal table header", used by both Admin and Reports since they share
    the one `BookingTable` component).
  - The Reports page's Date/Movie/Customer tab selector uses teal for its
    active state (a navigation-style control), and the revenue bar chart's
    bars are teal.
  - Only the "Just a Click Away!" span inside the hero heading was
    re-coloured to teal - done via a `.hero-title .gold-text` selector
    scoped to the hero only, so the shared `.gold-text` utility class used
    elsewhere (ratings, currency amounts) correctly stays gold.
- **Icons and the confirmation-page background SVG**: these bake colour
  directly into the SVG file rather than CSS, so each icon's stroke and the
  confirmation background's rings/confetti were recoloured by hand (one
  ring pair recoloured teal, the rest gold) to match. The **logo and
  favicon were left untouched**, per the standing instruction to preserve
  the existing logo.
- **Decorative teal/gold accents**: the reference's illustrated teal/gold
  ribbon artwork is a bespoke graphic; reproducing it pixel-for-pixel would
  mean adding new decorative SVG/JSX elements, which is outside a
  colour-only change. As a colour-only nod to it, the navbar and footer
  edges now carry a thin teal-to-gold gradient line instead of a plain
  border. Happy to add fuller wave/ribbon artwork as a follow-up if wanted
  - that would be a design addition rather than a colour change.
- Dead, unused assets (the original fictional SVG posters and an unused
  hero/auditorium background, all superseded earlier by the real movie
  poster photos and photo hero banner) were left untouched since they have
  no visual effect either way.

## Run
Follow the existing root README and backend/frontend README files. Configure MySQL, start the Spring Boot backend, then run `npm install` and `npm run dev` in the frontend folder.

Note: this sandbox has no access to the npm registry, so `npm install` /
`npm run build` could not actually be executed here. Every `.jsx`/`.js` file
was syntax-checked, the full import graph was bundled successfully with
esbuild, `global.css` itself was validated by esbuild's CSS parser, and every
SVG asset was re-validated as well-formed XML - but please run `npm run
build` locally as the real verification step, per the request.
