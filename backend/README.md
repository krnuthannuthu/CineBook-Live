# CineBook Backend (Spring Boot)

REST API for the CineBook Theatre Ticket Booking Management System, implementing
the lecturer's specification exactly (see `/documentation/API_Documentation.md`
at the project root for the full endpoint contract).

## Requirements
- JDK 17 or newer
- Apache Maven 3.9+ (or use Eclipse's bundled Maven)
- MySQL 8.x running locally (or reachable over the network)

## 1. Create the database
Run the schema script before starting the app:
```
mysql -u root -p < ../database/theatre_booking_db.sql
```
Optionally load demo data:
```
mysql -u root -p theatre_booking_db < ../database/demo_data.sql
```

## 2. Configure the connection
Edit `src/main/resources/application.properties` if your MySQL username,
password, host or port differ from the defaults (`root` / `root` on
`localhost:3306`).

## 3. Run it

### From Eclipse
1. `File > Import > Maven > Existing Maven Projects`, select the `backend` folder.
2. Let Eclipse resolve dependencies (requires internet access the first time,
   to download them into your local `~/.m2` repository).
3. Right-click `TheatreBookingApplication.java` > `Run As > Java Application`.

### From the command line
```
mvn spring-boot:run
```

The API starts on **http://localhost:8080**.

## 4. Verify
```
curl http://localhost:8080/api/v1/theatre-bookings
```
should return `[]` on a fresh database, or your seeded rows if you ran
`demo_data.sql`.

## Project layout
```
src/main/java/com/cinebook/theatre/
├── TheatreBookingApplication.java   Spring Boot entry point
├── entity/        TheatreBooking.java (maps to TheatreBookings table)
├── repository/    TheatreRepository.java (JpaRepository + 3 custom finders)
├── dto/           TheatreBookingDTO.java
├── service/       TheatreService.java (interface) + impl/TheatreServiceImpl.java
├── controller/    TheatreBookingController.java (all 8 mandatory endpoints)
├── exception/     ResourceNotFoundException, InvalidBookingException,
│                  ErrorResponse, GlobalExceptionHandler
└── config/        CorsConfig.java, PricingConfig.java
```

## A note on verification
This backend's source was hand-written and reviewed carefully against the
spec, but it was **not compiled or run** inside the environment that generated
it (no Maven, no internet access, no MySQL instance available there). Before
you rely on it, please run `mvn compile` and `mvn test` locally and fix
anything your specific Spring Boot/MySQL connector versions flag - that
environment has internet access to resolve Maven dependencies, which the one
that wrote this code did not.
