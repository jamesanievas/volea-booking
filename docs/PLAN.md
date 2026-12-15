# Volea — Implementation Plan (`docs/PLAN.md`)

**Status:** Phase 0 & Phase 1 complete & merged to `main` (ready for Vercel deploy) · **Repo:** `C:\dev\pickleball-booking-website` (`main`) · **Source of Truth:** `DESIGN.md` & `design-mock/*.html` · **Target:** Tanay, Rizal Portfolio Concept Demo (`Asia/Manila`, `PHP ₱`)

---

## 1. Decision Table

| Date | Decision | Basis |
| :--- | :--- | :--- |
| 2026-12-10 | **Brand & UI scope:** Build **Volea** strictly from `DESIGN.md` and the 7 approved mockups in `design-mock/` (superseding older `plans/00..06` "Point A" drafts). | User-confirmed |
| 2026-12-10 | **Frontend framework:** Use **Next.js (App Router) + React + TypeScript + Tailwind CSS** so Phase 1 ships as a zero-backend portfolio demo while staying SEO/Messenger-preview ready and backend-ready for March 2027 client pitches. | User-confirmed |
| 2026-12-10 | **Phase 1 data & persistence:** Keep all seed data in one file (`src/data/sample-data.ts`, including sample receipt `VL-8492`) with a thin browser `localStorage` overlay so newly submitted demo bookings and `/receipt/VL-XXXX` URLs survive page refreshes. | User-confirmed |
| 2026-12-10 | **Guest deposit model:** Enforce a **40% GCash/Maya static QR deposit** (manual screenshot upload or `Ctrl+V` paste) + **60% balance paid at the venue** with zero user accounts. | User-confirmed |
| 2026-12-10 | **Staff verification & Admin UI:** Exclude any custom Staff Admin UI; in Phase 2+ (if enabled), staff check the club's GCash phone notifications and verify bookings directly in Supabase's built-in table view. | User-confirmed |
| 2026-12-11 | **Image assets:** Copy all 7 local Stitch assets from `media/*.jpeg` into `public/images/` (never reference private `lh3.googleusercontent.com` URLs) so live portfolio images never expire. | User-confirmed |
| 2026-12-10 | **Backend deferral:** Defer database, file storage, and transactional emails to **Phase 2+** (only built later when onboarding a live client). | User-confirmed |
| 2026-12-11 | **Motion & transitions:** Use `DESIGN.md §5` CSS transitions (`150ms` button/control micro-interactions, `250ms` slide-in / `150ms` slide-out on `CheckoutDrawer`, respecting `prefers-reduced-motion`) with zero extra animation libraries. | User-confirmed |
| 2026-12-11 | **TDD & isolated E2E testing:** Use **Vitest + Playwright** via the project-scoped `e2e-testing` skill—work on feature branches, write failing tests first against manually pre-computed PHP values, and run the full regression suite (`npm run test:all`) before merging. | User-confirmed |
| 2026-12-15 | **Portfolio-safe venue, contact & legal disclaimers:** Replaced real BGC/Taguig streets and real-looking contact info with fictional Tanay, Rizal details (`Clubhouse Drive (Demo Location), Tanay, Rizal, Philippines`), dummy phone/QR (`+63 2 8000 0000`, `0900 000 0000`, `Demo QR only`), RFC-reserved `@example.com` emails, `CLUB_CONTACT.messengerUrl` placeholder (`https://example.com/contact` — ready to swap with user's portfolio/contact URL), and demo disclaimers in `CheckoutDrawer` + `ReceiptView` only (Footer kept clean). | User-confirmed |
| 2026-12-15 | **Branding & UI polish:** Added transparent tightly-cropped `128×128` PNG favicon (`public/images/volea-favicon.png`), enlarged navbar (`40px`) and footer (`36px`) logo, standardized `Page | Volea` titles with zero em dashes (`—`) across all pages, removed the hero image lower-left overlay chip, updated the Court Map legend to round dots, and streamlined `CheckoutDrawer` into a calm 2-step layout (`1. Your Details` → `2. Pay 40% Deposit & Upload Proof`) with a sticky submit footer. | User-confirmed |
| 2026-12-15 | **Local dev isolation & repo path:** Moved repo out of OneDrive to `C:\dev\pickleball-booking-website`, separated `next dev --turbopack` (`distDir: ".next-dev"`) from `next build` (`.next`), and isolated Playwright E2E on port `3100` (`reuseExistingServer: false`). | User-confirmed |
| 2026-12-15 | **Volea Club Assistant (Gemini AI):** Reversed the Phase 1 "No AI chat widget" exclusion to add a floating bottom-right **"Ask Volea"** drawer backed by a rate-limited Next.js Route Handler (`/api/assistant`) calling Gemini (`gemini-2.5-flash` via standard `fetch`, zero extra npm dependencies) grounded strictly in `src/data/sample-data.ts`. | User-confirmed |

---

## 2. Feature List

Taken strictly from the 7 approved mockups in `design-mock/` — nothing extra:

- **Shared Layout (`Navbar` & `Footer` across all routes):**
  - Seamless 3-slot transparent navbar over `#F7F5F0`: left Volea logo + wordmark (`/`), centered 5 links (`Home`, `Pickleball`, `Wellness`, `Cafe`, `Contact`), right `Book a Court` primary terracotta pill (`/pickleball`).
  - Clean white footer with Volea logo, `Volea · Metro Manila, Philippines (PHP ₱)`, and the 5 public links.
- **Home (`/` — `home.html`):**
  - Split hero with club hours (`6:00 AM – 10:00 PM`), `Book a Court →` and `Explore Wellness` CTAs, 3-column rate strip (`₱650–₱850 / hr`, `₱850 / class`, `40% QR` / `60% at Venue`), and 16:10 indoor hall hero visual with `Court 1 Open · Today 4:00 PM` chip.
  - "Three Spaces" 3-card showcase (`Pickleball Courts`, `Wellness Studio`, `Club Cafe`) linking to `/pickleball`, `/wellness`, and `/cafe`.
  - `#1C1917` "How It Works" band (`1. Pick Slot`, `2. 40% QR Deposit`, `3. 60% at Venue`) + Facebook Messenger support card (`https://m.me/voleaclub`).
- **Pickleball Court Booking (`/pickleball` — `pickleball.html`):**
  - Interactive top-down SVG Indoor Hall map (`Court 1`–`Court 4`) toggling `Selected` vs `Available`.
  - 6-day date tile selector displaying day, date, and remaining slot count.
  - Hourly time-slot grid grouped by `Morning (6 AM – 12 PM)`, `Afternoon (12 PM – 6 PM)`, and `Evening (6 PM – 10 PM)` with off-peak (`₱650`, `6 AM–4 PM`) and prime (`₱850`, `4–10 PM`) rates, disabled `Reserved` slots, and joined consecutive multi-hour selection (`1-hour` minimum).
  - Sticky `"Your Booking"` guest ticket card showing court photo, selected schedule, hours × rate total, `40% deposit today` / `60% at venue` split, and `Continue to Deposit ₱... →` CTA opening the checkout drawer.
- **Wellness Studio (`/wellness` — `wellness.html`):**
  - Split header with 16:10 Reformer Pilates studio image and `Group Studio Classes` / `1-on-1 Coaches` segmented toggle.
  - 4-day date selector cards with remaining spot counts.
  - Group Studio Classes list (`Reformer Pilates`, `Mobility & Recovery Flow`, `Pickleball Footwork Conditioning`) at `₱850 / class` with coach/studio metadata, remaining spots (`X of Y spots left`), `1–3 Spots` selector, and `Reserve ₱... →` CTA opening the checkout drawer.
  - 1-on-1 Private Coaches cards (`Coach Mara Villanueva`, `Coach Enzo Reyes`) at `₱1,400 / hr` (1-hour minimum) with initials avatar, specialty, selectable time-slot pills, and `Book Coach ₱1,400 →` CTA opening the checkout drawer.
- **Club Cafe (`/cafe` — `cafe.html`):**
  - Walk-in counter header (`Open Daily 6:30 AM – 9:30 PM · Walk-In Counter`).
  - "Courtside Signatures" 3-card photo showcase (`Ceremonial Iced Matcha ₱220`, `Calamansi Cold Brew Tonic ₱210`, `Miso Salmon Rice Bowl ₱380`).
  - Read-only 3-column dotted-leader menu (`Espresso & Ceremonial Matcha`, `Cold Brew & Electrolyte Tonics`, `Recovery Grain Bowls & Toast`).
- **Contact & Location (`/contact` — `contact.html`):**
  - Facebook Messenger front-desk card (`https://m.me/voleaclub`).
  - Club details card (`34th Street, Bonifacio Global City, Taguig, Metro Manila`, Courts & Studio `6:00 AM – 10:00 PM`, Club Cafe `6:30 AM – 9:30 PM`, `+63 2 8842 9104`, `hello@voleaclub.ph`).
  - Custom SVG BGC vector street map (`34th Street`, `30th Street`, `9th Avenue`, `BGC Park`, `Volea · BGC` pin) + `Basement Parking` and `Grab & Drop-Off Bay` notes.
- **40% QR Checkout Drawer (`CheckoutDrawer` overlay — `checkout-drawer.html`):**
  - Right-side `460px` slide-over drawer over subtle backdrop scrim with close button.
  - Selection summary & PHP split (`Total`, `40% GCash / Maya Deposit Now`, `60% Balance at Venue`).
  - Static GCash/Maya QR SVG box (`Volea Club`, `0917 842 9104`) with `Copy Number` button.
  - Guest fields (`Full Name`, `Email`, `Mobile (+63)`, optional `GCash/Maya Ref #`) + payment proof box supporting file upload and `Ctrl+V` clipboard paste (`JPG/PNG/WebP <= 5MB`) + `Submit Proof & Lock Slot` CTA routing to `/receipt/[code]`.
- **Guest Online Receipt (`/receipt/[code]` — `guest-receipt.html`):**
  - Centered receipt ticket with `Pending Staff Verification` status badge and guest email notice.
  - Booking code (`VL-XXXX`, including pre-seeded `VL-8492`) + check-in QR SVG, guest/reservation/schedule summary rows (`Asia/Manila`), immutable `Total` / `40% Paid via QR` / `60% Due at Front Desk` breakdown, and `Message on Messenger` link.

---

## 3. Won't-Build List

- **No user accounts, login, signup, or member profiles** — 100% frictionless guest checkout tracked by booking code (`VL-XXXX`).
- **No cafe online ordering, shopping cart, or pickup scheduling** — `/cafe` is strictly a walk-in menu preview.
- **No automated payment gateways (PayMongo, Xendit, Stripe, cards)** — all deposits use the static GCash/Maya QR + screenshot upload flow.
- **No live human support chat box** — AI concierge handles club Q&A from `sample-data.ts`; human front-desk inquiries still route to Facebook Messenger (`CLUB_CONTACT.messengerUrl`).
- **No custom staff admin dashboard UI** — excluded from scope; real-world verification uses the club's GCash app notifications + Supabase's built-in table editor if Phase 2+ is enabled.
- **No dark-mode switcher UI** — all screens render in `DESIGN.md`'s locked warm-stone light palette (`#F7F5F0`).

---

## 4. Phases & Tech Stack

### Stack Justifications (1 Line Each)

- **Next.js (App Router):** Provides folder-based routing, Google SEO + Facebook Messenger link previews for PH clients, and built-in Server Actions ready for Phase 2+ without a rewrite.
- **React:** Drives interactive client state for court SVG selection, slot/spot pickers, class/coach toggles, and the slide-over checkout drawer.
- **TypeScript:** Enforces strict data contracts on `src/data/sample-data.ts` and prevents `NaN` or rounding errors in PHP (`₱`) `40% / 60%` deposit calculations.
- **Tailwind CSS:** Maps `DESIGN.md` color tokens, typography (`Bricolage Grotesque` + `DM Sans`), radii, and shadows directly from the approved HTML mockups with zero CSS bloat.
- **Browser Web APIs (`localStorage`, Clipboard, File):** Persists Phase 1 demo bookings across refreshes and powers `Copy Number` + `Ctrl+V` screenshot paste with zero extra dependencies.
- **Vitest + Playwright:** Runs fast TDD unit/state tests (`npm test`) and isolated full-browser E2E regression tests (`npm run test:e2e`) against manually pre-computed PHP expected outputs.
- **Vercel:** Deploys the live portfolio and March 2027 client-pitch URL on a free tier with automatic Next.js builds.
- **Supabase *(Phase 2+ only, if needed)*:** Replaces `sample-data.ts` + `localStorage` with shared Postgres slot locking, private GCash screenshot storage, and a built-in spreadsheet view for staff verification.
- **Resend + Zod *(Phase 2+ only, if needed)*:** Validates server-side booking submissions and sends front-desk alerts plus guest confirmation emails upon verification.

### Build Phases

#### Phase 0: Setup, Design Tokens & Local Assets
- [x] Create feature branch (`feat/phase-0-setup`); scaffold Next.js (App Router) + TypeScript + Tailwind CSS; configure `DESIGN.md` colors, radii, shadows, motion tokens (`150ms` `state-change`, `250ms` `surface-enter`, `150ms` `surface-exit`), `Bricolage Grotesque` & `DM Sans` (`next/font/google`), and `Material Symbols Outlined`.
- [x] Configure **Vitest** (`npm test`), **Playwright** (`npm run test:e2e`), and `npm run test:all` per `.agents/skills/e2e-testing/SKILL.md`.
- [x] Copy all 7 local assets from `media/*.jpeg` (`volea-logo.jpeg`, `volea_indoor_pickleball_courts.jpeg`, `volea_wellness_studio.jpeg`, `volea_club_cafe.jpeg`, `volea_ceremonial_iced_matcha.jpeg`, `volea_calamansi_cold_brew_tonic.jpeg`, `volea_miso_salmon_rice_bowl.jpeg`) into `public/images/`.
- [x] Implement shared `<Navbar>` and `<Footer>` inside `src/app/layout.tsx` with working route stubs (`/`, `/pickleball`, `/wellness`, `/cafe`, `/contact`, `/receipt/[code]`).
- **Quick Test:** `npm run test:all` (`npm test && npm run build && npm run test:e2e`) passes with 0 errors; opening `localhost:3000` renders `#F7F5F0` stone canvas, exact `DESIGN.md` fonts, local logo, and working navigation across all 5 top-level links.

#### Phase 1: Mock-Data Frontend (`src/data/sample-data.ts`) & Portfolio Deploy
- [x] **Slice 1A — Data & Money Math (TDD first):** Follow `e2e-testing` to write failing `Vitest` assertions with manually pre-computed PHP outputs first, then put all 4 courts, hourly slots, 3 studio classes, 2 coaches, cafe signatures + 12 menu items, Tanay, Rizal demo contact info, seeded receipt `VL-8492`, `40% / 60%` PHP calculator, and `localStorage` booking overlay in `src/data/sample-data.ts`.
- [x] **Slice 1B — Showcase Routes:** Build `Home` (`/`), `Cafe` (`/cafe`), and `Contact` (`/contact`) matching `design-mock/` 1:1 with per-page metadata.
- [x] **Slice 1C — Interactive Booking Routes (TDD first):** Write slot-adjacency and wellness spot-capacity tests first, then build `Pickleball` (`/pickleball`) SVG court map, date tiles, consecutive slot picker, and sticky `"Your Booking"` ticket plus `Wellness` (`/wellness`) class/coach toggle, date cards, spot count dropdown, and coach slot pills.
- [x] **Slice 1D — Checkout Drawer, Receipt & Motion Polish (TDD + E2E):** Built the `460px` 2-step `CheckoutDrawer` (`Copy Number`, guest form validation, `<= 5MB` JPG/PNG/WebP upload + `Ctrl+V` paste) with `DESIGN.md §5` `250ms` slide-in / `150ms` slide-out transitions, `150ms` tactile button/slot feedback, and `prefers-reduced-motion` safety, creating `VL-XXXX` in `localStorage` and redirecting to `/receipt/[code]`.
- [x] **Phase 1 Finish:** Polished CSS-only micro-interactions (sticky frosted navbar, tactile CTAs/booking controls, sliding `/wellness` tab pill, `CheckoutDrawer` timings + focus trap + `"Copied ✓"` + proof reveal, Home hero entry fade, global `prefers-reduced-motion: reduce`), switched Navbar/Footer to transparent `public/images/volea-logo.png`, updated `public/images/volea-favicon.png` with `#F7F5F0` bordered tile, verified `npm run test:all`, and merged `feat/phase-1-frontend` into `main` + pushed for Vercel deploy.
- **Quick Test:** `npm run test:all` passes (`16/16` Vitest, clean `next build`, `4/4` Playwright E2E) — pre-computed assertions confirm `2 × ₱850 = ₱1,700` splits to `₱680` + `₱1,020` (and mixed `3–5 PM` = `₱1,500` → `₱600` + `₱900`); `/receipt/VL-8492` loads directly; Playwright E2E submits a Court 1 booking with a PNG proof, opens `/receipt/VL-XXXX`, survives a browser Refresh, and marks that court slot `Reserved` on `/pickleball`.

#### Phase 2+: Live Client Backend *(Optional — Build Later Only When Needed)*
- *Decision Gate:* Begin only when onboarding a paying club client requiring shared multi-device availability and real email receipts.
- [ ] Add Next.js Server Actions + `Zod` validation, replacing `localStorage` writes with `Supabase` Postgres (`bookings` table with unique court/slot constraint) and private `Supabase Storage` for payment screenshots.
- [ ] Connect `Resend` to email the front desk on new deposit submissions and email the guest confirmation when staff flip status from `Pending` to `Verified` in Supabase.
- **Quick Test:** Submit a booking with a `1MB` screenshot in Browser A; verify the slot immediately shows `Reserved` in an incognito Browser B, the image is stored privately in Supabase Storage, and marking the row `Verified` delivers the confirmation email.
