---
name: e2e-testing
description: >-
  Project-scoped TDD, unit, state/backend simulation, and Playwright E2E testing workflow for Volea.
  Use before writing new feature logic (TDD Red-Green) and before committing/merging any slice to run
  isolated new-feature and full regression test suites against manually pre-computed expected outputs.
---

# Volea — TDD & E2E Testing Skill (`e2e-testing`)

Project-scoped testing workflow for **Volea** (4-court BGC indoor pickleball, wellness studio & walk-in cafe). Do not share or copy globally; rules and pre-computed fixtures below match `DESIGN.md` and `docs/PLAN.md`.

---

## 1. Non-Negotiable Principles

1. **Isolated Environment Only (Never Production):**
   - **Code:** Work on a feature branch (e.g. `feat/phase-0-setup`, `feat/slice-1a-data`), never directly on `main`.
   - **State & Seed Data (Phase 1):** Reset `localStorage` and re-seed from `src/data/sample-data.ts` inside `beforeEach` so every test starts from identical clean state.
   - **Database & Keys (Phase 2+):** Use a dedicated test Supabase project/local instance (`supabase start`) and sandbox `Resend` keys in `.env.test` — **never** production URLs or live API keys.
2. **Every Run Answers 2 Questions:**
   - **New-feature tests (TDD — write BEFORE code):** Confirm the new slice fails first (**RED**), then passes (**GREEN**) once implemented.
   - **Regression suite:** Run the **entire existing test suite** after every change to prove earlier slices still work. Never weaken or delete a failing regression test unless `docs/PLAN.md` explicitly changed that requirement.
3. **Manually Pre-Computed Outputs Only (Zero Formulas in Tests):**
   - **FORBIDDEN:** Computing expected values inside tests (e.g. `expect(res.deposit).toBe(Math.round(total * 0.4))`). A formula in a test just duplicates bugs.
   - **REQUIRED:** Hardcode manually pre-computed expected outputs and compare actual output directly:
     - `2 prime hrs (4–6 PM)` → `total: 1700`, `deposit: 680`, `venueBalance: 1020`
     - `2 off-peak hrs (8–10 AM)` → `total: 1300`, `deposit: 520`, `venueBalance: 780`
     - `Mixed 2 hrs (3–5 PM: 1 off-peak ₱650 + 1 prime ₱850)` → `total: 1500`, `deposit: 600`, `venueBalance: 900`
     - `Group Class (2 spots × ₱850)` → `total: 1700`, `deposit: 680`, `venueBalance: 1020`
     - `1-on-1 Coach (1 hr × ₱1,400)` → `total: 1400`, `deposit: 560`, `venueBalance: 840`

---

## 2. Reasonable Edge-Case Scope (4-Court Club Scale)

Test real guest mistakes that happen at a local BGC club; **skip** absurd theoretical fuzzing or 10,000-user load tests:

- **In-scope edge cases:**
  - Selecting across an already-`Reserved` court hour or selecting `0` hours (`1-hour` minimum required).
  - Requesting more wellness class spots than remaining (e.g. requesting `3` when `2 of 8 spots left`).
  - Submitting `CheckoutDrawer` with blank name/email, invalid PH mobile (missing `+63` / `09` 10-digit format), missing payment screenshot, wrong file type (`.pdf`/`.exe`), or file `> 5MB` (`JPG/PNG/WebP <= 5MB` only).
  - Hard-refreshing `/receipt/VL-8492` (seeded) and `/receipt/VL-XXXX` (newly submitted) or visiting an unknown code (`/receipt/VL-0000` graceful not-found state).
- **Out-of-scope:** Massive concurrency stress tests, 50MB fuzz payloads, static CSS hex assertions.

---

## 3. Repeatable Test Scripts (`package.json`)

Keep these 3 repeatable scripts wired from **Phase 0** onward:

- `npm test` — Runs `vitest run` (fast unit + simulated guest-submission state tests in `< 2s`).
- `npm run test:e2e` — Runs `playwright test` against an isolated local build/server with cleared browser storage.
- `npm run test:all` — Runs `npm test && npm run build && npm run test:e2e` (mandatory gate before merging a branch or deploying).

---

## 4. Step-by-Step Procedure per Slice

Follow this exact sequence whenever implementing a slice from `docs/PLAN.md`:

1. **Branch:** Create or verify a task branch (`git checkout -b feat/<slice>`).
2. **Reset & Seed:** Confirm test `beforeEach` clears `localStorage` (or resets test DB in Phase 2+) back to `src/data/sample-data.ts`.
3. **Write Tests First (RED):**
   - *Unit / State (`tests/unit/*.test.ts`):* Pre-computed PHP totals, `40%/60%` splits, slot adjacency, spot deduction, and form/file validation.
   - *Frontend E2E (`tests/e2e/*.spec.ts`, when routes/UI change):* Playwright user journey clicking courts/classes, opening `CheckoutDrawer`, uploading a tiny valid PNG fixture, and asserting the rendered `/receipt/VL-XXXX` text + post-refresh `Reserved` slot state.
   - Run `npm test` (and `npm run test:e2e` for UI slices) and verify the new test **fails for the expected missing feature**.
4. **Implement (GREEN):** Write the smallest code per `AGENTS.md` and `DESIGN.md` until the new test passes.
5. **Full Regression Gate:** Run `npm run test:all` so unit tests, production `next build`, and Playwright E2E all pass together.
6. **Maintain the Suite:**
   - **When to add tests:** Before every new slice containing pricing, availability, state persistence, validation, or user booking navigation.
   - **When to update/remove tests:** Only when `DESIGN.md` or `docs/PLAN.md` changes a business rule (update the pre-computed value in the test and document why) or consolidates duplicate smoke checks so `npm run test:all` stays fast and deterministic.
