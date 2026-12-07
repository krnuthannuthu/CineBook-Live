# CineBook - Step-by-Step Setup Guide

This guide takes you from the extracted ZIP to a running application, using
Eclipse for the backend, VS Code for the frontend, and MySQL for the database.

## Prerequisites
- JDK 17+ ([Eclipse Temurin](https://adoptium.net/) recommended)
- Eclipse IDE for Enterprise Java and Web Developers (has Maven built in)
- Node.js 18+ and npm ([nodejs.org](https://nodejs.org/))
- Visual Studio Code
- MySQL Server 8.x + MySQL Workbench (or the `mysql` CLI)

## Step 1 - Set up the database
1. Open MySQL Workbench (or a terminal with `mysql` on your PATH).
2. Run the schema script:
   ```
   mysql -u root -p < database/theatre_booking_db.sql
   ```
   This creates the `theatre_booking_db` database and the `TheatreBookings`
   table with the exact columns from the spec.
3. (Optional) Load sample data so the UI has something to show immediately:
   ```
   mysql -u root -p theatre_booking_db < database/demo_data.sql
   ```
   Skip this step if you'd rather start from a completely empty database -
   the application and all dashboard/report calculations work correctly
   either way.

## Step 2 - Run the backend in Eclipse
1. Open Eclipse. `File > Import... > Maven > Existing Maven Projects`.
2. Browse to the extracted `CineBook_Complete_Project/backend` folder and
   finish the import. Eclipse will download the Maven dependencies (needs
   internet access the first time).
3. Open `src/main/resources/application.properties` and update
   `spring.datasource.username` / `spring.datasource.password` if your MySQL
   credentials differ from `root` / `root`.
4. Right-click `TheatreBookingApplication.java` (in
   `src/main/java/com/cinebook/theatre`) &rarr; `Run As > Java Application`.
5. Watch the Console - you should see Spring Boot's banner and
   `Tomcat started on port(s): 8080`.
6. Sanity check in a browser or terminal:
   ```
   curl http://localhost:8080/api/v1/theatre-bookings
   ```

## Step 3 - Run the frontend in VS Code
1. Open VS Code. `File > Open Folder...`, select
   `CineBook_Complete_Project/frontend`.
2. Open a terminal in VS Code (`` Ctrl+` ``) and run:
   ```
   npm install
   npm run dev
   ```
3. Vite will print a local URL, typically **http://localhost:5173** - open it
   in your browser.
4. You should see the CineBook homepage with the black-and-gold theme, the
   hero banner, and the "Now Showing" movie grid.

## Step 4 - Try the full booking flow
1. Click "Book Tickets" on any movie, or from the navbar.
2. Fill in your name, pick a show date/time, choose seats (or enter a
   number), and click "Confirm Booking".
3. You'll land on the Booking Confirmation page with your real `bookingId`
   from the database.
4. Go to "Admin" to see it in the booking management table, with live totals
   for Total Bookings / Total Revenue / Total Seats Booked.
5. Go to "Reports" and generate a Date, Movie, or Customer report.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| Frontend shows "Could not reach the CineBook backend" | Backend isn't running on port 8080, or MySQL isn't reachable - check the Eclipse console for a stack trace. |
| `Access denied for user 'root'@'localhost'` in the backend console | Fix `spring.datasource.username`/`password` in `application.properties`. |
| `Unknown database 'theatre_booking_db'` | You skipped Step 1 - run `database/theatre_booking_db.sql`. |
| CORS error in the browser console | Make sure the frontend is actually running on port 5173 (the default Vite port), which `CorsConfig.java` allows; or add your port to `CorsConfig`. |
| `npm install` fails | Check your internet connection / npm registry access; try `npm cache clean --force` and retry. |
| Port 8080 or 5173 already in use | Stop the other process, or change `server.port` (backend) / pass `--port` to `vite` (frontend). |

## Changing the ticket price
Edit `cinebook.ticket.unit-price` in
`backend/src/main/resources/application.properties` and restart the backend.
No database migration is needed, since `UnitPrice` is intentionally not a
database column (see `Project_Architecture.md`).
