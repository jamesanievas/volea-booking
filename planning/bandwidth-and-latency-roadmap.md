# Bandwidth & Latency Optimization Roadmap ($0 Hosting Cost)

## 1. Status, Goal, and Success Criteria

- **Status:** Ready for implementation (planning complete; no code or assets modified yet).
- **Goal:** Cut Vercel Fast Data Transfer usage and improve page-load and API latency for Volea (`https://voleaph.vercel.app`) without upgrading hosting plans, adding paid CDNs, or creating external accounts.
- **Observable Success Criteria:**
  1. **Homepage initial & scroll bandwidth:** Casual scroll on `/` drops from ~13.5 MB of video transfer (`volea-courts.mp4` 2.55 MB + `volea-launch.mp4` 10.79 MB) to **< 1.0 MB** (compressed ambient hero video only; launch film transfers 0 bytes until Play is clicked).
  2. **Launch film size & startup:** Re-encoded `volea-launch.webm` and `volea-launch.mp4` are **≤ 3.5 MB** each (down from 10.79 MB) with MP4 `faststart` enabled, and playback starts on click without blocking initial load.
  3. **Ambient hero video size & LCP:** Each ambient loop (`volea-courts`, `volea-cafe`, `volea-wellness`) is **≤ 800 KB** in WebM and **≤ 1.0 MB** in MP4 (down from 2.4–2.6 MB each), renders its WebP poster immediately, and skips video fetch on `saveData` or `2g`/`slow-2g` connections.
  4. **Cafe image payload:** The three Cafe menu JPGs (`volea_chicken_quinoa_bowl.jpg`, `volea_flat_white.jpg`, `volea_coconut_sea_salt_cooler.jpg`, 1.9 MB combined) are converted to WebP totaling **≤ 300 KB** (~85% reduction), and unused deployed media (`volea-hero-reel.mp4` 2.94 MB, `volea-logo.png` 20 KB) are removed.
  5. **Repeat-visit caching & API latency:** `/images/*` and `/videos/*` return `Cache-Control: public, max-age=604800, stale-while-revalidate=86400`; `vercel.json` pins serverless functions to `sin1` (Singapore); switching previously viewed dates in `/pickleball` serves immediately from a client-side cache without re-requesting `/api/availability`.
  6. **Regression safety:** `npm test`, `npm run build`, and `npm run test:e2e` (with updated launch-film selector/click-to-play coverage) all pass.

---

## 2. Scope

### Included
- Local `ffmpeg` transcoding of `volea-launch.mp4` and the three ambient videos (`volea-courts.mp4`, `volea-cafe.mp4`, `volea-wellness.mp4`) into dual-format WebM (VP9) + lighter H.264 MP4 (`+faststart`).
- Updating `HeroShowcaseVideo.tsx` from scroll-autoplay to click-to-play with deferred `<source>` loading and dual-format `<source>` elements.
- Updating `SpaceAmbientVideo.tsx` to poster-first deferred loading, dual-format `<source>` elements, and Network Information API (`saveData` / `2g` / `slow-2g`) opt-out.
- Converting the three large Cafe JPGs in `public/images/` to WebP and updating their references in `src/data/sample-data.ts`.
- Deleting unused static assets (`public/videos/volea-hero-reel.mp4`, `public/images/volea-logo.png`).
- Adding static media `Cache-Control` headers in `next.config.ts`.
- Adding `vercel.json` to pin Vercel Hobby serverless functions to `sin1` (Singapore).
- Adding lightweight client-side date caching (with post-booking invalidation) in `PickleballBooking.tsx` for `/api/availability`.
- Updating `tests/e2e/smoke.spec.ts` to match the dual-source video markup and click-to-play behavior.

### Excluded
- Paid hosting upgrades (Vercel Pro), paid video hosts (Mux/Cloudflare Stream), or third-party accounts (Cloudflare R2, YouTube embeds).
- Enabling Vercel Image Optimization (`images.unoptimized: true` remains intact to stay well inside free-tier quotas).
- Rewriting `HomeHero.tsx` (currently unused in `src/app/page.tsx`) or changing visual layout/design tokens in `DESIGN.md`.
- Adding new npm dependencies.

---

## 3. Decisions and Rationale

| Decision | Choice | Rationale | Basis |
| --- | --- | --- | --- |
| Launch film playback & hosting | Compress locally (WebM + H.264 MP4, ~2.5–3.5 MB) + click-to-play on Vercel | Eliminates ~10.8 MB wasted transfer per scrolling visitor while keeping the custom Volea player and zero extra accounts | **User-confirmed (Q1-A)** |
| Ambient hero video strategy | Compress locally (~500–800 KB, 1280×800 @ 24fps) + poster-first load + Data Saver / slow-network fallback | Cuts ~70% video bandwidth, protects above-the-fold LCP, and preserves ambient motion on capable devices | **User-confirmed (Q2-A)** |
| Vercel serverless function region | Pin to Singapore (`sin1`) in `vercel.json` | Cuts API round-trip latency for Philippines / APAC users from ~220–280 ms (`iad1`) to ~40–60 ms at $0 cost | **User-confirmed (Q3-A)** |
| Media `Cache-Control` policy | `public, max-age=604800, stale-while-revalidate=86400` on `/images/:path*` and `/videos/:path*` | Eliminates repeat downloads across sessions without 1-year `immutable` lock-in on unhashed public filenames | **Assumption** (safe default; easy to adjust) |
| `/api/availability` caching | Client-side in-memory `Map<string, DayAvailabilityResponse>` in `PickleballBooking.tsx` cleared on booking | Instant date-switching without risking stale shared CDN responses when real DB writes are added later | **Assumption** (preserves future live-DB correctness) |

---

## 4. Implementation Plan

### User Flows & Edge Cases
- **Homepage (`/`) visitor:**
  - Above-the-fold hero (`HeroPhotoReel` → `SpaceAmbientVideo`) paints `volea_indoor_pickleball_courts.webp` immediately. After mount + intersection, capable connections attach WebM/MP4 `<source>` elements and play muted; `prefers-reduced-motion: reduce`, `navigator.connection?.saveData`, or `2g`/`slow-2g` connections never fetch the video and stay on the crisp WebP poster.
  - Scrolling past the "Inside Volea" band (`HeroShowcaseVideo`) shows the WebP poster + "Watch Film" control with **0 bytes** of video fetched. Clicking the video or "Watch Film" mounts/loads the `<source>` elements and starts playback (preserving volume slider, mute toggle, replay, fullscreen, and VTT captions).
- **Subpages (`/pickleball`, `/cafe`, `/wellness`):**
  - Hero ambient videos follow the same poster-first + Data Saver logic via `SpaceAmbientVideo`.
  - `/cafe` loads WebP images for all 6 menu photos instead of three 536–769 KB JPGs.
  - `/pickleball` caches `/api/availability?date=<id>` responses in memory during the page session; toggling back to a previously viewed date renders immediately without a network round-trip. Completing a booking in `CheckoutDrawer` invalidates the cached date entry (and keeps the existing `localStorage` merge behavior).
- **Edge cases:**
  - **Safari / iOS fallback:** `<video>` lists `<source src="...webm" type="video/webm" />` first and `<source src="...mp4" type="video/mp4" />` second so Chromium/Firefox get smaller VP9 WebM while Safari/iOS cleanly plays H.264 MP4 with `faststart`.
  - **Unsupported `navigator.connection`:** Feature-detect `(navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection` so Firefox/Safari default to normal playback without runtime errors.
  - **Click-to-play + unmute/replay before first load:** Clicking Unmute or Replay in `HeroShowcaseVideo` before clicking Play must also activate the video sources first so playback succeeds on the first interaction.

### Verified Files to Create / Modify / Remove
- **Assets (`public/`):**
  - Replace/add dual-format encoded files in `public/videos/`: `volea-launch.{webm,mp4}`, `volea-courts.{webm,mp4}`, `volea-cafe.{webm,mp4}`, `volea-wellness.{webm,mp4}`.
  - Delete unused `public/videos/volea-hero-reel.mp4` (2.94 MB) and `public/images/volea-logo.png` (20 KB).
  - Convert `public/images/volea_chicken_quinoa_bowl.jpg`, `public/images/volea_flat_white.jpg`, and `public/images/volea_coconut_sea_salt_cooler.jpg` to `.webp` and remove the `.jpg` originals.
- **Data & Components (`src/`):**
  - `src/data/sample-data.ts` (lines 486, 537, 588): update `.jpg` paths to `.webp`.
  - `src/components/HeroShowcaseVideo.tsx`: remove IntersectionObserver autoplay; gate `<source>` rendering on user activation (`activated` state triggered by Play, video click, Unmute, or Replay) and trigger `video.load()` + `video.play()`.
  - `src/components/SpaceAmbientVideo.tsx`: accept `src` (`.mp4` base or explicit `webmSrc` derived from `.mp4` path), defer attaching `<source>` until mounted & intersecting, skip fetch when reduced-motion or `saveData`/`2g`/`slow-2g` is active, and change `preload` from `"auto"` to `"none"` until active.
  - `src/components/PickleballBooking.tsx`: add a `useRef<Map<string, DayAvailabilityResponse>>` cache in `loadAvailability` and clear/refresh on booking completion.
- **Config & Hosting:**
  - `next.config.ts`: add `async headers()` returning `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` for `/images/:path*` and `/videos/:path*`.
  - `vercel.json` (new): `{ "regions": ["sin1"] }`.
- **Tests:**
  - `tests/e2e/smoke.spec.ts` (around line 102): update `page.locator('video[src="/videos/volea-launch.mp4"]')` to locate the launch film `<video>` by accessible name or `<source>` and verify click-to-play + volume/mute controls work after activation.

### Validation Approach
- Verify encoded file sizes and codecs with `ffprobe` (`moov` atom / `faststart`, bitrate, no audio stream on ambient loops).
- Run `npm test` (Vitest unit tests), `npm run build` (Next.js production build), and `npm run test:e2e` (Playwright smoke + admin suites).
- Verify response headers (`Cache-Control`) on `/images/*` and `/videos/*` via local `next start` or Playwright response inspection, and verify 0 bytes of `volea-launch.*` requested on initial `/` load and scroll until Play is clicked.

---

## 5. Phase-by-Phase Roadmap

### Phase 1: Media Compression & Unused Asset Cleanup
- **Outcome:** Total deployed `public/videos/` + `public/images/` footprint drops from ~24 MB to ~6–7 MB without changing any UI layout.
- **Prerequisites:** Local `ffmpeg` / `ffprobe` (verified installed).
- **Work:**
  - [ ] Re-encode `public/videos/volea-launch.mp4` to `volea-launch.webm` (VP9, 1080p or 720p CRF ~32–34, Opus 96k) and compressed `volea-launch.mp4` (H.264 CRF ~26–28, AAC 96k, `-movflags +faststart`), targeting ≤ 3.5 MB each.
  - [ ] Re-encode `volea-courts.mp4`, `volea-cafe.mp4`, and `volea-wellness.mp4` to 1280×800 @ 24fps silent (`-an`) `.webm` (VP9) and `.mp4` (H.264 `-movflags +faststart`), targeting ≤ 800 KB WebM / ≤ 1.0 MB MP4 each.
  - [ ] Convert `volea_chicken_quinoa_bowl.jpg`, `volea_flat_white.jpg`, and `volea_coconut_sea_salt_cooler.jpg` to `.webp` (quality ~80–82, max width 1200px) and remove the `.jpg` originals.
  - [ ] Update the three `.jpg` image paths in `src/data/sample-data.ts` (lines 486, 537, 588) to `.webp`.
  - [ ] Remove unused `public/videos/volea-hero-reel.mp4` and `public/images/volea-logo.png`.
- **Acceptance Checks:**
  - `ffprobe` confirms all 4 videos have both `.webm` and `.mp4` variants within target size budgets and ambient videos have no audio streams.
  - No broken `.jpg` or deleted-asset references remain (`Select-String` across `src/` and `tests/` returns 0 matches).

### Phase 2: Click-to-Play Launch Film & Poster-First Ambient Video Loading
- **Outcome:** Scrolling `/` fetches 0 bytes of the launch film until Play is clicked; hero ambient videos never block LCP and respect Data Saver / slow networks.
- **Prerequisites:** Phase 1 (dual `.webm` + `.mp4` files present in `public/videos/`).
- **Work:**
  - [ ] Update `src/components/HeroShowcaseVideo.tsx` to remove IntersectionObserver autoplay, render `<source>` tags only after user activation (click on video, Play, Unmute, or Replay), and serve `.webm` first with `.mp4` fallback.
  - [ ] Update `src/components/SpaceAmbientVideo.tsx` to render WebP poster immediately (`preload="none"`), detect `prefers-reduced-motion` and `navigator.connection` (`saveData` or `2g`/`slow-2g`), and attach `.webm` + `.mp4` `<source>` elements only once mounted and intersecting.
  - [ ] Update `tests/e2e/smoke.spec.ts` launch film test selector and add assertion that no `volea-launch` media request fires on initial load before clicking Play/Unmute.
- **Acceptance Checks:**
  - Playwright E2E verifies `/` loads with 0 network requests for `volea-launch.*` prior to user interaction, and volume/mute/play controls still pass after activation.
  - Simulated `prefers-reduced-motion: reduce` keeps ambient heroes on their static WebP poster with 0 video requests.

### Phase 3: Edge Caching, Singapore Region Pinning & Client Availability Cache
- **Outcome:** Repeat visits avoid re-downloading static media, API routes run in `sin1` (~40–60 ms from PH), and date switching on `/pickleball` is instant for visited dates.
- **Prerequisites:** None (can be implemented independently of Phase 1–2, though tested together).
- **Work:**
  - [ ] Add `headers()` in `next.config.ts` applying `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` to `/images/:path*` and `/videos/:path*`.
  - [ ] Create `vercel.json` at repo root with `{ "regions": ["sin1"] }`.
  - [ ] Add an in-memory date cache (`useRef<Map<string, DayAvailabilityResponse>>`) in `src/components/PickleballBooking.tsx` inside `loadAvailability`, clearing the cached entry when a booking is confirmed.
  - [ ] Run full verification suite: `npm test`, `npm run build`, and `npm run test:e2e`.
- **Acceptance Checks:**
  - Local production server (`next start`) returns the expected `Cache-Control` header on `/images/volea_indoor_pickleball_courts.webp` and `/videos/volea-courts.mp4`.
  - Switching `Date A → Date B → Date A` in `/pickleball` triggers only one `/api/availability` fetch for `Date A`.
  - `npm test`, `npm run build`, and `npm run test:e2e` all pass with zero errors.

---

## 6. Dependencies, Remaining Uncertainties, and Next Step

- **Ordering & Parallelism:**
  - **Phase 1 → Phase 2** are sequential (Phase 2 components reference the `.webm` files generated in Phase 1).
  - **Phase 3** touches only `next.config.ts`, `vercel.json`, and `src/components/PickleballBooking.tsx` — no shared files with Phases 1–2, so it can run in parallel if desired.
- **Remaining Uncertainties:**
  - Exact CRF values for `volea-launch` and the three ambient loops will need one quick visual check after encoding to confirm acceptable crispness at the target file sizes (≤ 3.5 MB / ≤ 800 KB).
  - `vercel.json` `"regions": ["sin1"]` can only be latency-measured after deploying to Vercel (`https://voleaph.vercel.app`).
- **First Actionable Step:** Start Phase 1 by transcoding `volea-launch.mp4` and the three ambient videos locally with `ffmpeg`, converting the three Cafe `.jpg` files to `.webp`, and verifying output sizes with `ffprobe`.
