# Phase 1 — Google Flow Prompt & Reference-Frame Sheet

Generate **6 core clips** (2 per space) in **Google Flow** using **Frames to Video** with your existing Volea photos as the **Start Frame**. Those exact 6 clips will power all 5 videos (`volea-courts`, `volea-wellness`, `volea-cafe`, `volea-hero-reel`, and the lifestyle scenes in `volea-launch`).

## Global Google Flow Settings
- **Mode:** `Frames to Video` (upload the exact image listed under **Start Frame**)
- **Aspect Ratio:** `16:9` (Landscape)
- **Model:** Veo 3 / Veo 3.1 (Quality or Fast — pick whichever gives the cleanest architectural stability)
- **Audio:** Off / ignored (HyperFrames mutes all B-roll and handles the final sound mix)
- **Framing rule:** Keep the subject centered and leave the bottom-left corner calm (the Pickleball and Cafe pages overlay a small glass pill there).
- **Drop folder:** Save all downloaded `.mp4` files into `video/_flow-raw/` using the exact filenames below.

---

## 1. Pickleball Courts (2 clips)

### Clip 1A — `courts-wide.mp4`
- **Upload Start Frame:** `video/space-courts/assets/images/courts-wide.webp`
- **Prompt (copy-paste):**
  > Slow, steady architectural dolly-in down the center of this empty, sunlit indoor pickleball hall with slatted oak timber ceilings, concrete columns, and terracotta-and-charcoal courts. Soft natural daylight drifts subtly across the matte terracotta court surface from the high clerestory windows on the left, with a gentle barely-there movement in the black net mesh. Warm linear overhead lighting, crisp straight court lines, 35mm architectural cinema lens, empty serene luxury club atmosphere, no people, no players, no text, no logos, no watermarks.
- **What to check before keeping:** Court lines stay razor-straight, net posts stay solid, zero people or phantom objects appearing.

### Clip 1B — `courts-detail.mp4`
- **Upload Start Frame:** `video/space-courts/assets/images/courts-detail.jpg`
- **Prompt (copy-paste):**
  > Smooth, ultra-slow low-angle macro push-in toward the matte black carbon-fiber pickleball paddle and cream perforated pickleball resting on the crisp white baseline of the terracotta and charcoal indoor court. Shallow depth of field with the black net and warm oak timber hall glowing softly in the background. Subtle ambient daylight shimmer across the textured court surface, steady gimbal motion, no text, no logos, no hands warping.
- **What to check before keeping:** Paddle shape and holes on the ball stay crisp and solid with zero morphing.

---

## 2. Wellness — Reformer Pilates Studio (2 clips)

### Clip 2A — `wellness-wide.mp4`
- **Upload Start Frame:** `video/space-wellness/assets/images/wellness-wide.webp`
- **Prompt (copy-paste):**
  > Slow, serene horizontal camera glide across this sunlit minimalist Reformer Pilates studio with pale oak plank floors, warm off-white plaster walls, and natural maple wooden reformer machines with matte black carriages. Soft morning breeze gently sways the floor-to-ceiling oatmeal sheer linen curtains beside the tall frosted windows, casting soft shifting daylight across the oak floor. Calm, luxurious architectural hospitality film, 35mm lens, zero text, zero logos.
- **What to check before keeping:** Reformer frames stay rigid and straight, curtains move gently (not blowing wildly), warm serene atmosphere.

### Clip 2B — `wellness-detail.mp4`
- **Upload Start Frame:** `video/space-wellness/assets/images/wellness-detail.jpg`
- **Prompt (copy-paste):**
  > Gentle, intimate slow-motion pan across the natural maple wood Reformer Pilates carriage, matte black leather upholstery, neatly coiled black fabric straps, and brushed steel pulleys. Soft diffused daylight filters through the sheer oatmeal linen curtains on the right, subtle fabric sway in the background, warm organic textures, shallow depth of field, cinema camera movement, no text, no logos.
- **What to check before keeping:** Steel pulleys and straps stay clean and crisp; smooth, meditative camera drift.

---

## 3. Courtside Cafe (2 clips)

### Clip 3A — `cafe-wide.mp4`
- **Upload Start Frame:** `video/space-cafe/assets/images/cafe-wide.webp`
- **Prompt (copy-paste):**
  > Slow, graceful architectural dolly across this empty, minimalist limestone monolith coffee bar with a matte black dual-group espresso machine, walnut portafilter handles, and floating oak shelves lined with speckled ceramic matcha bowls and bamboo whisks. Soft morning daylight drifts gently across the textured limestone counter from the tall frosted windows on the right, with a delicate wisp of warm steam rising quietly from the espresso machine. Serene luxury hospitality commercial film, 35mm lens, rock-steady shelves and ceramics, no people, no barista, no text, no logos.
- **What to check before keeping:** Ceramic bowls, shelves, and espresso machine stay completely solid and steady, with soft daylight/steam ambiance only.

### Clip 3B — `cafe-espresso.mp4`
- **Upload Start Frame:** `video/space-cafe/assets/images/cafe-espresso.jpg`
- **Prompt (copy-paste):**
  > Rich, tactile slow-motion close-up of two silky golden-brown espresso streams pouring continuously from the walnut-handled double-spout portafilter into the speckled cream ceramic cup on the stainless steel drip tray. Delicate wisps of warm steam curl upward in soft side daylight, glossy crema swirling gently as the cup fills. Ultra-crisp macro commercial food photography, subtle micro-dolly forward, no text, no logos.
- **What to check before keeping:** Espresso stream flows smoothly downward (not reverse/floating), steam looks natural, cup stays stationary.

---

## Checklist — Drop Your 6 Files Here

Save the 6 approved clips in `video/_flow-raw/`:

- [ ] `video/_flow-raw/courts-wide.mp4`
- [ ] `video/_flow-raw/courts-detail.mp4`
- [ ] `video/_flow-raw/wellness-wide.mp4`
- [ ] `video/_flow-raw/wellness-detail.mp4`
- [ ] `video/_flow-raw/cafe-wide.mp4`
- [ ] `video/_flow-raw/cafe-espresso.mp4`

Once those 6 files are in `video/_flow-raw/`, reply **"clips ready"** (or tell me if any clip needs trimming/fixing) and I will immediately run Phase 2 (`media-treatment`, HyperFrames rebuild, check, snapshot review, preview, and MP4 export for all 3 space videos), then Phase 3 and Phase 4.
