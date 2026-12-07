# CineBook on Railway (single web service + MySQL)

This deployment uses Railway only. The Dockerfile at the repository root builds the Vite frontend, copies it into Spring Boot static resources, and runs one Spring Boot web service. The same Railway domain serves the website and `/api` endpoints. MySQL remains a separate Railway database service in the same Railway project.

## Railway web service settings
- Source: this GitHub repository
- Builder: Dockerfile (automatic detection)
- Root Directory: `/` (repository root; leave blank if Railway treats blank as root)

## Backend service variables
Add Railway variable references from the MySQL service for:
- `MYSQLHOST` -> MySQL `MYSQLHOST`
- `MYSQLPORT` -> MySQL `MYSQLPORT`
- `MYSQLUSER` -> MySQL `MYSQLUSER`
- `MYSQLPASSWORD` -> MySQL `MYSQLPASSWORD`

Also set `MYSQLDATABASE` only if your database name is `theatre_booking_db`; the current application.properties uses that fixed database name in its JDBC URL. Confirm the actual Railway database name before deploying. Railway provides `PORT` automatically.

The frontend calls `/api` on the same domain; do not set `VITE_API_BASE_URL` for this combined deployment.

## Database initialization
The app expects a database named `theatre_booking_db`. If Railway's generated database name differs, update the JDBC URL in `backend/src/main/resources/application.properties` to use `${MYSQLDATABASE}` instead of the hard-coded database name, then commit that change. Review `database/theatre_booking_db.sql` before running it: it drops and recreates `TheatreBookings`, so do not run it against data you need to keep.

## Deploy
After pushing these files to GitHub, add a new Railway service from the same repository. Keep the MySQL service already created. Wait for the Docker build and deployment to finish, then generate a public domain in the web service's Networking settings.
