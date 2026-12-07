# CineBook Frontend (React + Vite)

Premium black-and-gold theatre ticket booking UI, built with React 18 and
Vite 5, consuming the Spring Boot backend in `/backend`.

## Requirements
- Node.js 18+ and npm
- The backend running on http://localhost:8080 (see `/backend/README.md`)

## Setup
```
cd frontend
npm install
npm run dev
```
Open the URL Vite prints (default **http://localhost:5173**).

The dev server proxies `/api/*` requests to `http://localhost:8080` (see
`vite.config.js`), so no CORS configuration is needed in development as long
as both servers are running. `.env` sets `VITE_API_BASE_URL=/api`; change it
to a full URL (e.g. `http://localhost:8080/api`) if you serve the built
frontend separately from the backend.

## Build for production
```
npm run build
```
Outputs static files to `dist/`, which you can serve with any static file
host (or Spring Boot itself, by copying `dist/` into the backend's
`src/main/resources/static`).

## Structure
```
public/
  logo/        CineBook logo + favicon (SVG)
  posters/     8 original demo movie posters (SVG)
  banners/     Homepage hero banner (SVG)
  backgrounds/ Cinema auditorium & confirmation page backgrounds (SVG)
  icons/       UI icon set (SVG)
src/
  components/  Navbar, Footer, MovieCard, SeatSelector, BookingTable,
               BookingFormModal, BookingDetailModal, StatCard, Toast, etc.
  pages/       Home, MovieBooking, AdminDashboard, Reports,
               BookingConfirmation, NotFound
  services/    api.js (fetch wrapper), bookingService.js (maps 1:1 to the
               8 mandatory REST endpoints)
  data/        movies.js - DEMO movie catalog (poster/genre/rating only;
               never used as a substitute for real booking data)
  styles/      global.css (black & gold design tokens)
```

## Why SVG assets instead of raster images?
All visual assets (logo, favicon, posters, banners, backgrounds, icons) are
original, hand-built SVG vector graphics rather than photographs or raster
art. This avoids any copyright risk from real movie posters (per the brief's
explicit instruction not to use copyrighted artwork) and keeps the whole
asset set lightweight, local, and dependency-free. They render as ordinary
images via `<img src="...svg">` and scale perfectly on any screen.

## A note on verification
This frontend's source was hand-written, and every JS/JSX file was
syntax-checked and the whole module graph (all relative imports across every
page/component) was successfully bundled with esbuild, and every SVG asset
was validated as well-formed. However `npm install` / `npm run build` /
`npm run dev` were **not** actually executed in the environment that
generated this project, because it has no network access to the npm
registry. Please run `npm install && npm run dev` locally as the first real
end-to-end check.
