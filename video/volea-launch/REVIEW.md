# Volea Launch Film — Review (`REVIEW.md`)

## Creative Calls & Storylines Not Built
- **Built:** Direction 1 — *"One Tap, Locked In"* (29.3s, 1920x1080, 30 fps) using real 2x HiDPI captured Volea UI screens, real Volea brand logo (`volea-logo.png`), real `Bricolage Grotesque 700` + `DM Sans 500/700` `.woff2` fonts, and editable root variables (`brandName`, `groundColor`, `darkGroundColor`, `sandGroundColor`, `inkColor`, `accentColor`, `claimText`, `ctaText`, `siteUrl`).
- **Not built (preserved in `STORYLINES.md`):** Direction 2 (*"The Court Line"*, kinetic typography + match-cut terracotta dot) and Direction 3 (*"VL-8492, Backwards"*, reverse deconstruction from confirmed receipt).

## What Was Measured vs. Visually Inspected
- **Measured (`hyperframes check --json`):**
  - Lint: `0 errors / 0 warnings` across all 7 files.
  - Runtime: `0 errors / 0 warnings`.
  - Layout: `0 errors / 0 warnings` (`2` info-level 1-frame overlap notices during the 0.1s whip handoff inside `payoff.html`).
  - Contrast: `23/23` checked elements passed (`0 errors / 0 warnings`).
  - Craft: `0 errors / 1 warning` (`film_silent` — see below).
- **Visually inspected (`hyperframes snapshot --review`):**
  - Reviewed all 12 beat frames (`review-beats.jpg`), 5 cut seam strips (`review-seam-01..05.jpg`), and the 360 px phone sheet (`review-phone.jpg`).
  - Fixed 4 P0/P1 findings from pass 1: eliminated a blank frame at `22s` during the `payoff` whip handoff, landed the full endcard lockup (`Volea` + `Book a Court` + URL) cleanly by `26.9s` with `2.4s` hold, added a bold Frame 0 hook headline (`"Still booking courts like this?"`), and matched `checkout.html`'s `₱340 / ₱510` split to the real captured screenshot.
- **Not checked / pending:** No audio track is mixed yet (and audio cannot be heard by the agent — once a track + SFX are added, loudness/transients will be measured with `hyperframes audio`).

## Weakest Shot & Next Polish
- **Weakest beat:** `payoff` Beat B (`22.0–24.5s`) packs Wellness Coaches and Ask Volea AI side-by-side into `2.5s`; with an extra `1.5s` or a dedicated `Ask Volea AI` zoom beat, viewers could read the full Gemini reply even more easily on a phone screen.

## Warnings Kept on Purpose
- `film_silent` (`index.html`): Kept intentionally for this preview pass because neither a local music model nor HeyGen audio sign-in is configured yet (per `references/sound.md §3`). Drop an upbeat 124 BPM `.mp3`/`.wav` track + UI SFX into `assets/audio/` and add `<audio id="..." class="clip" ...>` on a dedicated track in `index.html` before the final MP4 render.
