# Volea Brand & Visual Redesign Roadmap ("Modern Racquet Club")

## 1. Status, Goal, and Success Criteria

- **Status:** Ready for implementation (planning complete; implementation not yet started or authorized).
- **Goal:** Transform Volea Sports & Wellness Club from a generic warm-beige/terracotta SaaS-card template into an unmistakable **Modern Racquet Club** identity grounded in Volea's real business (4 indoor clay-accented pickleball courts, Reformer Pilates studio, and courtside cafe in Tanay, Rizal) — improving visual hierarchy, typographic authority, and guest booking guidance across the site.
- **Observable Success Criteria:**
  1. `DESIGN.md`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, and `public/images/volea-logo.svg` reflect the **Club Pine (`#143326`), Chalk (`#F7F8F5`), and Court Clay (`#C2410C`)** system and **`Newsreader` + `DM Sans`** typography with zero leftover warm-beige (`#F7F5F0` / `#EFECE6`) or charcoal (`#1C1917`) light-mode defaults.
  2. The homepage (`src/app/page.tsx`) replaces equal-weight `rounded-[24px]` shadowed cards and generic ALL-CAPS eyebrows with an **Architectural Court-Grid Editorial** layout: asymmetric hero, immediate **Quick-Start Rail** (clearly distinguishing bookable vs. walk-in spaces), asymmetric **Pickleball Flagship** row above a ruled **Wellness / Cafe** split using real club photography, and a **Deep Club-Pine (`#143326`)** walkthrough + 3-step booking band with no nested white SaaS cards and no competing `View Demo Admin` CTA.
  3. Subpages (`/pickleball`, `/wellness`, `/cafe`, `/contact`, Checkout Drawer, Receipt) inherit the new palette and typography cleanly and are aligned to sharper architectural radii (`8px–12px`), 1px court-line rules, and clean sentence-case headings without breaking any booking logic, accessibility, or Playwright E2E tests.
  4. `npm run build`, unit/Vitest tests, and Playwright E2E suites pass with WCAG AA contrast verified for all Pine/Chalk/Clay pairings.

---

## 2. Scope

### Included
- **Design System & Brand Assets:** Updating `DESIGN.md` (single source of truth per `AGENTS.md`), `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx` (`Newsreader` + `DM Sans`), `public/images/volea-logo.svg` (recoloring the dark wing from `#1C1917` to `#143326`), and `public/images/volea-favicon.svg`.
- **Global Chrome:** `src/components/Navbar.tsx` (crisp hairline bottom border on scroll, `Newsreader` wordmark, clean active states) and `src/components/Footer.tsx` (retaining quiet `Demo Admin` utility link).
- **Homepage Overhaul:** Full layout and hierarchy redesign of `src/app/page.tsx` and hero/media framing (`src/components/HeroPhotoReel.tsx`, `src/components/HeroShowcaseVideo.tsx`).
- **Targeted Subpage Surface Polish:** Aligning surface radii, 1px hairline dividers, and heading/button chrome (removing ALL-CAPS tracked-out eyebrows and trailing `→` arrows) across `/pickleball`, `/wellness`, `/cafe`, `/contact`, `src/components/CheckoutDrawer.tsx`, and `src/components/ReceiptView.tsx` while keeping existing booking mechanics and accessible DOM hooks intact.

### Excluded
- Dark mode token redesign (deferred; existing `dark-*` tokens remain untouched unless requested later).
- Structural redesign of `/admin` (`src/components/AdminDashboard.tsx`) or changes to backend APIs, availability logic, or database/storage layers.
- Reshooting or regenerating club photography/videos (the new palette is specifically calibrated to harmonize with existing `volea_indoor_pickleball_courts.webp`, `volea_wellness_studio.webp`, and `volea_club_cafe.webp`).
- New booking features (e.g., cross-page URL pre-filtering from the homepage).

---

## 3. Decisions and Rationale

| Decision | Choice | Rationale | Basis |
| :--- | :--- | :--- | :--- |
| Brand Positioning | **Modern Racquet Club** (Crisp Court Heritage) | Pickleball is the primary booking driver; racquet-club heritage differentiates Volea from generic cafe/spa templates while elevating Pilates and coffee. | **User-confirmed** (Q1: A) |
| Color System | **Club Pine (`#143326`), Chalk (`#F7F8F5`), Court Clay (`#C2410C`)** | Replaces overused warm-beige/charcoal; connects Tanay's greenery, classic racquet clubs, and the actual burnt-clay indoor courts in club photography without reshooting assets. | **User-confirmed** (Q2: B) |
| Typography | **`Newsreader` (Display) + `DM Sans` (UI/Body/Tabular)** | Creates clear editorial authority on headlines and wordmark while keeping court grids, times, and `₱` prices fast and scannable in `DM Sans` (`tabular-nums`). | **User-confirmed** (Q3: A) |
| Homepage Layout & User Guidance | **Architectural Court-Grid Editorial + Quick-Start Rail** | Eliminates flat SaaS-card repetition; gives Pickleball flagship hierarchy; guides first-time guests immediately into what requires booking vs. walk-in. | **User-confirmed** (Q4: A) |
| Redesign Scope | **Brand System + Homepage Overhaul + Targeted Subpage Polish** | Delivers one unified club identity across every guest-facing route while protecting booking flows and Playwright E2E stability. | **User-confirmed** (Q5: A) |
| Homepage Space Media | Replace flat terracotta-blob SVGs (`SpaceCardIllustrations.tsx`) on Home with real club photography (`volea_indoor_pickleball_courts.webp`, `volea_wellness_studio.webp`, `volea_club_cafe.webp`) | Real architectural photos reinforce the Modern Racquet Club identity far better than generic spot illustrations. | **Assumption** (confirm before deleting `SpaceCardIllustrations.tsx` if reused elsewhere) |

---

## 4. Implementation Plan

### 4.1 Compact Design Token System

#### Color Palette (Light Mode — Active)
| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Chalk Canvas** | `light-background` / `light-surface-container-low` | `#F7F8F5` | Crisp mineral chalk page background across all screens |
| **Pure Surface** | `light-surface` / `light-surface-container-lowest` | `#FFFFFF` | Booking drawers, receipt, crisp editorial panels |
| **Chalk Tint** | `light-surface-container` / `pool-tint` | `#ECEFEA` | Secondary pill buttons, subtle control fills |
| **Court Line (Divider)** | `light-outline-variant` / `light-surface-container-high` | `#D5DDD7` | 1px architectural court-line rules, borders, secondary hover |
| **Club Pine (Primary Ink)** | `brand-navy` / `light-on-surface` / `light-inverse-surface` | `#143326` | Headings, active nav, selected date cards, dark editorial bands |
| **Pine Slate (Muted Ink)** | `light-on-surface-variant` / `light-secondary` | `#46564E` | Body copy, inactive nav links, secondary labels |
| **Mineral Outline** | `light-outline` / `light-tertiary` | `#697870` | Captions, map labels, muted metadata |
| **Court Clay (Primary Accent)** | `light-primary` | `#C2410C` | Primary booking CTAs, confirmed/active court states, focus rings (max 1 primary CTA per viewport block) |
| **Deep Clay (Hover)** | `light-primary-container` | `#9A3412` | Primary CTA hover fill & border |
| **Clay Soft Tint** | `court-tint` / `court-border` | `#FFF1EB` / `#FED7AA` | Soft status badges, selected option tints |
| **Dark-Band Accent** | `light-inverse-primary` | `#FDBA74` | Subtle highlight text/numbers on `#143326` Club Pine bands |
| **Error** | `light-error` | `#BA1A1A` | Form validation & error banners (`#FFDAD6` container) |

*(Note: Keeping existing Tailwind token keys like `brand-navy` mapped to `#143326` avoids risky mass-renames across untouched components while updating the visual value globally.)*

#### Typography
- **Display / Headings / Wordmark (`font-display`, `font-headline`):** `Newsreader` (`next/font/google`, weights `400, 500, 600`, optical sizing enabled via CSS `font-optical-sizing: auto`).
  - Hero `H1`: `56px`–`62px` desktop (`36px` mobile), `line-height: 1.04`, `tracking: -0.025em`, `font-weight: 500` (medium editorial authority — not heavy/clunky).
  - Subpage `H1`: `42px`–`46px` desktop (`30px` mobile), `line-height: 1.08`, `tracking: -0.02em`, `font-weight: 500`.
  - Section `H2`: `34px`–`38px` desktop (`26px` mobile), `line-height: 1.12`, `tracking: -0.02em`, `font-weight: 500`.
  - Navbar Wordmark: `Newsreader` `600` `20px`, `tracking: -0.02em`.
- **UI / Body / Numerals (`font-title`, `font-body`, `font-label`, `font-mono`):** `DM Sans` (`400, 500, 600, 700`), `tabular-nums` on all `₱` prices, hours, slots, phone numbers, and receipt codes.
- **Line Lengths:** Body copy capped at `44ch`–`62ch` (well under 80ch).

#### Structural Geometry & Radii (Replacing the SaaS-Card Kit)
- Replace bubbly `rounded-[24px]` shadowed cards with **architectural radii**:
  - Primary containers / media frames / cards: `rounded-[12px]` (or `rounded-[8px]` for sharp editorial grids) with `1px solid #D5DDD7` court-line borders instead of heavy `shadow-elevated-card` everywhere.
  - Reserve elevation shadows for truly floating layers: Checkout Drawer, dropdown pickers, and sticky summaries.
  - Primary CTAs stay tactile (`rounded-full` or `rounded-[8px]` in drawers) with clean flat/crisp hover states rather than glossy multi-stop gradients.

#### Design Principles & Pass-2 Self-Critique
Before finalizing this plan, we audited the draft against generic template tells:
1. **Removed non-sequential numbering:** The initial Quick-Start Rail wireframe used `01 / 02 / 03` markers, which is a template tell because Courts, Wellness, and Cafe are parallel spaces, not a sequence. **Revision:** Replace numbers on the Quick-Start Rail with plain action tags (`Book Online`, `Reserve Session`, `Walk-In Daily`) and reserve `1 / 2 / 3` strictly for the sequential 3-step reservation flow.
2. **Removed generic chrome:** Strip ALL-CAPS tracked-out eyebrows (`INSIDE VOLEA`, `OUR SPACES`, `GUEST EXPERIENCE`), strip trailing `→` arrows from buttons/links, and keep headlines clean sentence-case with zero single-word italic/color accent tricks.
3. **One memorable anchor:** Spend boldness on the **Club Pine (`#143326`) + `Newsreader` editorial contrast + 1px court-line architectural grid**—keeping motion restrained to user-triggered state changes and a single subtle hero load reveal.

---

### 4.2 Homepage Layout & User Guidance Architecture (`src/app/page.tsx`)

```text
[ Navbar: Volea (Newsreader 600) | Home  Pickleball  Wellness  Cafe  Contact | Ask Volea ]
------------------------------------------------------------------------------------------
  HERO (Left-aligned 5-col copy + 7-col sharp 12px-radius 16:10 court film)
  H1 (Newsreader 58px, Club Pine):
    Indoor pickleball, Reformer Pilates, and courtside coffee in Tanay.
  Lead (DM Sans 17px, Pine Slate, max 42ch):
    Four cushioned acrylic hardcourts, a sunlit studio, and daily espresso under one roof.
  CTAs: [ Book a Court (Court Clay) ]   [ Explore Wellness (Chalk Tint) ]
------------------------------------------------------------------------------------------
  QUICK-START RAIL (1px top & bottom court-line rules, 3 equal ruled columns)
  | Pickleball Courts        | Wellness Studio           | Club Cafe                    |
  | Book Online · 6a–10p     | Reserve Session · 6a–10p  | Walk-In Daily · 6:30a–9:30p  |
  | 4 indoor hardcourts      | Pilates & 1-on-1 coaching | Espresso, matcha & bowls     |
------------------------------------------------------------------------------------------
  SPACES (Asymmetric Hierarchy — zero identical shadowed cards)
  Row 1 (Flagship): 12-col split — 7-col real court photo + 5-col ruled editorial panel
    "Four indoor hardcourts built for year-round play" · specs · [ Reserve a Court ]
  Row 2 (Ruled 2-col split with 1px center divider):
    Left: Wellness Studio (real photo + copy + link) | Right: Club Cafe (real photo + copy + link)
------------------------------------------------------------------------------------------
  DEEP CLUB-PINE BAND (#143326 full-bleed background, white & #FDBA74 accents)
  Top: Walkthrough film (HeroShowcaseVideo) framed cleanly with 1px white/15 border
  Bottom: 3-step sequential reservation flow (1. Choose activity | 2. Confirm online | 3. Arrive & play)
          separated by 1px vertical hairlines (no white cards inside dark box) + Contact CTA
  (Note: "View Demo Admin" stays quietly in Footer.tsx — removed from homepage band)
------------------------------------------------------------------------------------------
[ Footer: Volea | Nav links + Demo Admin | Concept note & Policies ]
```

---

### 4.3 Verified Files to Modify & Reuse
- **Design System & Config:**
  - `DESIGN.md` — Update palette, typography (`Newsreader` + `DM Sans`), radii, shadow restraint, and component rules.
  - `tailwind.config.ts` — Update light-mode color tokens (`brand-navy` → `#143326`, `light-background` → `#F7F8F5`, `light-surface-container` → `#ECEFEA`, `light-outline-variant` → `#D5DDD7`, `light-on-surface-variant` → `#46564E`, `light-outline` → `#697870`), `fontFamily.display` / `headline` → `var(--font-newsreader)`, and refined `borderRadius` / `boxShadow` values.
  - `src/app/layout.tsx` — Swap `Bricolage_Grotesque` for `Newsreader` (`weight: ["400", "500", "600"]`, `variable: "--font-newsreader"`).
  - `src/app/globals.css` — Update hardcoded hex values (`#f7f5f0`, `#1c1917`, `#57534e`, `#e5e0d8`, `#efece6`, scrollbar colors, `<select>` picker colors, button shadows/gradients) to the Club Pine / Chalk / Court Clay tokens.
  - `public/images/volea-logo.svg` & `public/images/volea-favicon.svg` — Update the dark structural wing `#1C1917` → `#143326`.
- **Global Chrome:**
  - `src/components/Navbar.tsx` — Refine wordmark to `Newsreader 600 20px`, crisp hairline border on scroll (`border-brand-navy/10`), and subtle hover treatment without flashy terracotta auras.
  - `src/components/Footer.tsx` — Update divider/surface styling to crisp chalk & 1px court-line rules.
- **Homepage:**
  - `src/app/page.tsx` — Implement the Architectural Court-Grid Editorial layout, Quick-Start Rail, Asymmetric Spaces showcase with real photos, and Deep Club-Pine band.
  - `src/components/HeroPhotoReel.tsx` & `src/components/HeroShowcaseVideo.tsx` — Align corner radius (`rounded-[12px]`) and subtle hairline frame (`ring-1 ring-brand-navy/10`) to match the architectural aesthetic.
- **Subpages (Targeted Surface Polish):**
  - `src/components/PickleballBooking.tsx`, `src/components/WellnessBooking.tsx`, `src/app/cafe/page.tsx`, `src/app/contact/page.tsx`, `src/components/CheckoutDrawer.tsx`, `src/components/ReceiptView.tsx` — Align card radii (`rounded-[12px]` + 1px `border-light-outline-variant`), remove ALL-CAPS eyebrows & trailing `→` link chrome, and update Contact hero dark gradient from espresso charcoal to Deep Club Pine (`#143326`).

### 4.4 Validation Approach
- **Build & Typecheck:** `npm run build` and `npx tsc --noEmit`.
- **Automated Tests:** Run existing Vitest unit tests and Playwright E2E suite (`npx playwright test`) to verify zero broken booking flows, selectors, or visual regressions.
- **Visual & Accessibility Audit:** Inspect desktop (`1440px`) and mobile (`390px`) views across `/`, `/pickleball`, `/wellness`, `/cafe`, `/contact`, and `/receipt/VL-8492`; verify WCAG AA contrast (≥ 4.5:1 body, ≥ 3:1 large display) on `#143326` on `#F7F8F5`, `#46564E` on `#F7F8F5`, and `#FFFFFF` on `#C2410C` and `#143326`; verify `prefers-reduced-motion` and keyboard focus rings.

---

## 5. Phase-by-Phase Roadmap

### Phase 1: Brand Tokens, Typography & Global Chrome
- **Outcome:** The entire site adopts the **Club Pine, Chalk & Court Clay** palette, **`Newsreader` + `DM Sans`** typography, updated `volea-logo.svg`, and refined architectural Navbar/Footer, with `DESIGN.md` updated as the source of truth.
- **Prerequisites:** Plan approval / execution permission from user.
- **Concrete Work:**
  - [ ] Update `DESIGN.md` with the new Light Mode palette (`#143326`, `#F7F8F5`, `#ECEFEA`, `#D5DDD7`, `#46564E`, `#C2410C`), `Newsreader` + `DM Sans` type scale, architectural radii (`8px–12px`), and hairline border rules.
  - [ ] Update `tailwind.config.ts` color tokens, `fontFamily.display`/`headline` (`--font-newsreader`), `fontSize` display scale (`58px` hero desktop), and restrained shadows.
  - [ ] Load `Newsreader` in `src/app/layout.tsx` and replace `bricolageGrotesque.variable`.
  - [ ] Update hardcoded hex colors and glossy button gradients in `src/app/globals.css` to match Club Pine, Chalk, and crisp Court Clay.
  - [ ] Recolor dark structural wing in `public/images/volea-logo.svg` (and `volea-favicon.svg` if applicable) from `#1C1917` to `#143326`.
  - [ ] Polish `src/components/Navbar.tsx` and `src/components/Footer.tsx` to use crisp 1px court-line rules and `Newsreader` wordmark.
- **Acceptance Checks:**
  - `npm run build` succeeds with zero font or CSS errors.
  - No `#F7F5F0`, `#EFECE6`, or `#1C1917` light-mode values remain in `tailwind.config.ts`, `globals.css`, or `volea-logo.svg`.
  - Navbar and Footer render cleanly on desktop and mobile with visible `#C2410C` keyboard focus rings.

### Phase 2: Homepage Architectural Overhaul & User Guidance
- **Outcome:** The homepage (`src/app/page.tsx`) breaks out of the SaaS-card template into an unmistakable Modern Racquet Club editorial layout with clear booking guidance above and below the fold.
- **Prerequisites:** Phase 1 complete.
- **Concrete Work:**
  - [ ] Rebuild the Hero in `src/app/page.tsx`: tighter editorial copy, `Newsreader` `56–62px` H1 in Club Pine, refined primary/secondary CTAs, and crisp `12px`-radius hairline-framed `HeroPhotoReel`.
  - [ ] Replace the passive hours `<dl>` with the 3-column ruled **Quick-Start Rail** linking directly to `/pickleball` (`Book Online`), `/wellness` (`Reserve Session`), and `/cafe` (`Walk-In Daily`) with operating hours and zero `01/02/03` numbering.
  - [ ] Replace the 3 equal shadowed cards (`Our Spaces`) with an **Asymmetric Spaces Showcase**: full-width 12-col **Pickleball Courts** flagship row (real photo `volea_indoor_pickleball_courts.webp` + court specs + primary action) above a 1px-ruled 2-col split for **Wellness Studio** (`volea_wellness_studio.webp`) and **Club Cafe** (`volea_club_cafe.webp`).
  - [ ] Consolidate the walkthrough video (`HeroShowcaseVideo`) and sequential 3-step booking flow (`1 / 2 / 3`) + Contact CTA into a cohesive **Deep Club-Pine (`#143326`)** band using crisp hairline columns instead of nested white SaaS cards; remove `View Demo Admin` from the homepage (stays in `Footer.tsx`).
  - [ ] Remove all ALL-CAPS tracked-out eyebrows (`INSIDE VOLEA`, `OUR SPACES`, `GUEST EXPERIENCE`) and trailing `→` arrows from `src/app/page.tsx`.
  - [ ] Check whether `src/components/SpaceCardIllustrations.tsx` or `src/components/HomeHero.tsx` are still referenced anywhere; keep or clean up safely.
- **Acceptance Checks:**
  - Homepage renders cleanly at `1440px`, `1024px`, and `390px` with zero horizontal overflow.
  - All primary guest journeys (Courts, Wellness, Cafe, Contact) are reachable in 1 click from the hero or Quick-Start Rail.
  - Visual review confirms strong hierarchy (Flagship Courts > Wellness/Cafe split) and zero nested white cards inside dark bands.

### Phase 3: Subpage Surface Polish & Full Regression Verification
- **Outcome:** Every guest-facing subpage shares the same architectural Modern Racquet Club craft (sharper radii, 1px court-line rules, clean typography) while passing all existing automated tests.
- **Prerequisites:** Phase 2 complete.
- **Concrete Work:**
  - [ ] Align `/pickleball` (`src/components/PickleballBooking.tsx`) and `/wellness` (`src/components/WellnessBooking.tsx`) card containers, sticky summary, and date/slot controls to `rounded-[12px]` + 1px `border-light-outline-variant` rules; preserve all booking logic and accessible button/slot labels.
  - [ ] Align `/cafe` (`src/app/cafe/page.tsx`) menu sections: remove non-sequential `01 / 02 / 03` markers and ALL-CAPS eyebrows, apply crisp 1px court-line rules and `Newsreader` section headings.
  - [ ] Align `/contact` (`src/app/contact/page.tsx`): update the dark hero background/gradient in `globals.css` (`.visit-volea-hero`) from espresso charcoal to Deep Club Pine (`#143326`), remove ALL-CAPS eyebrows and `→` arrows.
  - [ ] Align `src/components/CheckoutDrawer.tsx` and `src/components/ReceiptView.tsx` borders, radii, and headings to match the updated `DESIGN.md` rules without altering form validation or receipt codes.
  - [ ] Run full verification: `npm run build`, Vitest unit tests, and Playwright E2E tests (`npx playwright test`), fixing any selector or contrast regressions.
- **Acceptance Checks:**
  - `npm run build`, Vitest, and Playwright E2E suites all pass.
  - Visual spot-check across `/`, `/pickleball`, `/wellness`, `/cafe`, `/contact`, and `/receipt/VL-8492` confirms cohesive Club Pine / Chalk / Court Clay styling and WCAG AA contrast.

---

## 6. Dependencies, Remaining Uncertainties, and Next Step

- **Ordering & Shared Contracts:** Phase 1 owns the shared contracts (`DESIGN.md`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`) and must finish before Phase 2 or Phase 3. Within Phase 3, `/cafe`, `/contact`, and the booking pages (`/pickleball`, `/wellness`) can be polished independently once Phase 1 tokens are locked.
- **Remaining Uncertainties:**
  - Whether `src/components/SpaceCardIllustrations.tsx` or unused `src/components/HomeHero.tsx` should be deleted once Phase 2 switches the homepage to real photography (check grep callers before removing).
  - Whether any Playwright E2E test asserts exact text containing `→` or `View Demo Admin` on `/` (verify during Phase 2/3 test runs before stripping).
- **First Actionable Step:** Once you authorize execution, start **Phase 1** by updating `DESIGN.md`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, and `public/images/volea-logo.svg`.
