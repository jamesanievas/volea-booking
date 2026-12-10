# Pickleball, Wellness & Cafe Website — Master Plan & Roadmap

**Status:** Ready for backend & core system implementation (Frontend visual/UI design pass intentionally deferred)  
**Target Launch:** Portfolio MVP first → Live single-location PH business in **March 2027**  
**Scale Target:** ~5,000 users, single venue, Philippines (`Asia/Manila`, PHP `₱`)

## 1. Goal & Observable Success Criteria

Build a lean, durable booking and showcase website for a single-location pickleball club with an integrated wellness studio and cafe.

Success means:
1. **Zero double-bookings:** Two concurrent users cannot reserve the same pickleball court hour, the same 1-on-1 instructor hour, or exceed a wellness class's capacity—enforced inside PostgreSQL.
2. **Zero lost bookings:** Every submitted 40% down-payment proof persists atomically with an immutable money snapshot (`total`, `40% deposit`, `60% balance due`), unique `booking_code`, and live receipt status.
3. **Fast browsing, reliable checkout:** Static/showcase pages serve from CDN/ISR cache (`< 1.5s` LCP); live slot queries return in `< 200ms`; staff can verify a screenshot and confirm or reject in `< 3` clicks.
4. **Minimal ops & zero bloat:** Only 3 managed services (Vercel + Supabase + Resend), 5 public customer routes, 1 shared booking/checkout engine, and 1 minimal private `/admin` queue.

---

## 2. Scope

### Included (v1)
* **5 Public Pages:** Home (`/`), Pickleball Booking (`/pickleball`), Wellness Studio Booking (`/wellness`), Cafe Showcase (`/cafe`), Contact (`/contact` with Facebook Messenger `m.me/...` link).
* **Support & Operations Routes:** Secure Guest Online Receipt (`/receipt/[code]`) and private Staff Workspace (`/admin`).
* **Core Booking Engine:** Min 1-hour slots for Pickleball Courts (exclusive), Wellness 1-on-1 Instructors (exclusive), and Wellness Group Classes (capacity-limited).
* **Payment & Verification:** 40% down payment via static GCash/Maya QR + pasted/uploaded payment screenshot → `pending_verification` lock → automated submission & confirmation emails → in-person 60% settlement marked in `/admin`.

### Excluded (v1 — Do Not Build)
* Customer accounts, passwords, profiles, or login flows (guest checkout only).
* Automated payment gateways (PayMongo/Stripe), webhooks, and automated online refunds.
* Online cafe ordering, cart, or kitchen POS (Cafe page is showcase-only).
* Custom in-app live chat inbox (use Facebook Messenger link).
* AI Concierge / chatbot (explicitly deferred to post-MVP; `AvailabilityService` and `BookingService` stay modular so AI can call them later).
* Redis, message queues (Kafka/SQS), microservices, multi-location tenancy, or admin analytics dashboards.

---

## 3. Settled Decisions & Rationale

| Area | Decision | Basis | Rationale |
| :--- | :--- | :--- | :--- |
| Scale & Tenancy | Single flagship venue, ~5,000 users | User-confirmed | Fits one modular monolith + single Postgres DB; avoids distributed systems overhead. |
| Caching Split | Edge/ISR for showcase; direct indexed Postgres for live slots | User-confirmed / HLD | Prevents stale availability reads while absorbing ~90%+ read traffic at edge. |
| Public Pages | Strictly 5 public pages + receipt URL + private `/admin` | User-confirmed | Keeps navigation focused; avoids feature creep. |
| Booking Models | Courts (exclusive), Instructors (exclusive), Classes (spot capacity) | User-confirmed | Min 1h everywhere; unified into one booking/deposit/receipt pipeline. |
| Deposit & Payment | 40% online DP via static QR + screenshot; 60% paid at venue | User-confirmed | Zero gateway fees or DTI/BIR blockers now; fast PH e-wallet workflow. |
| Verification | Minimal 1-page `/admin` Approve/Reject + Mark 60% Paid | User-confirmed | Stops fake screenshots from locking courts without heavy admin bloat. |
| Customer Identity | Guest checkout + unique Booking Code/QR + emailed receipt URL | User-confirmed | Lowest checkout friction; zero auth boilerplate for customers. |
| Human Support | Facebook Messenger (`m.me/...`) link; AI Concierge deferred | User-confirmed | Matches PH customer/staff behavior; eliminates dead live-chat risk. |
| Tech Stack | Next.js (App Router, TS) + Drizzle + Supabase + Resend on Vercel | User-confirmed | Fewest managed services; native Postgres constraints, storage, and staff auth. |

---

## 4. Plan Files Index (Read Only What Your Current Phase Needs)

* [01-system-design-hld.md](./01-system-design-hld.md) — Architecture diagram, workload split, latency budgets, and failure modes.
* [02-database-schema-and-locks.md](./02-database-schema-and-locks.md) — Postgres/Drizzle tables, `btree_gist` exclusion locks, capacity transactions, and timezone rules.
* [03-booking-and-verification-flows.md](./03-booking-and-verification-flows.md) — Service layer, API contracts, screenshot upload/cleanup, receipt view, and Resend emails.
* [04-admin-and-operations.md](./04-admin-and-operations.md) — Staff auth, `/admin` approval queue, 60% check-in settlement, and schedule blocking.
* [05-frontend-pages-and-caching-boundaries.md](./05-frontend-pages-and-caching-boundaries.md) — 5-page routing, cache headers, shared booking UI contract, and future AI/PayMongo hooks.

---

## 5. Phase-by-Phase Implementation Roadmap

> **Decision Gate before Phase 1:** Confirm initial seed values in code config/env: number of pickleball courts, wellness class/instructor catalog, hourly `₱` rates, operating hours (`Asia/Manila`), static GCash/Maya QR asset, and Facebook Messenger URL. (Can use placeholder portfolio values initially and update before March 2027.)

### Phase 1: Project Skeleton, Database Schema & Overlap Locks
* **Outcome:** Next.js + Drizzle + Supabase connected; Postgres schema migrated with DB-level double-booking protection verified by automated tests.
* **Read:** `plans/01-system-design-hld.md`, `plans/02-database-schema-and-locks.md`
* **Prerequisites:** Decision Gate (or portfolio placeholder seed values); Supabase project + env vars.
* **Work:**
  - [ ] Initialize Next.js (App Router, TypeScript) project, Tailwind CSS, Zod, Drizzle ORM, and Supabase client/server helpers.
  - [ ] Enable `btree_gist` extension and create Drizzle schema + SQL migration for `resources`, `wellness_classes`, `class_sessions`, `schedule_blocks`, and `bookings`.
  - [ ] Add `EXCLUDE USING gist` constraint for courts/instructors and integer-centavo check constraints.
  - [ ] Seed sample courts, wellness classes, instructors, and upcoming sessions.
* **Acceptance Checks:**
  - [ ] Automated concurrency test: two simultaneous inserts for the same court/hour result in 1 success and 1 Postgres exclusion error (`23P01`).
  - [ ] Automated constraint test: `duration_hours < 1` or mismatched 40%/60% amounts fail at DB layer.

### Phase 2: Availability & Booking Core (Upload + Hold + Receipt + Email)
* **Outcome:** End-to-end backend & API for checking open slots, uploading a screenshot, locking a booking (`pending_verification`), issuing a receipt URL, and sending Email 1.
* **Read:** `plans/03-booking-and-verification-flows.md`
* **Prerequisites:** Phase 1 complete; Supabase Storage private bucket (`payment-proofs`) + Resend API key.
* **Work:**
  - [ ] Implement `AvailabilityService` (computes open hours for courts, instructors, and remaining class spots in `Asia/Manila`).
  - [ ] Implement `POST /api/uploads/payment-proof` (or signed upload + validation: `jpg/png/webp`, `<= 5MB`).
  - [ ] Implement `BookingService.createBooking` + `POST /api/bookings` (server-side price calculation, atomic court/instructor insert or `FOR UPDATE` class capacity check, orphan-file cleanup on `409 Conflict`, IP rate limiting).
  - [ ] Build public `/receipt/[code]` server-rendered page (validates `receipt_token`, shows live DB status, QR/Booking Code, 40% paid / 60% balance due).
  - [ ] Wire Resend non-blocking email for submission receipt (`pending_verification`).
* **Acceptance Checks:**
  - [ ] Two parallel `POST /api/bookings` requests for the last spot in a wellness class yield 1 `201 Created` and 1 `409 Conflict` (no oversell).
  - [ ] Failed `409` booking deletes or never leaves an orphaned confirmation; valid booking renders live `/receipt/[code]`.

### Phase 3: Staff `/admin` Approval, Check-In & Schedule Controls
* **Outcome:** Staff can log into `/admin`, inspect pasted screenshots, Approve (emailing official receipt) or Reject (freeing slot), mark the remaining 60% paid, and block maintenance slots.
* **Read:** `plans/04-admin-and-operations.md`
* **Prerequisites:** Phase 2 complete; staff admin user created in Supabase Auth.
* **Work:**
  - [ ] Protect `/admin` routes and `/api/admin/*` endpoints with Supabase Auth session + staff allowlist check.
  - [ ] Build `/admin` Verification Queue with signed screenshot preview + **Approve** (`confirmed` + Resend Email 2) / **Reject** (`rejected` + frees slot).
  - [ ] Build `/admin` Check-In / Today list with Booking Code search and **Mark 60% Paid (`settled`)** / **No-show/Cancel**.
  - [ ] Build minimal `/admin` Schedule Controls (create/delete `schedule_blocks`, create/cancel `class_sessions`).
* **Acceptance Checks:**
  - [ ] Unauthenticated requests to `/admin` or `/api/admin/*` return `401`/`302`.
  - [ ] Rejecting a `pending_verification` booking immediately makes that slot bookable again in `AvailabilityService`.
  - [ ] Approving updates `/receipt/[code]` to `Confirmed` and triggers the official receipt email.

### Phase 4: Frontend Design Pass & 5 Public Pages Wiring
* **Outcome:** All 5 public pages implemented with intentional visual design, sharing one reusable booking/checkout component wired to Phase 2 APIs.
* **Read:** `plans/05-frontend-pages-and-caching-boundaries.md` (+ a dedicated frontend visual spec when ready)
* **Prerequisites:** Phase 2 APIs verified; frontend design direction + `media/`/`pb-bg.jpg` assets reviewed.
* **Work:**
  - [ ] Plan & implement visual design system (layout, typography, responsive mobile UX) in a separate frontend pass.
  - [ ] Build `/` (Home), `/cafe` (Cafe Showcase), and `/contact` (Contact info + `m.me/...` Messenger CTA) with Edge/ISR caching.
  - [ ] Build `/pickleball` and `/wellness` connected to one shared `<BookingCheckoutDrawer />` (slot picker + GCash QR + screenshot paste/upload).
* **Acceptance Checks:**
  - [ ] Full browser E2E test: pick court or wellness class → paste screenshot → `/admin` approve → verify `/receipt/[code]` updates → mark 60% settled.
  - [ ] Lighthouse/CWV check: Home and Cafe pages load cleanly (`LCP < 1.5s`) with zero layout shift.

### Phase 5: Production Hardening & March 2027 Launch Prep
* **Outcome:** Portfolio deployment live on Vercel; production checklist ready for March 2027 cutover.
* **Read:** `plans/01-system-design-hld.md`, `plans/04-admin-and-operations.md`
* **Prerequisites:** Phases 1–4 complete.
* **Work:**
  - [ ] Verify Resend custom domain SPF/DKIM records (so receipt emails don't hit spam).
  - [ ] Replace placeholder rates, court counts, and GCash/Maya QR with official business assets.
  - [ ] Upgrade Supabase tier (or add keep-alive / PITR backups) to prevent 7-day free-tier auto-pause before launch.
* **Acceptance Checks:**
  - [ ] Automated backup/restore verified; production test booking + email delivery passes end-to-end.

---

## 6. Dependencies, Uncertainties & Next Step

* **Ordering:** Phase 1 → Phase 2 → Phase 3 must run sequentially on shared DB/service contracts. Once Phase 2's API contracts are frozen, Phase 3 (`/admin`) and Phase 4 (Frontend design/pages) can run in parallel.
* **Remaining Uncertainties:**
  * Exact number of pickleball courts, wellness classes, instructors, hourly `₱` rates, and operating hours (non-blocking for portfolio via seed config; required before March 2027).
  * Visual design direction & copy for the 5 public pages (intentionally deferred per user request).
  * Stale `pending_verification` cleanup window (recommended default: staff reviews within a few hours, or auto-reject unverified holds older than `X` hours via optional cron if needed).
* **First Actionable Step:** Run a dedicated **Frontend Visual Plan** if you want UI/UX planned next, **or** jump straight into **Phase 1** using `plans/01-system-design-hld.md` and `plans/02-database-schema-and-locks.md`.
