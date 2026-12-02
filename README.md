# EventHive — Event Management & Ticket Booking API

EventHive is a RESTful backend API for an event management and ticket booking platform. It allows organizers to create and manage events, while attendees can browse events, book tickets, view their bookings, and cancel reservations.

The API is built with Node.js, Express, TypeScript, and PostgreSQL, with JWT-based authentication and role-based authorization.

## Live Deployment

**Base URL:** `https://eventhive-bhi4.onrender.com/`

**API Base Path:** `/api/v1`

## Features

- User registration and login with encrypted passwords.
- JWT-based authentication.
- Role-based authorization for attendees and organizers.
- Event creation, retrieval, updating, and deletion.
- Event ownership verification.
- Ticket booking and cancellation.
- Automatic seat availability management.
- Prevention of organizers booking their own events.
- PostgreSQL transactions for consistent booking operations.
- Centralized error handling and validation.

## Technologies Used

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL (Neon)
- **Authentication:** JSON Web Token (JWT)
- **Password Hashing:** bcryptjs
- **Database Client:** node-postgres (`pg`)
- **Deployment:** Render

## Installation & Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL database (or a Neon database)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/segfaulted11/EventHive.git
```

### 2. Navigate to the project directory

```bash
cd eventhive
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

Add the following variables:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET_TOKEN=your_jwt_secret
PORT=5000
```

See `.env.example` for the required environment variable structure.

### 5. Run the development server

```bash
npm run dev
```

### 6. Build the project

```bash
npm run build
```

### 7. Start the production server

```bash
npm start
```

The server will run on the configured port.

## Environment Variables

Create a `.env.example` file in the root directory:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET_TOKEN=your_jwt_secret
PORT=5000
```

**Important:** Never commit your actual `.env` file or expose your database credentials and JWT secret in a public repository.

## API Documentation

All API endpoints are prefixed with:

```text
/api/v1
```

### Authentication

Authentication endpoints are public and do not require a JWT token.

#### 1. Register a new user

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/signup`
- **Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The role can be `attendee` or `organizer`.

**Success Response:** `201 Created`

#### 2. Login

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/login`
- **Access:** Public

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response:** `200 OK`

Returns an authentication token and user information.

The returned JWT must be included in the Authorization header when accessing protected endpoints.

---

### Events

Event creation, updating, and deletion require an authenticated organizer.

#### 3. Create an event

- **Method:** `POST`
- **Endpoint:** `/api/v1/events`
- **Access:** Organizer only

**Headers:**

```text
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

```json
{
  "title": "Tech Conference 2026",
  "description": "A technology conference for developers.",
  "category": "Technology",
  "date": "2026-12-20T10:00:00",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

**Success Response:** `201 Created`

The organizer ID is extracted from the authenticated JWT, not from the request body.

#### 4. Get all events

- **Method:** `GET`
- **Endpoint:** `/api/v1/events`
- **Access:** Public

Retrieves all available events.

**Success Response:** `200 OK`

#### 5. Get a single event

- **Method:** `GET`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Public

Example:

```text
GET /api/v1/events/1
```

Retrieves the details of a specific event.

**Success Response:** `200 OK`

#### 6. Update an event

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event owner (Organizer)

**Headers:**

```text
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

Send only the fields that need to be updated.

```json
{
  "title": "Updated Tech Conference",
  "price": 600,
  "total_seats": 120
}
```

**Success Response:** `200 OK`

An organizer can only update events they own. The total seat capacity cannot be reduced below the number of already booked tickets.

#### 7. Delete an event

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event owner (Organizer)

**Headers:**

```text
Authorization: Bearer <JWT_TOKEN>
```

**Success Response:** `200 OK`

An event cannot be deleted if it has confirmed bookings.

---

### Bookings

Booking endpoints require authentication. Attendees can book tickets, view their own bookings, and cancel their reservations.

#### 8. Book tickets

- **Method:** `POST`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Attendee only

**Headers:**

```text
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success Response:** `201 Created`

The API automatically calculates the total price and updates the event's available seat count.

Organizers cannot book their own events, and bookings cannot be made for past events or events with insufficient seats.

#### 9. Get user bookings

- **Method:** `GET`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Attendee only

**Headers:**

```text
Authorization: Bearer <JWT_TOKEN>
```

**Success Response:** `200 OK`

Returns the bookings belonging to the authenticated attendee.

The attendee ID is extracted from the JWT, so users cannot retrieve another user's bookings by changing request parameters.

#### 10. Cancel a booking

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/bookings/:id/cancel`
- **Access:** Booking owner (Attendee)

**Headers:**

```text
Authorization: Bearer <JWT_TOKEN>
```

Example:

```text
PATCH /api/v1/bookings/1/cancel
```

**Success Response:** `200 OK`

Cancels the booking and restores the corresponding number of available seats.

A booking cannot be cancelled after its event has started or if it has already been cancelled.

---

## API Endpoint Summary

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/events` | Organizer |
| GET | `/api/v1/events` | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | Organizer / Owner |
| DELETE | `/api/v1/events/:id` | Organizer / Owner |
| POST | `/api/v1/bookings` | Attendee |
| GET | `/api/v1/bookings` | Attendee |
| PATCH | `/api/v1/bookings/:id/cancel` | Attendee / Owner |

## Authentication

EventHive uses JSON Web Tokens (JWT) to authenticate users.

After successfully logging in, the API returns an access token.

Include this token in the Authorization header of protected requests:

```text
Authorization: Bearer <JWT_TOKEN>
```

### User Roles

- **Attendee:** Can browse events, book tickets, view personal bookings, and cancel bookings.
- **Organizer:** Can create events, view events, and update or delete their own events.

Role-based authorization middleware restricts access to protected resources.

## Error Handling

The API uses centralized error handling and returns consistent JSON error responses.

**Example validation error:**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Tickets booked must be a positive integer"
    }
  ]
}
```

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Validation error or invalid request |
| 401 | Unauthorized or invalid authentication token |
| 403 | Forbidden — insufficient permissions |
| 404 | Requested resource not found |
| 409 | Conflict, such as duplicate email or already-cancelled booking |
| 500 | Internal server error |

## Database & Data Integrity

The application uses PostgreSQL to store users, events, and bookings.

Database transactions are used during booking, cancellation, event updates, and deletion to maintain data consistency.

Event seat availability is automatically adjusted when tickets are booked or cancelled.

## Deployment

The backend is deployed on **Render**, while the PostgreSQL database is hosted on **Neon**.

**Live API:** `https://eventhive-bhi4.onrender.com/`

---

**Developed as an EventHive backend project.**
