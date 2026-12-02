# CineBook REST API Documentation

Base URL: `http://localhost:8080/api/v1/theatre-bookings`

All endpoints, paths, HTTP verbs and status codes below match the lecturer's
specification exactly. No endpoint has been renamed, removed, or had its
status code changed.

## Data model: TheatreBookingDTO

```json
{
  "bookingId": 1,
  "customerName": "Nuthan Kumar",
  "movieName": "The Last Kingdom",
  "showDate": "2026-12-05",
  "showTime": "07:00 PM",
  "seatsBooked": 2,
  "totalAmount": 400.00
}
```

- `bookingId`: integer, auto-generated, read-only (omit or ignore on create).
- `customerName`, `movieName`: required strings, max 100 chars.
- `showDate`: required, `YYYY-MM-DD`.
- `showTime`: required, max 20 chars, free text (e.g. `"07:00 PM"` or `"19:00"`).
- `seatsBooked`: required integer, must be `> 0`.
- `totalAmount`: **read-only / server-calculated**. Always `seatsBooked x UnitPrice`,
  where `UnitPrice` comes from the backend's `application.properties`
  (`cinebook.ticket.unit-price`), never from the client payload.

---

## 1. BookingAdd
**POST** `/api/v1/theatre-bookings` &rarr; **201 Created**

Request body: `TheatreBookingDTO` (without `bookingId`/`totalAmount`, or with
them present but ignored).

```bash
curl -X POST http://localhost:8080/api/v1/theatre-bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Nuthan Kumar",
    "movieName": "The Last Kingdom",
    "showDate": "2026-12-05",
    "showTime": "07:00 PM",
    "seatsBooked": 2
  }'
```

Response: `201` with the created `TheatreBookingDTO`, including `bookingId`
and the server-calculated `totalAmount`.

Error cases: `400 Bad Request` if `seatsBooked <= 0`, `showTime` is not a
valid time string, or any required field is missing/blank.

---

## 2. BookingDisplay
**GET** `/api/v1/theatre-bookings` &rarr; **200 OK**

Returns `List<TheatreBookingDTO>` - every booking currently in the database
(empty array `[]` on a fresh database).

```bash
curl http://localhost:8080/api/v1/theatre-bookings
```

---

## 3. BookingGetById
**GET** `/api/v1/theatre-bookings/{id}` &rarr; **200 OK**

```bash
curl http://localhost:8080/api/v1/theatre-bookings/1
```

Error case: `404 Not Found` if no booking exists with that id.

---

## 4. BookingUpdate
**PUT** `/api/v1/theatre-bookings/{id}` &rarr; **200 OK**

```bash
curl -X PUT http://localhost:8080/api/v1/theatre-bookings/1 \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Nuthan Kumar",
    "movieName": "The Last Kingdom",
    "showDate": "2026-12-06",
    "showTime": "09:30 PM",
    "seatsBooked": 3
  }'
```

`totalAmount` is recalculated server-side from the new `seatsBooked`.
Error cases: `404 Not Found` (bad id), `400 Bad Request` (invalid body).

---

## 5. BookingCancel
**DELETE** `/api/v1/theatre-bookings/{id}` &rarr; **204 No Content**

```bash
curl -X DELETE http://localhost:8080/api/v1/theatre-bookings/1
```

Error case: `404 Not Found` if no booking exists with that id.

---

## 6. Report: Date
**GET** `/api/v1/theatre-bookings/reports/date?showDate=YYYY-MM-DD` &rarr; **200 OK**

```bash
curl "http://localhost:8080/api/v1/theatre-bookings/reports/date?showDate=2026-12-05"
```

Uses `TheatreRepository.findByShowDate(LocalDate)`. Returns `[]` if no
bookings match that date.

---

## 7. Report: Movie
**GET** `/api/v1/theatre-bookings/reports/movie?movieName=MovieName` &rarr; **200 OK**

```bash
curl "http://localhost:8080/api/v1/theatre-bookings/reports/movie?movieName=The%20Last%20Kingdom"
```

Uses `TheatreRepository.findByMovieNameIgnoreCase(String)` - case-insensitive.

---

## 8. Report: Customer
**GET** `/api/v1/theatre-bookings/reports/customer?customerName=CustomerName` &rarr; **200 OK**

```bash
curl "http://localhost:8080/api/v1/theatre-bookings/reports/customer?customerName=Nuthan%20Kumar"
```

Uses `TheatreRepository.findByCustomerNameIgnoreCase(String)` - case-insensitive.

---

## Error response shape

All error responses (400, 404, 500) share one JSON shape, produced by
`GlobalExceptionHandler`:

```json
{
  "timestamp": "2026-12-01T10:15:30",
  "status": 400,
  "error": "Validation Failed",
  "message": "One or more fields are invalid",
  "path": "/api/v1/theatre-bookings",
  "details": ["SeatsBooked must be greater than zero"]
}
```
