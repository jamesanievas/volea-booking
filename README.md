# Volea — Indoor Pickleball, Wellness & Cafe (Concept Demo)

> **Concept project — no real bookings or payments.** Volea is a portfolio full-stack prototype for a modern sports and wellness club in Tanay, Rizal, designed so a real production backend can drop in behind the existing API route handlers without rewriting the UI.

## Why This Exists (Mini Case Study)

**The problem:** Most local pickleball clubs in the Philippines still take court reservations manually over Facebook Messenger DMs—checking spreadsheets by hand, chasing GCash screenshots, and double-booking prime evening slots.

**Key product & engineering decisions:**
- **4-court × hourly availability grid** with live `Asia/Manila` dates (14-day window), automatic past-slot cutoff, deterministic prime/weekend occupancy seeding, and keyboard arrow-key navigation.
- **Real booking rules in shared pure logic:** multi-slot selection up to 4 hrs (including non-consecutive times like 5 PM + 7 PM), optional carbon-face paddle rentals (`₱150/paddle`, indoor balls included free), automatic 4:00 PM off-peak (`₱650`) / prime (`₱850`) split, 40% / 60% deposit calculation, and a 10-minute checkout hold timer.
- **Zero-account guest flow:** mock GCash/Maya QR checkout drawer → `/receipt/[code]` digital pass with QR, `.ics` calendar export, reference-code lookup, and `localStorage` overlay persistence.
- **Ask Volea AI Concierge:** grounded in club data via `/api/assistant` (Gemini API with automatic local FAQ fallback when `GEMINI_API_KEY` is absent or rate-limited).
- **Demo Front Desk (`/admin`):** live today occupancy bars across all 4 courts plus recent bookings and class waitlist signups.

## Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS 3 (`DESIGN.md` design tokens, Bricolage Grotesque + DM Sans, inline SVGs)
- **Testing:** Vitest (unit tests) + Playwright (E2E booking & smoke tests)
- **Media:** AI-generated architectural renders & HyperFrames studio-ad reels (clearly disclosed as concept imagery; no real venue photos)

## Architecture: How Mock Swaps to Production

```mermaid
flowchart LR
  UI["Next.js Client UI\n(Grid, Wellness, Checkout, Admin)"] --> API["app/api/* Route Handlers\n/api/availability\n/api/bookings\n/api/assistant"]
  API -->|"Today (Demo)"| MOCK["Deterministic Seeder\n+ localStorage Overlay"]
  API -.->|"Production Drop-In"| DB["Postgres / Supabase\n(Row Locks & Transactions)"]
  API -.->|"Production Drop-In"| PAY["PayMongo / Xendit\n(GCash & Maya Webhooks)"]
```

Only the bodies of `src/app/api/availability/route.ts` and `src/app/api/bookings/route.ts` change when wiring a real database.

## "With a Client" Production Roadmap

1. **Payments:** PayMongo or Xendit checkout links + signed webhook verification for GCash/Maya deposits.
2. **Database & Concurrency:** Postgres (Supabase) with unique slot constraints / `SELECT ... FOR UPDATE` row locks to prevent double-booking.
3. **Guest Auth:** Passwordless SMS OTP verification for booking edits and cancellations.
4. **Notifications:** Automated SMS & email confirmations with `.ics` attachments and 24-hour reminders.
5. **Operations:** Staff-authenticated `/admin` dashboard with QR check-in scanning, deposit approval, and refund/credit ledger.

## Local Development

```bash
npm install
npm run dev
```

Run tests:

```bash
npm test          # Vitest unit tests
npm run build     # Production build check
npm run test:e2e  # Playwright E2E suite
```

Optional: add `GEMINI_API_KEY` in `.env.local` to enable live Gemini responses in **Ask Volea AI** (otherwise it automatically uses the built-in FAQ fallback).
