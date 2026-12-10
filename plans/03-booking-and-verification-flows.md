# 03 — Core Services, API Contracts, Storage & Email Flows

Keep business logic inside small, framework-agnostic TypeScript services (`src/services/*`) called by Next.js Route Handlers. **Never put pricing math, overlap checks, or DB queries directly in React components.**

*(Design bonus: keeping `AvailabilityService` and `BookingService` pure makes plugging in an AI Concierge later a thin wrapper with zero rewrite.)*

---

## 1. Service Boundaries

### `AvailabilityService` (`src/services/availability.ts`)
* `getCourtAvailability(dateYYYYMMDD: string)`:
  * Returns active courts (`kind = 'court'`), operating hours (`Asia/Manila`), and hourly slots marked `available | blocked | reserved` (`pending_verification` counts as `reserved` so two users don't pay for the same slot).
* `getWellnessAvailability(dateYYYYMMDD: string)`:
  * Returns:
    1. Scheduled `class_sessions` for that date with `spots_remaining = capacity - active_booked_spots`.
    2. Active 1-on-1 `instructors` (`kind = 'instructor'`) with open/blocked/reserved hourly slots.
* **Caching:** Always `no-store` / dynamic DB read. Target `< 200ms` via indexes on `starts_at` and `status`.

### `BookingService` (`src/services/booking.ts`)
* `createBooking(input)`:
  1. **Validate with Zod:** non-empty name/email/mobile, valid target ID, `durationHours >= 1` (integer), `startsAt` on the hour in the future (`Asia/Manila`), `screenshotPath` valid.
  2. **Recompute all prices server-side** from `resources.hourly_rate_centavos` or `wellness_classes.hourly_rate_centavos`:
     * `total = hourlyRate * durationHours * spots`
     * `deposit = Math.round(total * 0.4)` (40%)
     * `balanceDue = total - deposit` (60%)
     * **Never trust prices sent by the browser.**
  3. **Atomic DB Transaction:**
     * Check `schedule_blocks` (for courts/instructors) or lock `class_sessions FOR UPDATE` (for classes).
     * Generate unique `booking_code` (e.g. `PB-XXXXXX`) and 32-byte `receipt_token`.
     * Insert booking with `status = 'pending_verification'`.
     * Catch Postgres `23P01` (`exclusion_violation`) → return `ConflictError` (`409`).
  4. **Side effects (after commit):**
     * Fire Resend Email 1 (*"Booking Received — Pending Verification"*) inside a `try/catch` (log error if email fails, never fail the booking).
     * Return `{ bookingCode, receiptToken, receiptUrl }`.

---

## 2. API Route Contracts

| Endpoint | Method | Purpose | Key Responses |
| :--- | :--- | :--- | :--- |
| `/api/availability` | `GET` | `?type=court\|wellness&date=YYYY-MM-DD` | `200` JSON availability; `400` bad date |
| `/api/uploads/payment-proof` | `POST` | Multipart upload (`file`) → validates & uploads to Supabase Storage `payment-proofs/` | `201` `{ path }`; `400` bad type; `413` > 5MB |
| `/api/bookings` | `POST` | Creates `pending_verification` booking; deletes `screenshotPath` if `409` | `201` `{ bookingCode, receiptUrl }`; `409` slot taken; `429` rate limit |
| `/api/bookings/[code]` | `GET` | Requires `?t=receipt_token` for live receipt polling/refresh | `200` sanitized receipt JSON; `404` invalid code/token |

### Screenshot Upload Rules (`POST /api/uploads/payment-proof`)
* Allowed MIME types (checked via magic bytes / file header, not just filename): `image/jpeg`, `image/png`, `image/webp`.
* Max size: `5 MB` (client can also optionally compress, server enforces hard cap).
* Storage bucket `payment-proofs` MUST be **private** (no public listing). Path format: `YYYY-MM/<uuid>.<ext>`.
* Rate limit both `/api/uploads/payment-proof` and `/api/bookings` per IP (e.g., lightweight fixed-window limiter or Vercel/edge rate guard) to prevent storage/slot spam.

---

## 3. Online Receipt (`/receipt/[code]`) & Transactional Emails

### Public Receipt Page (`/receipt/[code]?t=<receipt_token>`)
* Server-rendered (`dynamic = 'force-dynamic'`), verifying both `booking_code` and `receipt_token`.
* Displays:
  * **Live Status Badge:**
    * `Pending Verification` (Amber — "We are reviewing your 40% payment screenshot")
    * `Confirmed` (Green — "Show this receipt to front desk at check-in")
    * `Settled` (Blue/Slate — "Paid in full")
    * `Rejected / Cancelled` (Red — displays `rejection_reason` if rejected)
  * **Booking Details:** Service name (Court # / Wellness Class / Instructor), Date & Time (`Asia/Manila`), Duration, Guest Name.
  * **Payment Breakdown:** Total (`₱`), **40% Deposit (`₱`)**, **60% Balance Due at Venue (`₱`)**.
  * **QR Code / Booking Code:** Encodes `booking_code` for instant lookup by staff in `/admin`.
  * Explicit banner: *"Bookmark or screenshot this page. You can also reopen it from your confirmation email."*

### Email Templates (Resend)
1. **Email 1 — On Submission (`pending_verification`):**
   * Subject: `Booking Received (${bookingCode}) — Verifying your 40% Deposit`
   * Body: Slot summary, 40% proof received notice, link to live `/receipt/[code]?t=...`, Messenger link for urgent questions.
2. **Email 2 — On Staff Approval (`confirmed`):**
   * Subject: `Confirmed! Your Booking Receipt (${bookingCode})`
   * Body: Official confirmation, venue check-in instructions, exact 60% balance due after play, and `/receipt/[code]?t=...` link.
3. **Email 3 — On Staff Rejection (`rejected`):**
   * Subject: `Action Needed: Booking ${bookingCode} Could Not Be Verified`
   * Body: Clear `rejection_reason` (e.g., blurred screenshot / wrong amount / duplicate ref) + link to rebook or message on Messenger.
