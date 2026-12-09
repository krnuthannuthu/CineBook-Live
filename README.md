# CineBook - Theatre Ticket Booking Management System

A premium, black-and-gold themed full-stack theatre ticket booking app, built
for academic demonstration against a lecturer-supplied REST API specification.

**Stack:** React + Vite (frontend) · Spring Boot + Spring Data JPA (backend) ·
MySQL (database) · Maven (backend build tool)

```
CineBook_Complete_Project/
├── backend/            Spring Boot REST API (Eclipse / Maven)
├── frontend/           React + Vite SPA (VS Code / npm)
├── database/           MySQL schema + optional demo seed data
├── documentation/       Architecture, API reference, setup guide
└── README.md            You are here
```

## Quick start
1. **Database:** run `database/theatre_booking_db.sql` in MySQL (optionally
   `database/demo_data.sql` for sample rows).
2. **Backend:** open `backend/` in Eclipse as a Maven project, update
   `application.properties` with your MySQL credentials, run
   `TheatreBookingApplication.java`. Starts on `http://localhost:8080`.
3. **Frontend:** open `frontend/` in VS Code, run `npm install && npm run dev`.
   Starts on `http://localhost:5173`.

Full step-by-step instructions, troubleshooting, and screenshots-in-words are
in **`documentation/Setup_Guide.md`**.

## What's mandatory vs. extra
Everything in section 2 of the original brief (the `TheatreBookings` table,
`TheatreRepository`'s 3 custom finder methods, the 8 REST endpoints with their
exact paths/verbs/status codes, and the seats>0 / show-time / TotalAmount
business rules) is implemented exactly as specified - see
`documentation/API_Documentation.md`.

Everything else (interactive seat picker, toast notifications, charts on the
Reports page, the specific black-and-gold visual design, demo movie posters)
is additive, per section 6 of the brief: none of it changes the mandatory
schema, endpoints, or payload shapes, and the required booking workflow (add,
view, update, cancel, 3 reports) works fully without any of it.

## Demo data vs. real data
`database/demo_data.sql` is optional, clearly-labeled sample data for seeing
the UI populated immediately. `frontend/src/data/movies.js` holds only
display metadata for the 8 demo movies (poster, genre, a demo rating) - it is
never used as a substitute for real bookings. Every number on the Admin
Dashboard and Reports pages (total bookings, revenue, seats, report results)
is computed live from whatever is actually in the `TheatreBookings` table,
including correctly showing all-zero stats against a freshly created, empty
database.

## Visual assets
The logo, favicon, hero banner, 8 movie posters, cinema/confirmation
backgrounds, and icon set are all original, hand-built SVG vector graphics
(not photos or copyrighted movie artwork), stored locally under
`frontend/public/` and referenced with local paths - no external image URLs,
no empty/broken image folders.

## Important - what was and wasn't verified
This project was generated and hand-reviewed in a sandboxed environment with
**no internet access, no Maven, and no MySQL instance**. Concretely:

- Every backend `.java` file was written carefully against the spec and
  cross-checked by hand, but **`mvn compile` / `mvn test` were not run**
  (no Maven binary and no cached dependencies were available).
- Every frontend `.js`/`.jsx` file passed an `esbuild` syntax check, and the
  entire import graph (every page and component, all relative imports)
  **successfully bundled end-to-end** with esbuild. However, **`npm install`,
  `npm run dev`, and `npm run build` were not run** (no access to the npm
  registry in that environment).
- Every generated SVG asset was validated as well-formed XML.
- No live MySQL database, Spring Boot server, or browser was available to
  click through the actual running application.

**Please treat your first `mvn spring-boot:run` and `npm run dev` on your own
machine as the real first build/run of this project**, and report back
anything that needs fixing - the code was written to be correct, but "written
carefully" is not the same guarantee as "compiled and tested," and this
README would rather say that plainly than claim a test that didn't happen.


## Railway-only deployment
For a single-platform deployment, see `RAILWAY_DEPLOYMENT.md`. The root `Dockerfile` builds the React frontend and packages it into Spring Boot, so one Railway web service serves both the website and API. Keep MySQL as a separate Railway database service in the same Railway project.


#Demo link
[demolink](https://cinebook-live-production.up.railway.app/)

## Project Screenshots

### Home Page
![Home-page](home-page1.png)

### Home Page
![Home-page](home-page2.png)

### Home Page
![Home-page](home-page3.png)

### booking-page
![booking-page](booking-page1.png)


### booking-page
![booking-page](booking-page2.png)

### admin-page
![admin-page](admin-page.png)
