# Volea — Admin Operations & Booking-Code Chat Roadmap

## 1. Status, Goal, and Success Criteria

- **Status:** **Ready for implementation (Phase 1)** · **Partially blocked on external provisioning (Phase 2)**
- **Planning scope:** Supersedes the earlier "No custom staff admin dashboard UI" and "No live human support chat box" exclusions in `docs/PLAN.md` while preserving zero-account guest booking.

### Goal
Give Volea's business/front-desk side a protected **Admin Operations POV (`/admin`)** to verify 40% GCash/Maya deposits, track 60% venue balance collections, release rejected/cancelled slots, and message guests directly—while keeping guest checkout **100% signup-free** via a booking-code chat thread on `/receipt/[code]`.

### Observable Success Criteria
1. **Zero guest signup friction:** A guest can still book a court, wellness class, or private coach without creating an account or logging in.
2. **Complete money & booking lifecycle:** Staff can move a booking through `Pending Staff Verification` → `Confirmed (40% Paid)` → `Completed (100% Paid)`, or `Rejected / Cancelled`, with live PHP (`₱`) totals for pending deposits, verified deposits, collected venue balances, and total collected revenue.
3. **Automatic slot release:** Rejecting or cancelling a booking immediately frees its court hours, class spots, or coach slot in availability calculations.
4. **Two-way booking-code chat:** Guests can send messages from `/receipt/[code]`, staff see unread indicators and reply from `/admin` right beside the booking details and payment proof, and status changes (such as a rejection reason) appear clearly in the thread.
5. **Protected admin access:** `/admin` is gated behind a Staff Sign-In screen in Phase 1 (demo passcode / one-click demo access) and real per-staff Supabase Auth + receipt verification in Phase 2.
6. **Regression safety:** Existing unit (`npm test`) and Playwright E2E (`npm run test:e2e`) suites continue to pass alongside new tests for admin ops, slot release, revenue math, and booking chat.

---

## 2. Scope

### Included
- **Phase 1 (Interactive Demo — Zero Backend):**
  - Staff Sign-In gate on `/admin` (`sessionStorage` demo passcode + clearly labeled demo entry).
  - Admin money summary cards (`Pending Verification`, `Verified Deposits (40%)`, `Collected at Venue (60%)`, `Total Collected`).
  - Searchable, filterable bookings table (filter by status, booking kind, and date; search by code, guest name, or GCash/Maya ref #).
  - Booking detail drawer/panel in `/admin` showing guest contact details, GCash/Maya ref #, uploaded payment proof preview (lightweight compressed thumbnail stored in Phase 1 demo state), status action buttons (`Approve 40% Deposit`, `Reject / Cancel` with reason, `Mark 60% Balance Paid`), and the direct chat thread.
  - Booking-code direct chat thread on `/receipt/[code]` synced with `/admin` (including unread badge count in `/admin` and live status badge updates on `/receipt/[code]`).
  - Automatic slot release when a booking is `Rejected / Cancelled`.
- **Phase 2 (Live Club Operations — Real Backend):**
  - Supabase Postgres persistence for bookings, status audit logs (`verifiedBy`, `verifiedAt`), and booking messages.
  - Private Supabase Storage bucket for full-resolution payment proof uploads served to authenticated staff via short-lived signed URLs.
  - Per-staff authentication via Supabase Auth + Row-Level Security (RLS).
  - Receipt privacy protection: unguessable receipt token (`?t=<token>`) or last-4-digits mobile verification before exposing guest PII or chat history on `/receipt/[code]`.
  - Server-side slot locking and transactional status transitions via Next.js Route Handlers.

### Excluded
- **Mandatory guest accounts, signup, or login** to book or message about a booking.
- **Pre-booking live human chat** for anonymous visitors (pre-booking Q&A stays on the existing AI assistant `ClubAssistant` and Facebook Messenger links).
- **Front-desk operational overrides** in Phase 1–2 (manual walk-in booking entry, booking rescheduling UI, court maintenance block-outs, CSV export) — deferred to a potential Phase 3.
- **Automated payment gateways** (PayMongo, Xendit, Stripe, cards).
- **Cafe online ordering** and dark-mode switcher UI.

---

## 3. Decisions and Rationale

| Area | Chosen Approach | Rationale | Basis |
| :--- | :--- | :--- | :--- |
| **Delivery strategy** | **Phased (Demo first → Real backend later)** | Delivers a full interactive client-pitch demo immediately at zero hosting cost while defining clean data boundaries for a Phase 2 backend swap. | User-confirmed |
| **User-to-admin chat & guest identity** | **Booking-code chat thread on `/receipt/[code]` (zero guest signup)** | Solves deposit/schedule follow-ups directly alongside the booking and proof without adding signup friction to checkout. | User-confirmed |
| **Deposit verification & anti-fake flow** | **Automated Dynamic QRPh / GCash / Maya Webhook (PayMongo / Xendit)** | Eliminates fake payment screenshots and removes the need for admins to babysit `/admin`. Deposits auto-confirm via signed webhook and trigger the guest's confirmation email immediately (simulated in Phase 1 demo; live gateway in Phase 2). | User-confirmed |
| **Admin booking & money lifecycle** | **Front-Desk Check-In (`Confirmed 40%` → `Completed 100%` + `Cancelled / Refunded`)** | `/admin` focuses on collecting the 60% venue balance on arrival, cancellations/slot release, revenue tracking, and guest threads rather than manual screenshot policing. | User-confirmed |
| **Staff access & receipt privacy** | **Demo Staff Gate (Phase 1) → Supabase Staff Auth + Receipt Token / Last-4-Mobile Check (Phase 2)** | Demonstrates proper business/guest separation in the demo and gives real clubs per-staff accountability and PII protection in production. | User-confirmed |
| **UI & design system** | **Strict adherence to `DESIGN.md`** | Keeps `/admin` and receipt chat visually cohesive on the `#F7F5F0` warm-stone palette with `Bricolage Grotesque` + `DM Sans` and `tabular-nums` for PHP amounts. | Assumption (from repo rules `AGENTS.md` / `DESIGN.md`) |
| **Phase 1 proof preview storage** | **Compressed thumbnail (`<= 80 KB` JPEG/WebP data URL) with graceful fallback** | Avoids hitting browser `localStorage` (~5 MB) quota while still letting staff visually inspect uploaded payment proofs in demo mode. | Assumption |

---

## 4. Implementation Plan

### User Flows
1. **Guest Checkout (Unchanged frictionless entry):**
   - Guest picks court/class/coach → opens `CheckoutDrawer` → enters name, email, mobile, optional GCash/Maya ref #, uploads/pastes payment proof → routed to `/receipt/VL-XXXX`.
2. **Guest Receipt & Direct Chat (`/receipt/[code]`):**
   - Displays live booking status badge (`Pending Staff Verification`, `Confirmed — 40% Paid`, `Completed — Paid in Full`, or `Rejected / Cancelled`) and contextual helper copy.
   - Displays a **"Message Front Desk"** thread scoped to that booking code. Guest sends a message (e.g., *"Uploaded wrong screenshot, here is the GCash ref #..."*) without logging in.
   - In Phase 2, opening `/receipt/[code]` without the emailed `?t=<token>` prompts for the last 4 digits of the booking's mobile number before revealing guest contact details and chat history.
3. **Staff Admin Operations (`/admin`):**
   - Unauthenticated visitor sees a clean **Staff Sign-In** card (Phase 1: demo passcode + one-click *"Enter Demo Front Desk"* button; Phase 2: Supabase email/password login).
   - Authenticated staff sees:
     - **Money Summary Strip:** Pending Verification (₱), Verified Deposits 40% (₱), Venue Balances Collected 60% (₱), Total Collected (₱).
     - **Court Occupancy Cards** (existing, updated to reflect released slots).
     - **Bookings Queue:** Filter tabs (`All`, `Pending`, `Confirmed`, `Completed`, `Rejected/Cancelled`, `Unread Messages`), search input (code / guest / ref #), and table rows showing status pill + unread chat badge.
     - **Booking Detail & Chat Drawer:** Opens when clicking any booking row. Shows full guest details, payment proof preview (or placeholder for seeded demo bookings), PHP 40%/60% breakdown, lifecycle action buttons, and the live message thread with a quick-reply input.

### Edge Cases & Failure Modes
- **Invalid state transitions:** Guard transitions in shared logic (e.g., cannot mark `Completed (100% Paid)` directly from `Rejected / Cancelled`; rejecting an already-completed booking is blocked or requires explicit confirmation).
- **Double-slot / slot-release consistency:** `getReservedCourtHours`, `getRemainingClassSpots`, and `getBookedCoachSlots` must exclude bookings whose status is `"Rejected / Cancelled"` so released slots immediately reappear on `/pickleball` and `/wellness`.
- **Seeded booking mutations in Phase 1:** Seeded receipts (like `VL-8492` in `SEEDED_RECEIPTS`) are immutable constants today; Phase 1 must support a `localStorage` override map by booking code so staff can approve/reject/chat on seeded bookings too, and `"Reset Local Demo Data"` cleanly restores defaults.
- **Browser `localStorage` quota:** Wrap proof thumbnail generation and `localStorage.setItem` in `try/catch`; if storage is full, drop the thumbnail preview while preserving the booking record and `proofFileName` so checkout never fails.
- **Cross-tab demo sync (Phase 1):** Listen to the `storage` event in `AdminDashboard` and `ReceiptView` so opening `/receipt/VL-XXXX` in one tab and `/admin` in another reflects status updates and chat messages automatically without manual refresh.
- **PII & code-guessing protection (Phase 2):** Never return full guest email, mobile, proof URLs, or chat messages from unauthenticated `GET /api/bookings?code=...` without a valid staff session or verified receipt token / mobile-last-4 check.

### Reuse & Changes to Verified Existing Code
- **`src/data/sample-data.ts`:**
  - Broaden `BookingRecord["status"]` from `"Pending Staff Verification"` to a union (`BookingStatus`: `"Pending Staff Verification" | "Confirmed (40% Paid)" | "Completed (100% Paid)" | "Rejected / Cancelled"`).
  - Add optional fields to `BookingRecord`: `proofThumbnailDataUrl?: string`, `statusNote?: string`, `updatedAt?: string`, `verifiedBy?: string`.
  - Add `BookingMessage` interface (`id`, `bookingCode`, `sender: "guest" | "staff" | "system"`, `senderLabel`, `text`, `createdAt`, `readByStaff?: boolean`).
  - Add pure helpers: `canTransitionBookingStatus()`, `calculateRevenueSummary(bookings)`, `updateBookingStatus()`, `getBookingMessages()`, `appendBookingMessage()`, `markBookingMessagesRead()`.
  - Update `getReservedCourtHours()`, `getRemainingClassSpots()`, `getBookedCoachSlots()`, and `getBookingByCode()` to respect status overrides and ignore `"Rejected / Cancelled"` bookings.
  - Update `resetBookingStorage()` to also clear status overrides and demo chat messages.
- **`src/components/CheckoutDrawer.tsx`:**
  - Generate an optional lightweight canvas-resized thumbnail (`proofThumbnailDataUrl`) when an image proof is uploaded/pasted and pass it to `createBooking()`, with safe fallback if canvas/storage fails.
- **`src/components/AdminDashboard.tsx` & `src/app/admin/page.tsx`:**
  - Add `StaffAuthGate` (Phase 1 demo passcode in `sessionStorage`, swappable for Phase 2 Supabase session).
  - Add revenue summary cards, filter/search controls, unread chat indicators, and a slide-over `BookingDetailDrawer` (matching `CheckoutDrawer`'s motion tokens and `DESIGN.md` styling) with proof preview, lifecycle actions, and staff chat reply.
- **`src/components/ReceiptView.tsx`:**
  - Style status badge dynamically per `BookingStatus` and update helper text (e.g., show *"Confirmed — 60% balance due at reception"* or rejection reason).
  - Add `BookingChatPanel` (reusable component shared with `AdminDashboard` or thin wrapper) below the money breakdown so guests can message front desk directly on `/receipt/[code]`.
- **`src/app/api/bookings/route.ts` (Phase 2 primary touchpoint):**
  - Keep Phase 1 mock behavior intact; in Phase 2, back `GET`/`POST` and add `PATCH /api/bookings/[code]` and `GET/POST /api/bookings/[code]/messages` against Supabase with server-side validation and auth checks.

### Validation Approach
- **TDD Unit Tests (`tests/unit/`):** Pre-compute expected PHP revenue summaries, valid/invalid status transitions, slot release after rejection, and message read/unread counts in `tests/unit/sample-data.test.ts` (or a dedicated `tests/unit/admin-ops.test.ts`) before implementation.
- **Playwright E2E (`tests/e2e/`):** Add an end-to-end test covering: Guest creates booking → sends message on `/receipt/[code]` → Staff signs into `/admin` → sees unread badge & pending PHP total → views proof & replies → approves deposit → marks 60% paid → guest receipt reflects updated status & staff reply; plus a rejection flow verifying the court slot becomes bookable again.
- **Full Regression Gate:** Run `npm run test:all` (`npm test && npm run build && npm run test:e2e`) after each Phase 1 milestone.

---

## 5. Phase-by-Phase Roadmap

### Phase 1A: Booking Lifecycle, Revenue Math & Chat Data Layer (Demo)
- **Outcome:** Shared types, pure business logic, slot-release rules, and `localStorage` persistence for booking status updates, proof thumbnails, and booking-code chat threads—verified by unit tests.
- **Prerequisites:** None (ready to start immediately on a feature branch).
- **Work:**
  - [ ] Write failing Vitest unit tests in `tests/unit/admin-ops.test.ts` covering: status transition rules, PHP revenue summary math (`pending`, `verifiedDeposit`, `venueCollected`, `totalCollected`), slot release on `"Rejected / Cancelled"` (courts, classes, coaches), seeded-booking override merging, and chat message append/unread counting.
  - [ ] Expand `BookingRecord` and add `BookingStatus`, `BookingMessage`, and `RevenueSummary` types in `src/data/sample-data.ts`.
  - [ ] Implement status override storage, message storage, `calculateRevenueSummary()`, `updateBookingStatus()`, `appendBookingMessage()`, and `markBookingMessagesRead()` in `src/data/sample-data.ts`.
  - [ ] Update `getBookingByCode()`, `getReservedCourtHours()`, `getRemainingClassSpots()`, `getBookedCoachSlots()`, and `resetBookingStorage()` to respect overrides and exclude rejected/cancelled bookings.
  - [ ] Add safe client-side thumbnail compression (`<= 80 KB`) in `src/components/CheckoutDrawer.tsx` when saving a new demo booking, with fallback if storage quota is exceeded.
- **Acceptance Checks:**
  - `npm test` passes with all new and existing unit tests green.
  - Rejecting a court booking frees its hours in `getReservedCourtHours()`; total revenue math matches manually pre-computed PHP values.

### Phase 1B: Protected Admin Operations View (`/admin`)
- **Outcome:** Front-desk staff have a protected, interactive `/admin` dashboard to review proofs, manage booking/payment statuses, track PHP revenue, and reply to guest threads.
- **Prerequisites:** Phase 1A complete.
- **Work:**
  - [ ] Add a `StaffAuthGate` in `src/components/AdminDashboard.tsx` (demo passcode + one-click *"Enter Demo Front Desk"* stored in `sessionStorage`, plus a *"Sign Out"* button in the header).
  - [ ] Add the 4-card PHP Money Summary strip (`Pending Verification`, `Verified Deposits (40%)`, `Collected at Venue (60%)`, `Total Collected`) using `DESIGN.md` tokens and `tabular-nums`.
  - [ ] Add status/unread filter pills and a search input (matches booking code, guest name, or GCash/Maya ref #) above the bookings table, plus unread message badges per row.
  - [ ] Build a `BookingDetailDrawer` component (`src/components/BookingDetailDrawer.tsx`) showing guest contact info, GCash/Maya ref #, payment proof image preview (or seeded demo placeholder), 40%/60% PHP breakdown, lifecycle action buttons (`Approve 40% Deposit`, `Mark 60% Balance Paid`, `Reject / Cancel` with required reason), and the embedded booking chat thread.
  - [ ] Wire `storage` event listener in `AdminDashboard` so guest bookings and messages from other browser tabs appear live.
  - [ ] Update `src/app/admin/page.tsx` metadata/title to `Front Desk Admin | Volea` (matching `Page | Volea` convention).
- **Acceptance Checks:**
  - Opening `/admin` shows the Staff Sign-In gate; signing in reveals money cards, occupancy, and filterable bookings.
  - Approving a deposit moves its 40% amount from *Pending* to *Verified Deposits*; marking 60% paid adds the venue balance to *Collected at Venue* and *Total Collected*; rejecting a booking removes its hours from today's occupancy % and logs the reason in the chat thread.

### Phase 1C: Guest Receipt Status & Direct Admin Chat (`/receipt/[code]`)
- **Outcome:** Guests see real-time booking status updates and can message the front desk directly from their receipt page with zero account signup, verified end-to-end.
- **Prerequisites:** Phase 1A & Phase 1B complete.
- **Work:**
  - [ ] Create a reusable `BookingChatPanel` component (`src/components/BookingChatPanel.tsx`) used by both `ReceiptView` (guest POV) and `BookingDetailDrawer` (staff POV).
  - [ ] Update `src/components/ReceiptView.tsx` to render status-specific badges and guidance copy for all 4 statuses (including displaying the rejection reason if rejected/cancelled) and embed `BookingChatPanel` below the money breakdown.
  - [ ] Wire `storage` event listener in `ReceiptView` so staff approvals and replies update the open receipt tab automatically.
  - [ ] Add Playwright E2E tests in `tests/e2e/admin-ops.spec.ts` covering the full Guest Checkout → Receipt Chat → Admin Sign-In → Proof Review & Reply → Approve → Mark 60% Paid → Receipt Verification flow, plus the Reject → Slot Released flow.
- **Acceptance Checks:**
  - `npm run test:all` (`npm test && npm run build && npm run test:e2e`) passes with 0 errors.
  - Existing checkout flow (`tests/e2e/booking-flow.spec.ts`) remains 100% account-free and unchanged for guests.

---

### Phase 2A: Live Backend Provisioning & Schema Gate *(Provisional — Blocked on External Setup)*
- **Outcome:** Production-ready database schema, private payment-proof storage, and RLS security policies provisioned in Supabase.
- **Prerequisites:** Phase 1C complete + user authorization to provision a Supabase project and configure environment variables.
- **Decision / Validation Gate:** Confirm Supabase project creation, region (`ap-southeast-1` Singapore for low PH latency), and whether transactional emails (Resend) will be enabled in the same release.
- **Work:**
  - [ ] Provision Supabase project and add server/client env vars to `.env.example` and Vercel deployment settings.
  - [ ] Create Postgres migrations for `bookings` (with `status`, `receipt_token_hash`, `verified_by`, `verified_at`, `venue_paid_at`, slot constraints), `booking_messages`, and `staff_profiles`.
  - [ ] Create a private Supabase Storage bucket (`payment-proofs`) with policies allowing validated upload on checkout and read access only for authenticated staff via signed URLs.
  - [ ] Define and test RLS policies verifying anonymous users cannot read arbitrary bookings, proof URLs, or chat threads.
- **Acceptance Checks:**
  - Migrations apply cleanly; automated or scripted RLS check confirms unauthenticated queries cannot list bookings or read another guest's messages.

### Phase 2B: Live Staff Auth, Persistent Ops & Protected Receipt Chat *(Provisional)*
- **Outcome:** Replace Phase 1 `localStorage` overlay with live Supabase persistence, real per-staff authentication, and token/mobile-verified receipt chat.
- **Prerequisites:** Phase 2A complete.
- **Work:**
  - [ ] Wire Supabase Auth into `StaffAuthGate` and protect admin API routes (`/api/admin/bookings`, `/api/admin/bookings/[code]`, `/api/admin/bookings/[code]/messages`) with server-side staff role verification.
  - [ ] Update `POST /api/bookings` to persist bookings to Postgres with transactional slot conflict checks, upload payment proofs to private storage, and generate an unguessable receipt token (`?t=<token>`).
  - [ ] Add receipt access verification on `/receipt/[code]` (accept valid `?t=<token>` or prompt for last 4 digits of guest mobile number before loading PII and chat history).
  - [ ] Replace `localStorage` reads/writes in `AdminDashboard`, `BookingDetailDrawer`, and `ReceiptView` with API calls + lightweight polling or Supabase Realtime subscription for chat updates.
  - [ ] *(Optional, if enabled at Phase 2A gate)* Trigger Resend emails on booking submission (with tokenized receipt link) and on staff deposit confirmation/rejection.
- **Acceptance Checks:**
  - Two separate devices/browsers stay in sync: a booking submitted on mobile appears in `/admin` on desktop with a signed proof image URL, status updates record `verifiedBy`/`verifiedAt`, and guessing `/receipt/VL-XXXX` without the token or last-4 mobile digits does not leak guest PII or chat messages.

---

## 6. Dependencies, Remaining Uncertainties, and Next Step

### Ordering & Parallelism
- **Strict sequence:** `Phase 1A` → `Phase 1B` & `Phase 1C` → `Phase 2A (Gate)` → `Phase 2B`.
- **Parallelizable after Phase 1A:** Once `Phase 1A`'s shared contracts (`BookingStatus`, `BookingMessage`, and storage helpers in `src/data/sample-data.ts`) and `BookingChatPanel` props are fixed, `AdminDashboard` (`Phase 1B`) and `ReceiptView` (`Phase 1C`) can be implemented in parallel with minimal file overlap.

### Remaining Uncertainties (Non-Blocking for Phase 1)
- **Phase 2 email/alerting:** Whether front-desk staff want email alerts (Resend) or Telegram/Viber webhook pings when a new deposit proof or guest message arrives (resolve at the Phase 2A gate).
- **Receipt retention policy:** How long payment-proof screenshots should be kept in private Supabase Storage after a booking is `Completed (100% Paid)` (e.g., 30 or 90 days; resolve at Phase 2A gate).

### First Actionable Step
When you're ready to begin implementation, authorize starting **Phase 1A** on a new feature branch (e.g., `feat/admin-ops-booking-chat`), starting with the failing Vitest unit tests for status transitions, PHP revenue math, slot release, and booking chat storage.
