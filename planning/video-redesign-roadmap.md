# Volea 5-Video Redesign — Implementation Plan & Roadmap

## 1. Status, Goal, and Success Criteria

- **Status:** Ready for implementation *(with a bounded local-tooling validation gate before Phase 2 renders, and raw Google Flow clip export required to complete Phase 1)*.
- **Goal:** Redesign all 5 Volea MP4 videos under `public/videos/` by pairing **Google Flow** (raw, text-free 16:9 live-action B-roll anchored to Volea's existing space photos) with **HyperFrames** (editing, unified color treatment, brand typography, booking UI walkthrough, audio mix, and deterministic MP4 rendering).
- **Success criteria:**
  1. All 5 MP4s in `public/videos/` (`volea-courts.mp4`, `volea-wellness.mp4`, `volea-cafe.mp4`, `volea-hero-reel.mp4`, `volea-launch.mp4`) are rendered cleanly from their existing `video/*` HyperFrames projects and pass `hyperframes check --json` with zero errors.
  2. The 3 space ambient loops (`volea-courts`, `volea-wellness`, `volea-cafe`) display smooth, clean live-action footage with zero mid-video title cards competing with the page UI or bottom-left glass pills.
  3. The hero banner (`volea-hero-reel.mp4`) reuses the best Flow clips from all 3 spaces in a rhythmic **Play → Recover → Refill** montage with minimal `Bricolage Grotesque` kinetic titles inside title-safe bounds.
  4. The tutorial/launch film (`volea-launch.mp4`) opens and closes with real Flow club footage, walks through refreshed 2× HiDPI Volea booking UI screens (`courts → 40% QR checkout → VL-8492 receipt`), mixes music + tactile UI/action SFX (no voiceover), and stays synchronized with `public/videos/volea-launch.vtt` and the duration badge in `src/components/HeroShowcaseVideo.tsx`.
  5. All 5 videos share a cohesive warm hospitality color grade aligned with `DESIGN.md` (`#F7F5F0` alabaster, `#1C1917` espresso, `#C2410C` terracotta), respect `prefers-reduced-motion`, and load smoothly on the site without bloating page payloads.

---

## 2. Scope

### Included
- Creating a shot-by-shot Google Flow prompt & reference-frame pack anchored to Volea's 6 existing space images (`courts-wide/detail`, `wellness-wide/detail`, `cafe-wide/detail`).
- Ingesting 6–9 exported Google Flow raw `.mp4` clips into the existing HyperFrames projects under `video/`.
- Redesigning and rendering all 5 HyperFrames projects:
  1. `video/space-courts` → `public/videos/volea-courts.mp4`
  2. `video/space-wellness` → `public/videos/volea-wellness.mp4`
  3. `video/space-cafe` → `public/videos/volea-cafe.mp4`
  4. `video/volea-hero-reel` → `public/videos/volea-hero-reel.mp4`
  5. `video/volea-launch` → `public/videos/volea-launch.mp4`
- Refreshing UI screenshots for `video/volea-launch/assets/screens/` if the live site UI has changed.
- Updating `public/videos/volea-launch.vtt` and the duration badge in `src/components/HeroShowcaseVideo.tsx` if `volea-launch.mp4` duration changes.
- Visual QA via HyperFrames snapshots, HyperFrames preview, and live Next.js playback check across Home, Pickleball, Wellness, and Cafe pages.

### Excluded
- Voiceover scripting, TTS generation, or spoken narration on any video.
- Mid-video text/title overlays on the 3 individual space videos (`volea-courts`, `volea-wellness`, `volea-cafe`).
- Vertical/social aspect-ratio exports (9:16 / 1:1) unless requested separately later.
- Redesigning the React video player components (`SpaceAmbientVideo.tsx`, `HeroPhotoReel.tsx`, `HeroShowcaseVideo.tsx`) beyond syncing duration/caption metadata or poster frames if needed.

---

## 3. Decisions and Rationale

| Area | Chosen Approach | Rationale | Basis |
| :--- | :--- | :--- | :--- |
| **Q1 — Tooling split** | Hybrid: Google Flow for raw text-free B-roll + HyperFrames for editing, grading, overlays, UI screens, audio, and rendering | Flow generates true live-action motion that still-photo panning cannot achieve; HyperFrames guarantees exact `DESIGN.md` typography, UI legibility, unified grading, and deterministic rendering. | **User-confirmed** |
| **Q2 — 4 looping videos style** | Clean cinematic footage on the 3 space pages; minimal kinetic titles (`Play / Recover / Refill`) on the Hero Banner only | Space videos sit beside active booking controls and bottom-left glass pills (`PickleballBooking.tsx`, `cafe/page.tsx`) where baked-in titles cause clutter; the Home hero banner benefits from an editorial 3-beat brand hook. | **User-confirmed (B)** |
| **Q3 — Tutorial / launch video (`volea-launch.mp4`)** | Hybrid Club Film + Booking Walkthrough (~28s) | Combines real Flow footage of the club in the hook/payoff with crisp HyperFrames UI booking steps (`courts → 40% QR checkout → VL-8492 receipt`) so visitors see both the real space and zero-login booking proof. | **User-confirmed (A)** |
| **Q4 — Audio & captions (`volea-launch.mp4`)** | Music + subtle UI/action SFX, no voiceover; synced `.vtt` captions | `HeroShowcaseVideo.tsx` starts muted by default (`useState(true)`), so an edit built around punchy on-screen headlines + music + tactile SFX lands cleanly for both muted and unmuted viewers. | **User-confirmed (A)** |
| **Clip reuse across projects** | Single shared pool of 6–9 Flow clips (2–3 per space) feeds all 5 videos | Cuts Flow generation cost/time in half and guarantees visual continuity across the Home banner, 3 subpages, and Launch film. | **Assumption** *(reversible per clip)* |
| **Aspect ratio framing** | Generate 16:9 in Flow; frame subjects centered with safe headroom for `1600×1000` (16:10) `object-cover` crops | `HeroPhotoReel.tsx`, `WellnessBooking.tsx`, and `cafe/page.tsx` use `16:10`, while `PickleballBooking.tsx` and `HeroShowcaseVideo.tsx` use `16:9`. Keeping action inside central 80% avoids awkward crops on both. | **Assumption** *(derived from verified component CSS)* |

---

## 4. Implementation Plan

### 4.1 User Flow & Site Integration (Verified Existing Code)

| Video Output | HyperFrames Project | Site Component & Aspect Ratio | Playback Behavior |
| :--- | :--- | :--- | :--- |
| `public/videos/volea-courts.mp4` | `video/space-courts` (`1600×1000`, 9s) | `src/components/PickleballBooking.tsx` (`aspect-[16/9]` + bottom-left glass pill) | Muted autoplay loop via `SpaceAmbientVideo` |
| `public/videos/volea-wellness.mp4` | `video/space-wellness` (`1600×1000`, 9s) | `src/components/WellnessBooking.tsx` (`aspect-[16/10]`) | Muted autoplay loop via `SpaceAmbientVideo` |
| `public/videos/volea-cafe.mp4` | `video/space-cafe` (`1600×1000`, 9s) | `src/app/cafe/page.tsx` (`aspect-[16/10] lg:aspect-auto` + bottom-left glass pill) | Muted autoplay loop via `SpaceAmbientVideo` |
| `public/videos/volea-hero-reel.mp4` | `video/volea-hero-reel` (`1600×1000`, 18s) | `src/components/HeroPhotoReel.tsx` (`aspect-[16/10]`, `priority`) | Muted autoplay loop via `SpaceAmbientVideo` |
| `public/videos/volea-launch.mp4` | `video/volea-launch` (`1920×1080`, ~28s) | `src/components/HeroShowcaseVideo.tsx` (`aspect-video`, `preload="none"`, controls + `volea-launch.vtt`) | Muted autoplay in viewport; user can unmute/seek/fullscreen |

### 4.2 Google Flow Shot List & Prompting Strategy (6–9 Raw Clips)

Use **Google Flow → Frames to Video** (or Ingredients to Video), **16:9 landscape**, **no text/logos/watermarks**, warm daylight hospitality tone matching `DESIGN.md` (alabaster limestone, pale oak, espresso shadows, subtle terracotta warmth). Favor **slow, controlled camera moves** (dolly-in, gentle pan, locked-off handheld) to avoid AI ball/limb distortion:

1. **Courts (2–3 clips, ~4–5s each):**
   - `courts-wide-rally.mp4` *(start frame: `video/space-courts/assets/images/courts-wide.webp`)* — Slow architectural dolly-in across sunlit indoor pickleball courts; two players in neutral athletic wear exchanging a relaxed, controlled rally in mid-ground; crisp warm overhead architectural light, natural depth of field.
   - `courts-detail-paddle.mp4` *(start frame: `video/space-courts/assets/images/courts-detail.jpg`)* — Subtle macro push-in on clean matte pickleball paddle and ball resting near court line / gentle bounce pickup; warm shadows, no text or brand logos.
2. **Wellness / Reformer Pilates (2–3 clips, ~4–5s each):**
   - `wellness-wide-studio.mp4` *(start frame: `video/space-wellness/assets/images/wellness-wide.webp`)* — Slow horizontal glide across the sunlit minimalist Reformer Pilates studio; pale oak floors, soft breeze moving sheer linen curtains, calm controlled carriage movement in background.
   - `wellness-detail-reformer.mp4` *(start frame: `video/space-wellness/assets/images/wellness-detail.jpg`)* — Gentle close-up pan over wooden Reformer Pilates carriage, warm morning sunlight drifting across the wood grain and leather straps.
3. **Cafe (2–3 clips, ~4–5s each):**
   - `cafe-wide-lounge.mp4` *(start frame: `video/space-cafe/assets/images/cafe-wide.webp`)* — Slow dolly across the minimalist limestone specialty coffee & matcha bar with warm oak shelving; barista gently placing a ceramic cup on the counter in warm morning light.
   - `cafe-detail-espresso.mp4` *(start frame: `video/space-cafe/assets/images/cafe-espresso.jpg`)* — Rich slow-motion close-up of golden espresso crema pouring into a matte ceramic cup (or ceremonial matcha whisked/poured over ice) on a limestone counter.

> **Framing rule for all Flow clips:** Keep primary subjects inside the center 80% of the frame and keep the bottom-left corner visually calm (both `PickleballBooking.tsx` and `cafe/page.tsx` overlay a glass status pill at `left-3.5/4 bottom-3.5/4`).

### 4.3 Technical Approach in HyperFrames (Contract & Reuse)

- **CLI convention:** Run HyperFrames via `node .agents/skills/hyperframes/scripts/plugin-cli.mjs <command>` inside each `video/<project>` directory (referred to as `hyperframes <command>` below).
- **Strict HyperFrames contract for `<video>` footage:**
  - Place imported Flow clips in `assets/video/` inside each project (referenced as `assets/video/<name>.mp4`, no leading `/`).
  - Time the `<video>` element directly (`class="clip" data-start="..." data-duration="..."`), never a wrapper `<div>`.
  - Set `muted` on every ambient `<video>` (and on Flow B-roll inside `volea-launch`, keeping audio on dedicated `<audio id="...">` tracks). Never call `.play()`, `.pause()`, or seek in JS; never set `crossorigin`.
  - Apply unified color warmth, subtle film grain, and gentle vignette via `hyperframes media-treatment` — **never** CSS `filter` on `<video>`.
  - Keep all animated properties on child containers or transform/opacity (`autoAlpha` on children, never on `.clip`).
- **Per-project changes:**
  - **`video/space-courts`, `video/space-wellness`, `video/space-cafe`:** Replace the static `.photo-img` layers and `.title-card` / `.end-card` interstitials in `compositions/reel.html` with 2–3 smoothly crossfaded/cut timed `<video muted>` clips (~9–10s total) plus a clean loop-back transition so frame `0` and frame `end` blend cleanly.
  - **`video/volea-hero-reel`:** Keep the 3-beat **Play → Recover → Refill** structure in `compositions/reel.html` (~18s), swapping static photos for the treated Flow clips from all 3 spaces, refining the `Bricolage Grotesque` kinetic titles inside 80% title-safe bounds, and ending on the clean `#F7F5F0` Volea lockup.
  - **`video/volea-launch`:** Update `SPEC.md` first, then refresh `assets/screens/*.png` against the current running app if needed. Integrate Flow B-roll clips into `compositions/hook.html` (or `reveal.html`) and `compositions/payoff.html` while keeping `courts.html` and `checkout.html` as razor-sharp 2× HiDPI UI walkthroughs. Keep `snap-crackle.mp3` (or upgraded track) + add short UI click/whoosh `<audio id="...">` cues. Sync `public/videos/volea-launch.vtt` and the `Club Film · <N>s` badge in `src/components/HeroShowcaseVideo.tsx`.

### 4.4 Edge Cases & Performance Guardrails

- **AI artifacts on fast motion:** If a Flow clip has warped paddles, extra fingers, or flickering court lines, trim to the cleanest 2.5–3.5s window via `data-trim-start` / source trim or regenerate that single shot before locking the HyperFrames timeline.
- **Payload weight for web autoplay:** Current MP4s are ~1.4 MB (spaces/launch) and ~3.9 MB (hero reel). Real video compresses heavier than still pans; target **≤ 2.5 MB** per space loop, **≤ 4.5 MB** for `volea-hero-reel.mp4`, and **≤ 5–6 MB** for `volea-launch.mp4` (H.264, `yuv420p`, `+faststart`) so LCP and mobile playback stay snappy.
- **Reduced motion:** `SpaceAmbientVideo.tsx` and `HeroShowcaseVideo.tsx` already pause under `prefers-reduced-motion: reduce` and display static `poster` images; verify posters still match the upgraded footage tone.
- **Caption / location accuracy:** Existing `public/videos/volea-launch.vtt` references "Tanay, Rizal" and `00:29.000`; verify the club location copy and exact timestamp alignment during Phase 4.

### 4.5 Validation Approach

- **Environment gate:** `hyperframes doctor --json` (confirm FFmpeg + FFprobe are `ok` before Phase 2 renders).
- **Per-video automated lint:** `hyperframes check --json` (0 errors; every warning reviewed).
- **Visual frame QA:** `hyperframes snapshot --review` (or targeted `--at` timestamps) inspected visually for safe margins, crop alignment, pill-overlap clearance, and loop endpoints.
- **Interactive review:** `hyperframes preview --background` before final delivery renders.
- **Site integration check:** Run local Next.js dev server and inspect Home (`/`), `/pickleball`, `/wellness`, and `/cafe` on desktop and mobile viewports (including muted autoplay, unmute/controls on `volea-launch`, and DevTools network payload size).

---

## 5. Phase-by-Phase Roadmap

### Phase 1 — Google Flow Asset Production & Clip Curation
- **Outcome:** 6–9 clean, text-free 16:9 Google Flow `.mp4` clips exported, vetted for visual consistency, and staged in `video/*/assets/video/`.
- **Prerequisites:** Existing 6 reference photos in `video/space-*/assets/images/`.
- **Work:**
  - [ ] Generate 2–3 raw 16:9 Flow clips for **Pickleball Courts** using `courts-wide.webp` and `courts-detail.jpg` as Frames-to-Video anchors.
  - [ ] Generate 2–3 raw 16:9 Flow clips for **Wellness (Reformer Pilates)** using `wellness-wide.webp` and `wellness-detail.jpg`.
  - [ ] Generate 2–3 raw 16:9 Flow clips for **Cafe** using `cafe-wide.webp` and `cafe-espresso.jpg`.
  - [ ] Review each clip at full size; reject/re-roll any clip with distorted paddles, warped limbs, text hallucinations, or jittery lines.
  - [ ] Save approved raw clips into `video/space-{courts,wellness,cafe}/assets/video/` (and copy/share the selected hero cuts into `video/volea-hero-reel/assets/video/` and `video/volea-launch/assets/video/`).
- **Acceptance checks:**
  - At least 2 clean clips per space (6+ total) exist locally with no embedded text/watermarks and clean bottom-left framing.
- **Decision / Validation Gate:** Before Phase 2 edits/renders begin, run `hyperframes doctor --json` to confirm FFmpeg/FFprobe availability and confirm whether to send the one-time HyperFrames usage note.

### Phase 2 — Rebuild & Render the 3 Space Ambient Videos
- **Outcome:** `public/videos/volea-courts.mp4`, `volea-wellness.mp4`, and `volea-cafe.mp4` upgraded to clean, unified-grade live-action loops with zero mid-video title cards.
- **Prerequisites:** Phase 1 clips staged; `hyperframes doctor --json` passing.
- **Work:**
  - [ ] Run `hyperframes media-treatment` with one shared warm hospitality look (subtle grain, balanced contrast/warmth) across the raw space clips so all 3 spaces look shot on the same camera.
  - [ ] Update `video/space-courts/compositions/reel.html` (and `index.html` duration if adjusted) to sequence timed `<video muted>` clips cleanly, removing `.title-card` and `.end-card`.
  - [ ] Update `video/space-wellness/compositions/reel.html` with the same clean loop structure.
  - [ ] Update `video/space-cafe/compositions/reel.html` with the same clean loop structure.
  - [ ] Run `hyperframes check --json` and `hyperframes snapshot --at` (start, transition, end frames) on all 3 projects; fix any lint or framing issues.
  - [ ] Preview in HyperFrames (`hyperframes preview --background`), then render and export to `public/videos/volea-{courts,wellness,cafe}.mp4`.
- **Acceptance checks:**
  - Zero errors from `hyperframes check --json` on all 3 projects.
  - Visual snapshot check confirms clean `1600×1000` framing, no text cards, and unobscured focal subject when paired with the bottom-left pills on `/pickleball` and `/cafe`.
  - Each exported MP4 loops smoothly and stays within the web payload budget (≤ 2.5 MB target).

### Phase 3 — Rebuild & Render the Hero Banner Video (`volea-hero-reel.mp4`)
- **Outcome:** `public/videos/volea-hero-reel.mp4` upgraded into a cohesive ~18s **Play → Recover → Refill** live-action montage with minimal `Bricolage Grotesque` kinetic titles.
- **Prerequisites:** Phase 2 treated clips ready (reused directly — no new Flow generation required).
- **Work:**
  - [ ] Copy the treated Flow clips from Phase 2 into `video/volea-hero-reel/assets/video/`.
  - [ ] Redesign `video/volea-hero-reel/compositions/reel.html` to cut across Courts → Wellness → Cafe with crisp, restrained `Bricolage Grotesque` titles (`Play.`, `Recover.`, `Refill.`) inside the 80% title-safe box and a clean `#F7F5F0` Volea end lockup.
  - [ ] Run `hyperframes check --json` and `hyperframes snapshot --review` to verify typography contrast over footage and seamless loop reset.
  - [ ] Preview via `hyperframes preview --background`, then render to `public/videos/volea-hero-reel.mp4`.
- **Acceptance checks:**
  - Zero errors from `hyperframes check --json`.
  - All 3 spaces appear cleanly with legible titles at both desktop and mobile `aspect-[16/10]` sizes.
  - Output MP4 is ≤ 4.5 MB target and plays immediately on Home hero (`priority` / `preload="auto"`).

### Phase 4 — Redesign & Render the Tutorial / Launch Film (`volea-launch.mp4`)
- **Outcome:** `public/videos/volea-launch.mp4` upgraded to a ~28s Hybrid Club Film + Booking Walkthrough combining Flow club B-roll, refreshed UI booking captures, music + tactile SFX, and synced `.vtt` captions.
- **Prerequisites:** Phase 2 treated Flow clips ready; local app runnable if UI screenshots need re-capture.
- **Work:**
  - [ ] Update `video/volea-launch/SPEC.md` with the revised 6-scene shot list integrating Flow B-roll into the opening hook/reveal and closing payoff while preserving the `courts → 40% QR checkout → VL-8492 receipt` walkthrough.
  - [ ] Audit `video/volea-launch/assets/screens/*.png` against the current live site; re-capture any outdated UI screens at 2× HiDPI.
  - [ ] Integrate treated Flow `<video muted>` clips into the lifestyle scenes (`hook.html` / `reveal.html` / `payoff.html`) and tighten UI cursor/punch-in timing in `courts.html` and `checkout.html`.
  - [ ] Mix background music (`snap-crackle.mp3` or upgraded track) + subtle UI click/whoosh SFX via dedicated `<audio id="...">` tracks.
  - [ ] Run `hyperframes check --json` and `hyperframes snapshot --review` (writing updated `REVIEW.md`), then preview via `hyperframes preview --background`.
  - [ ] Render to `public/videos/volea-launch.mp4`, update `public/videos/volea-launch.vtt` to match the final timestamps and copy, and sync the `Club Film · <N>s` duration label in `src/components/HeroShowcaseVideo.tsx` if duration changed.
- **Acceptance checks:**
  - Zero errors from `hyperframes check --json`; `REVIEW.md` passes all QA timestamps (including phone readability at 360px).
  - Video reads clearly both muted (autoplay) and unmuted (music + SFX without clipping).
  - `public/videos/volea-launch.vtt` cues align with on-screen scenes and `HeroShowcaseVideo.tsx` badge matches actual runtime.

### Phase 5 — Full-Site Verification & Cleanup
- **Outcome:** All 5 redesigned videos verified live across the Next.js site with posters, reduced-motion fallbacks, and clean git diff.
- **Prerequisites:** Phases 2–4 rendered into `public/videos/`.
- **Work:**
  - [ ] Inspect `/`, `/pickleball`, `/wellness`, and `/cafe` in a browser (desktop + mobile) to confirm autoplay, looping, framing, glass-pill legibility, and `HeroShowcaseVideo` controls (play/pause, unmute, volume, replay, fullscreen, captions).
  - [ ] Verify `prefers-reduced-motion: reduce` falls back cleanly to static posters.
  - [ ] Check final MP4 file sizes and confirm no temporary/unwanted raw files were left in `public/videos/`.
- **Acceptance checks:**
  - Zero console/network 404s for `/videos/*.mp4` and `/videos/volea-launch.vtt`.
  - All 5 videos play smoothly with cohesive color/motion and zero layout shift.

---

## 6. Dependencies, Remaining Uncertainties, and Next Step

- **Ordering & parallelism:**
  - **Phase 1** blocks Phases 2–4 because all 5 videos draw from the same 6–9 Flow clips.
  - Inside **Phase 2**, `space-courts`, `space-wellness`, and `space-cafe` are independent once the shared `media-treatment` preset is chosen and can be edited/rendered in parallel.
  - **Phase 3** (`volea-hero-reel`) and **Phase 4** (`volea-launch`) can run in parallel once Phase 2's treated clips exist.
- **Remaining uncertainties (to resolve at execution time):**
  1. **Local FFmpeg/FFprobe status:** Not yet verified (`hyperframes doctor --json` will be the first command before Phase 2).
  2. **UI screenshot freshness:** Need to verify whether the 7 screenshots in `video/volea-launch/assets/screens/` still match the current live UI before Phase 4.
  3. **Exact club location copy in `volea-launch.vtt`:** Current `.vtt` mentions `"Tanay, Rizal"` while `DESIGN.md` references BGC map blocks — confirm the exact venue location copy when updating `.vtt` in Phase 4.
- **First actionable step:** Start **Phase 1** — I can generate a copy-pasteable, clip-by-clip **Google Flow Prompt Sheet** (with exact camera directions, lighting notes, negative prompts, and reference image paths) so you can generate and download the 6–9 clips in one Flow session.
