# CineBook - Project Architecture

## Overview
CineBook is a 3-tier Theatre Ticket Booking Management System:

```
┌─────────────────────┐      HTTPS/JSON       ┌──────────────────────┐      JDBC      ┌───────────────┐
│   React + Vite SPA  │ ───────────────────▶  │  Spring Boot REST API │ ─────────────▶ │  MySQL 8      │
│  (frontend/, :5173)  │ ◀───────────────────  │   (backend/, :8080)   │ ◀───────────── │ theatre_booking│
└─────────────────────┘                       └──────────────────────┘                │     _db       │
                                                                                        └───────────────┘
```

## Backend layering (matches the lecturer's 4-layer spec)

| Spec layer | Package | Responsibility |
|---|---|---|
| Layer 4 - Database | `database/theatre_booking_db.sql` | MySQL schema: the single `TheatreBookings` table |
| Layer 3 - Persistence | `entity`, `repository` | `TheatreBooking` JPA entity + `TheatreRepository` (JpaRepository + 3 custom finders) |
| Layer 2 - Business Logic | `service`, `service.impl`, `config.PricingConfig` | Validation (seats > 0, show time format), TotalAmount calculation, UnitPrice configuration |
| Layer 1 - Presentation | `controller`, `dto`, `exception` | `TheatreBookingController` (8 mandatory REST endpoints), DTO mapping, centralized error handling |

`config.CorsConfig` is a cross-cutting concern (not one of the 4 spec layers)
that allows the Vite dev server to call the API during local development.

## Why UnitPrice is not a database column
The spec explicitly says "Do not add UnitPrice as a mandatory database
column. Keep it configurable in application settings." `PricingConfig` reads
`cinebook.ticket.unit-price` from `application.properties` via `@Value`, and
`TheatreServiceImpl` uses it purely in memory to compute `TotalAmount` before
persisting a booking. The `TheatreBookings` table therefore has exactly the 7
mandated columns - no more, no less.

## Frontend architecture

- **Pages** (`src/pages`) correspond 1:1 to the 5 screens in the brief: Home,
  MovieBooking, AdminDashboard, Reports, BookingConfirmation (plus a 404 page).
- **Components** (`src/components`) are presentational/reusable pieces shared
  across pages: Navbar, Footer, MovieCard, SeatSelector (interactive seat
  picker - an optional extra per spec section 6), BookingTable,
  BookingFormModal (edit), BookingDetailModal (view), StatCard, Toast,
  LoadingSpinner, ErrorState.
- **Services** (`src/services`) isolate all backend calls: `api.js` is a thin
  fetch wrapper, `bookingService.js` maps one function to each of the 8
  mandatory endpoints with no changes to path, verb, or payload shape.
- **Data** (`src/data/movies.js`) holds ONLY frontend display metadata for the
  8 demo movies (poster path, genre, a demo rating). It is never used as a
  stand-in for booking data - every number shown on the Admin Dashboard and
  Reports pages comes from a live call to the backend.

## Optional extra: interactive seat selection
Section 6 of the brief allows extra features as long as they don't require
new mandatory tables or change the required workflow. The seat grid in
`SeatSelector.jsx` is purely a frontend convenience: picking seats there just
sets the same `seatsBooked` integer that a manual "enter number of seats"
field would, so it has zero effect on the booking payload shape sent to the
backend, and the booking flow works identically (and fully) if seat-picking
is skipped.

## Request flow example: creating a booking

1. User fills out the Booking page form (or picks seats visually) and clicks
   "Confirm Booking".
2. `MovieBooking.jsx` builds a `TheatreBookingDTO`-shaped object and calls
   `bookingService.createBooking(dto)`.
3. `api.js` sends `POST /api/v1/theatre-bookings`.
4. `TheatreBookingController.addBooking` validates with `@Valid`, delegates to
   `TheatreServiceImpl.createBooking`.
5. The service checks `seatsBooked > 0` and the show-time format, computes
   `TotalAmount = seatsBooked x UnitPrice`, saves via `TheatreRepository`, and
   returns the saved row as a DTO.
6. The controller returns `201 Created` with the DTO (now including a real
   `bookingId` and server-calculated `totalAmount`).
7. The frontend navigates to `/confirmation/{bookingId}`, which re-fetches the
   booking via `GET /api/v1/theatre-bookings/{id}` to display it (so the
   confirmation page always reflects what's actually in the database, not
   just what was sent).
