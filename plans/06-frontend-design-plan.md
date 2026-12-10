# 06 — Lesson 11 Frontend Design Plan & Stitch Roadmap (`Point A`)

**Status:** Ready for Lesson 11 execution in Google Stitch (No app code yet — code waits until Lesson 13)  
**Brand Name:** **Point A** (`logo-icon.png`: deep navy `"A"` + pickleball point)  
**Exit Proof for Lesson 11:** Approved single-screen mockups + extracted `DESIGN.md` + `AGENTS.md` updated with `"All UI must follow DESIGN.md. Do not invent colors, fonts, or spacing."`

---

## 1. Goal & Observable Success Criteria

Create a clean, cohesive, zero-slop frontend visual mockup for **Point A** (an **indoor** Metro Manila Pickleball, Wellness Studio & Cafe establishment) one screen at a time in Google Stitch, following Lesson 11 of the AI-Native Web Dev Playbook.

Success means:
1. **Zero AI-template tells:** No emoji icons, no pastel pill eyebrows (`01 · PICKLEBALL`), no random italicized words inside headlines, and no backend jargon.
2. **AirRoam-inspired architectural cleanliness & organization:** Inset rounded hero container with a docked center-tab navbar, integrated quick-slot finder bar inside the hero, clean split header + 4-photo indoor bento gallery, bold rounded accent band for 3-step guest booking, and an inset dark-navy footer card with a Messenger CTA banner.
3. **100% Indoor venue fidelity:** All court, wellness studio, and cafe imagery and copy reflect an air-conditioned, glare-free **indoor** facility (no outdoor fences, palm trees, or sun/rain copy).
4. **Strict v1 scope fidelity:** Top navigation shows only the 5 public pages (`Home`, `Pickleball`, `Wellness`, `Cafe`, `Contact`) + `Book a Court` CTA — zero login/account buttons, zero cafe cart/ordering, zero AI chat bubble.
5. **Locked `DESIGN.md` at exit:** Every hex token, `Sora` type scale step, spacing value, radius, shadow, and button/card/input rule is extracted strictly from the approved mockup before moving to Lesson 12/13.

---

## 2. Scope

### Included (Lesson 11 — Design Mockups Only)
* **3-Box Spec** (`State`, `Action`, `Outcome`) for all customer-facing views.
* **Stitch Mockup Screens** (Homepage final touch-up first, then the 6 remaining customer views generated from the locked `Point A — Home` design system):
  1. `/` — Homepage (finalized: no green dot above `<h1>`, `Explore Wellness` 2nd hero button, aligned bottom `#0A1D56` 3-step + Messenger band, pure `#FFFFFF` navbar).
  2. `/pickleball` — Date selector, 4 courts (`₱650–₱850/hr`), and hourly slot picker (`>= 1h`).
  3. `/pickleball` (Drawer State) — Shared `<BookingCheckoutDrawer />` open on the right showing exact 40% QR deposit (`₱680`) / 60% venue balance (`₱1,020`), static GCash/Maya QR, guest inputs, and screenshot paste/upload dropzone.
  4. `/wellness` — Segmented toggle (`Group Classes` at `₱850` with live spot counts vs. `1-on-1 Coaches` at `₱1,400/hr`).
  5. `/cafe` — Read-only Cafe showcase (`6:30 AM – 9:30 PM`), signature drinks & recovery bowls (zero cart/ordering).
  6. `/contact` — Metro Manila map/address, club & cafe hours, phone/email, and `Chat on Messenger` CTA.
  7. `/receipt/[code]` — Unlisted live Guest Receipt (`Pending Verification`, Booking Code `PA-8492` + QR, `40% Paid / 60% Due at Venue`).
* **`DESIGN.md` extraction** once the mockups are approved.

### Excluded (Do Not Build or Prompt in Lesson 11)
* Writing React/Next.js/Vite application code, database schemas, validation, or backend endpoints (deferred to Lesson 13+).
* Asking Stitch for `"3 designs in different styles"` in one prompt (causes generic AI averaging).
* Customer login, sign-up, profiles, cafe online ordering/cart, PayMongo/Stripe checkout, or AI Concierge chat bubbles.

---

## 3. Settled Decisions & Rationale

| Decision Area | Chosen Approach | Basis | Rationale |
| :--- | :--- | :--- | :--- |
| Design Workflow | Pure Lesson 11 in Google Stitch (1 screen per prompt, 1 change per follow-up) | User-confirmed (Q1) | Matches the AI-Native Playbook bottleneck rule; prevents jumping to code before visual sign-off. |
| Main Visual Reference | `AirRoam` landing page screenshot (clean inset containers, docked center-tab navbar, hero booking bar, bento gallery, color-blocked rounded bands) | User-confirmed (Major update) | Maps 1-to-1 onto Point A's Blue + Green + White palette (swapping AirRoam's orange accent to Club Green `#127848`) with strong visual organization. |
| Venue Environment | Strictly **Indoor** establishment (indoor courts, indoor studio, indoor cafe) | User-confirmed | Prevents misleading outdoor/sunlit imagery (`pb-bg.jpg` has outdoor fences/trees, so Stitch should use indoor court imagery unless replaced by real indoor venue photos). |
| Brand Name | **Point A** | User-confirmed (Q2) | Directly reflects `media/logo-icon.png` (the `"A"` mark paired with the pickleball dot). |
| Typography (`max 2 fonts`) | **All `Sora`** (single Google Font family, weight-driven) | User-confirmed (Q3) | Mirrors Apple/Tarsi clarity (`600–700` tight `-0.03em` headings, `400–500` body & `₱` rates) while letting the `"A"` logo own the calligraphic curve. |
| Color & Single Accent Rule | Canvas `#FFFFFF` / `#F5F7FA`; Structural Ink `#0A1D56` (Deep Logo Navy); Single Accent `#127848` (Club Green) | User-confirmed (Q4) | Keeps Green, Blue, and White unified without two competing button colors; obeys Lesson 11's `one accent color, no gradients` limit. |
| Homepage Flow | Inset Rounded Indoor Hero (with docked top-center navbar + bottom quick-finder bar) → Indoor Club Highlights Strip → Split Header + 4-Photo Indoor Bento Grid → 3 Space/Rate Cards → Bold Green/Blue Rounded 3-Step Guest Checkout Band → Inset Dark Navy Footer with Messenger Banner | User-confirmed (AirRoam update) | Mirrors AirRoam's organized, rhythmic section containers while staying 100% faithful to Point A's 5-page guest-booking scope. |

---

## 4. Lesson 11 Step 1 — The 3-Box Spec (Core Screens)

| Screen | 1. State (Mock Data Shown) | 2. Action (What Guest Does) | 3. Outcome (What Changes on Screen) |
| :--- | :--- | :--- | :--- |
| **1. Homepage (`/`)** | Brand pitch, `pb-bg.jpg` hero frame, `Daily 6:00 AM – 10:00 PM`, `From ₱650/hr`, 3 alternating space rows (Courts, Wellness, Cafe), 3-step 40% QR guest flow, Messenger CTA. | Scrolls the 3 spaces and clicks `Book a Court`, `Explore Wellness`, `View Menu`, or `Chat on Messenger`. | Navigates to `/pickleball`, `/wellness`, `/cafe`, `/contact`, or opens `m.me/...` (no login wall). |
| **2. Pickleball (`/pickleball`)** | Date picker (`Asia/Manila`), 4 hardcourts (`₱650–₱850/hr`), hourly open/booked time grid (`min 1 hr`), shared Checkout Drawer. | Selects date, court, and hour block (`>= 1h`); enters Name/Email/Mobile and pastes/uploads 40% GCash/Maya screenshot. | Selected slot highlights in Club Green → Checkout Drawer opens with exact 40% deposit / 60% venue balance in `₱` → submits to live receipt view. |
| **3. Wellness (`/wellness`)** | Segmented toggle (`Group Classes` with remaining seats vs. `1-on-1 Coaches` hourly), session cards in `₱`, shared Checkout Drawer. | Toggles mode, picks a class session (and spot count) or 1-on-1 coach hour, uploads 40% QR payment proof in drawer. | Same `<BookingCheckoutDrawer />` opens with normalized selection & `₱` split → submits to live receipt view. |

*(Showcase routes `/cafe` and `/contact` are static read-only views with zero form state: `/cafe` displays categorized menu items & counter hours; `/contact` displays address, hours, and the `m.me/...` Messenger button.)*

---

## 5. Phase-by-Phase Lesson 11 Roadmap

### Phase 1: Screen 1 — Homepage Mockup in Stitch
* **Outcome:** One approved **Point A** Homepage mockup (`Split Athletic` refined with `Sora` and zero AI slop).
* **Prerequisites:** Attach the `Home — Split Athletic` screenshot + `media/logo-icon.png` + `media/pb-bg.jpg` (do **not** attach `.md` files).
* **Work:**
  - [ ] Upload `Home — Split Athletic` screenshot + `logo-icon.png` + `pb-bg.jpg` (or refine directly on the existing Stitch canvas) using the locked Screen 1 prompt.
  - [ ] Apply the **one-change-per-follow-up** rule for any minor tweaks.
  - [ ] Save the approved Homepage HTML/CSS export (and its Pickleball, Wellness, and Cafe photos into `media/`).
* **Acceptance Checks:**
  - [ ] Navbar stays light so `logo-icon.png` is crisp, showing only `Home`, `Pickleball`, `Wellness`, `Cafe`, `Contact`, and `Book a Court` (no Login/Sign Up).
  - [ ] Zero emojis, zero gradients, zero pastel pill eyebrows, zero italicized single words in headings, and `pb-bg.jpg` is unobstructed on the right side of the split hero.

### Phase 2: Remaining Screens (One Screen Per Prompt)
* **Outcome:** Matching Stitch mockups for `/pickleball` (+ shared Checkout Drawer), `/wellness`, `/cafe`, and `/contact`.
* **Prerequisites:** Phase 1 Homepage approved so its exact header, `Sora` hierarchy, `#0A1D56` ink, and `#127848` accent carry forward unchanged.
* **Work:**
  - [ ] Prompt **Screen 2 (`/pickleball` + Checkout Drawer)** as a single screen matching Phase 1's visual system.
  - [ ] Prompt **Screen 3 (`/wellness`)** reusing the exact same header, card borders, and Checkout Drawer.
  - [ ] Prompt **Screens 4 & 5 (`/cafe` read-only menu, `/contact` Messenger & directions)** if full 5-page visual parity is desired before Lesson 13.
* **Acceptance Checks:**
  - [ ] `/cafe` has zero cart/order buttons; `/pickleball` and `/wellness` share one identical 40% QR deposit drawer in `₱`.

### Phase 3: Extract `DESIGN.md` & Lock `AGENTS.md` (Lesson 11 Exit Gate)
* **Outcome:** Lesson 11 exit proof committed to Git.
* **Prerequisites:** Approved mockup HTML/screenshots from Phases 1–2.
* **Work:**
  - [ ] Save the approved mockup file(s) into `design-mock/` (replacing the earlier draft).
  - [ ] Extract `DESIGN.md` strictly from the approved mockup: hex colors (light/surface/ink/accent), `Sora` type scale, spacing scale, border radii, shadow style, and button/card/input rules.
  - [ ] Add `All UI must follow DESIGN.md. Do not invent colors, fonts, or spacing.` to `AGENTS.md`.
  - [ ] Preview in browser, verify *"yes, that's the one"*, and commit.
* **Acceptance Checks:**
  - [ ] `DESIGN.md` contains zero invented tokens not present in the approved mockup.
  - [ ] `AGENTS.md` enforces `DESIGN.md` before moving to Lesson 12/13.

---

## 6. Dependencies, Remaining Uncertainties & First Actionable Step

* **Dependencies:** Phase 1 → Phase 2 → Phase 3 strictly sequential (Screen 1 locks the visual system that Screens 2–5 copy).
* **Note on Existing Untracked Draft:** `design-mock/index.html` and `design-mock/styles.css` from before switching to Lesson 11 are currently untracked; leave them uncommitted and overwrite them once your Stitch mockup is approved in Phase 3.
* **Remaining Uncertainties (Non-blocking for Phase 1 mockup):**
  * Exact Metro Manila street address, final court count/hourly `₱` rates, and official Facebook Messenger handle (clean realistic Manila placeholders work for Lesson 11–13 mock data).
* **First Actionable Step:** Attach your `Home — Split Athletic` screenshot alongside `media/logo-icon.png` and `media/pb-bg.jpg` in Stitch (or select the `Home — Split Athletic` frame directly on your Stitch canvas) and run the updated **Screen 1 Homepage Prompt**.
