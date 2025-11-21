# Calendly - Online Meeting Scheduler

A lightweight, concurrency-safe online scheduler built with Next.js 15 App Router, Shadcn UI, Tailwind CSS, Prisma, and UTC-based time validation.

## Setup & Run

### Prerequisites

- Node.js 20+
- npm / yarn / pnpm
- A database supported by Prisma (PostgreSQL/MySQL/SQLite, etc.)

### 1. Clone the repository

```bash
git clone https://github.com/daffaazhar/calendly.git
cd calendly
```

### 2. Install dependencies

```bash
yarn install
# or
npm install
# or
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/scheduler"
JWT_SECRET="Y0urUn1qu353r3t"
```

Adjust `DATABASE_URL` to your local/test database.

### 4. Run database migrations

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 5. Start the development server

```bash
yarn dev
# or
npm run dev
# or
pnpm dev
```

The application will be available at: `http://localhost:3000`.

---

## Architecture Overview

### High-level

- **Framework**: Next.js 15 App Router (TypeScript)
- **UI**: Shadcn-style components + Tailwind CSS
- **State / Data fetching**: React Query
- **Form Validation**: Zod
- **Backend**: Next.js Route Handlers under `src/app/api/**`
- **Database**: Prisma ORM + relational DB
- **Auth**: Email/password with JWT

## API Routes

- `POST /api/auth/register`: Register organizer.
- `POST /api/auth/login`: Login organizer.
- `GET /api/settings`: Get organizer's settings.
- `PUT /api/settings`: Update organizer's settings.
- `GET /api/schedule/[slug]`: Invitee see the schedule available from an organizer.
- `GET /api/booking`: Displaying upcoming booking data on the organizer side.
- `POST /api/booking`: Invitee makes a booking.
- `POST /api/booking/[id]/reschedule`: Organizer reschedule a booking.
- `POST /api/booking/[id]/confirm`: Organizer confirm a booking.
- `POST /api/booking/[id]/cancel`: Organizer cancel a booking.

### Folder structure (simplified)

```txt
src/
  app/
    (dashboard)/
      dashboard/        # Organizer dashboard
      setting/          # Schedule & availability settings
    api/
      auth/             # Login & register routes
      booking/          # Booking creation & management
      schedule/         # Public schedule by slug
      setting/          # Organizer settings API
    auth/               # Login & register pages
    u/[slug]/           # Public booking page for invitees
  components/           # Shared and UI components
  containers/           # Page-level containers (auth, dashboard, invitee)
  hooks/                # React hooks (auth, booking, schedule, etc.)
  lib/                  # Helpers (auth, date, prisma client, http, etc.)
  schemas/              # Zod validation schemas
  types/                # Shared TypeScript types
prisma/
  schema.prisma         # Data model
  migrations/           # Database migrations
tests/
  race-test.ts          # Concurrency / race-condition test
```

### Request flow (simplified)

```txt
Invitee                    Organizer
  |                           |
  | GET /u/[slug]             |
  | -> View available slots   |
  |--- POST /api/booking ---->|
  |                           |
  |<-- Booking status/URL ----|
  |                           |
      (Organizer dashboard)
  |--- POST /api/booking/[id]/confirm
  |--- POST /api/booking/[id]/cancel
  |--- POST /api/booking/[id]/reschedule
```

---

## Data Model & Concurrency

> The full model lives in `prisma/schema.prisma` and the initial migration under `prisma/migrations/20251119103054_init/`.

### Core entities (conceptual)

- **User / Organizer**
  - Typical fields: `id`, `name`, `email` (unique), `password`, `publicSlug` (unique), `timeZone`.
- **OrganizerSettings**
  - Typical fields: `organizerId (FK)`, `meetingDurationMinutes`, `bufferBeforeMinutes`, `bufferAfterMinutes`, `minNoticeMinutes`, `workingHoursJson (record of days)`.
- **Booking / Meeting**
  - Fields: `id`, `organizerId` (FK), `name`, `email`, `startTime` (UTC), `endTime` (UTC), `status` (PENDING | CONFIRMED | FINISHED | CANCELLED).
- **BlackoutDate**
  - Fields: `id`, `organizerId` (FK), `date` (UTC date-only).

### Concurrency and double-booking prevention

Because this is a scheduler, the key problem is **avoiding double bookings** for the same time slot.

Approach:

- **Database-level**
  - Use composite index `@@unique([organizerId, startTime])`.
    This ensure:
    1. Only one booking can exist at a specific start time for a given organizer.
    2. When multiple requests target the same slot, the database naturally resolves the race condition.
  - Use Prisma transactions for critical operations in booking routes.
  - Pattern:
    1. Check for an existing non-cancelled booking overlapping the requested slot.
    2. If none, create a new booking within the same transaction.
- **Application-level**
  - The API validates that a slot is still free right before inserting a booking.
  - React Query on the client refetches data after mutations to keep the UI in sync.
- **Testing concurrency**
  - `tests/race-test.ts` simulates concurrent booking attempts for the same slot.
  - The expectation is that at most one succeeds and the other fails, proving the system is race-safe for that scenario.

## Testing

Currently, the project ships with a basic concurrency-related test script at `tests/race-test.ts`.

### Run tests

```bash
npx tsx tests/race-test.ts
```

Before running, ensure:

- You have installed `tsx` package from npm. If there wasn't, run `npm i tsx -g`
- `.env` points to a test database.
- Migrations have been applied:

  ```bash
  npx prisma migrate dev
  ```

## AI Usage Notes

This project/documentation used AI as an assistant during development:

- **Tool**: GitHub Copilot, ChatGPT 5.1
- **Where it was used**:
  - Assistance in architectural and design descriptions.
  - Assistance in implement clean code (more on DRY and KISS).
  - Help design concurrency booking stress tests.
- **How the output was verified**:
  - Ensure the code runs as expected, the extracted code is concise, but still readable.
  - Read the logic created, what packages are installed, and what approach is used in implementing a problem-solving solution. If there is something unfamiliar, I will do some research first.
  - Schema logic validated against real use cases.

## Known Limitations & Next Steps

### Known limitations

- **Blackout periods are not yet enforced at the API level**
  - While the database schema for blackout windows has already been designed, the booking endpoint does not currently prevent users from selecting times that fall within these restricted intervals.
- **The API is not fully implemented in Front-End**
  - An example is the GET /api/booking endpoint. This endpoint provides parameters for filtering bookings by status, but FE does not yet have a filter by status feature.
- **Limited automated tests**
  - Only `tests/race-test.ts` exists; there is no full unit/integration test suite yet.
- **API documentation**
  - No formal OpenAPI/Swagger spec for `src/app/api/**` endpoints.
- **Security & observability**
  - No rate limiting or brute-force protection on auth/booking endpoints.
  - No structured logging, metrics, or tracing.

### What to tackle next

1. **Continuing development of the blackout feature**
   - Future work includes integrating blackout validation into the booking flow and ensuring they participate in the overlap and buffer-based conflict rules.
1. **Full API Implementation in Front-End**
   - Utilize the parameters provided by the back-end to obtain data.
1. **Build a full test suite**
   - Add Jest/Vitest + Testing Library.
   - Cover auth, booking lifecycle, schedule retrieval, and edge cases.
1. **Add API documentation**
   - Generate an OpenAPI spec and a simple docs page for integrators.
1. **Improve security**
   - Introduce rate limiting and better JWT handling (expiry, refresh, cookie settings).
1. **Enhance UX**
   - Improve loading, error, and success states across the app.
