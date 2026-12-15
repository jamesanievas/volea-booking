GOAL:    A viewer immediately feels the relief of booking an indoor pickleball court, wellness session, or asking Volea AI with zero logins and a 40% GCash/Maya QR deposit — and clicks "Book a Court".
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    28 s x 30 fps = 840 frames (6 back-to-back scenes on track 0; beat grid target 124 BPM = ~14.5 frames/beat)
LOOK:    ground #F7F5F0 warm alabaster (primary daylight stage), #EFECE6 warm sand (checkout stage), #1C1917 deep espresso (hook & payoff contrast);
         ink #1C1917 on light, #F7F5F0 on dark, muted #57534E;
         one accent #C2410C terracotta clay (#FDBA74 highlight on dark) rationed to primary CTA pills, active court, 40% deposit, and Volea dot;
         display face Bricolage Grotesque 700 (56-92 px, tracking -0.03em), body face DM Sans 500/700 (30-42 px, tabular-nums);
         medium: real 2x HiDPI Volea product screens framed flat inside crisp 24 px rounded cards (1560-1640 px wide, shadow 0 24px 64px rgba(28,25,23,0.14)), never tilted in 3D, never floating tiny in a black void.
OBJECTS: 1) Group chat message stack (rounded 22 px `#2A2522` bubbles with timestamps & typing dot) representing the old booking hassle;
         2) Terracotta `Book a Court →` CTA pill (`#C2410C`, 9999 px radius, inset highlight);
         3) Big purpose-built Volea cursor (`56 px` crisp white-stroked pointer with `#1C1917` fill, 5.2% of frame height);
         4) Real 2x HiDPI captured Volea UI screens (`home.png`, `pickleball-court1.png`, `pickleball-court2.png`, `checkout-drawer.png`, `receipt.png`, `wellness-coaches.png`, `ai-assistant.png`);
         5) Real transparent Volea mark (`assets/images/volea-logo.png`).
MOTION:  enter: expo.out (0.35-0.55 s) for UI frames, power4.out (0.18-0.24 s) with blur(8px)->0 for editorial titles;
         move/camera: power2.inOut (0.45-0.65 s) for punch-ins (1.0 -> 1.48x) and cursor glides;
         exit/zoom-through: power3.in (0.30-0.42 s);
         titles land dead still after entrance; staggers 60-110 ms (2-3 frames).
SHOTS:
  01 hook     (0-120f / 0.0-4.0s):   Frame 0 already shows first chat bubble ("Who booked Sunday 4 PM?") on #1C1917 espresso; two more frustration bubbles stack at 0.55s & 1.15s; terracotta `Book a Court →` pill rises at 2.1s, cursor glides & clicks at 3.25s, pill zooms 1->24x (`power3.in`) flooding screen to #F7F5F0 at 3.95s.
  02 reveal   (120-255f / 4.0-8.5s): Real Volea Home (`home.png`, 1600x1000) settles from 1.08->1.0 (`expo.out`) on #F7F5F0 ground with top editorial line "One roof. Zero logins" (36 px, held 1.8s); camera punches 1.0->1.45x (`power2.inOut`) onto hero `Book a Court →` CTA at 6.1s; cursor clicks at 7.9s triggering match-cut rebound into `/pickleball`.
  03 courts   (255-420f / 8.5-14.0s): Real `/pickleball` (`pickleball-court1.png`) settles 1.04->1.0; crisp pill label "Pick court & consecutive slots" lands top-left (32 px); cursor glides to Court 2 on SVG map and clicks at 10.15s -> instant live swap to `pickleball-court2.png`; camera punches 1.0->1.52x onto sticky "Your Booking" `40% deposit today ₱680` card at 11.4s; cursor clicks `Continue to Deposit` at 13.55s -> whip right-to-left.
  04 checkout (420-585f / 14.0-19.5s): Real `CheckoutDrawer` (`checkout-drawer.png`) enters smoothly on #EFECE6 warm sand ground (`x: 180->0`, `expo.out`) beside editorial readout "40% GCash / Maya QR · 60% at Venue"; camera punches 1.0->1.42x onto the `Due now (40%) ₱680` + `Copied ✓` QR panel at 15.8s; cursor clicks `Submit Proof & Lock Slot` at 18.95s -> clean whip to payoff.
  05 payoff   (585-735f / 19.5-24.5s): Deep `#1C1917` payoff beat: real `VL-8492` guest receipt (`receipt.png`) locks in crisp (`scale: 1.08->1.0`, `expo.out`) with badge "Slot Locked · VL-8492" (19.5-22.0s); whips at 22.0s into crisp dual real-UI reveal of **Wellness Coaches** (`wellness-coaches.png`) + **Ask Volea AI** (`ai-assistant.png`) with title "Wellness, Cafe & Ask Volea AI" (22.0-24.5s).
  06 endcard  (735-840f / 24.5-28.0s): `#F7F5F0` warm alabaster canvas; claim line "No account. 40% QR. You're on court" lands sharp (`blur(8px)->0`, 24.6-25.8s), wipes smoothly to centered Volea logo lockup (`volea-logo.png` + `Volea` 84 px Bricolage Grotesque) + terracotta `Book a Court` CTA + `volea-booking.vercel.app`, holding dead still 26.2-28.0s.
BANNED:  black/navy void with tiny floating UI, glow/bloom/neon/particles, purple/blue gradients, 3D-tilted product UI, serif display, numbered 01/02 decorative labels, corner HUD brackets, docked corner logo, three-card feature grids, titles drifting after landing, breathing/floating loops, CSS transform on GSAP-animated elements, empty black frame 0.
QA:      Check frames at 0.1s (non-empty chat hook), 3.3s (cursor click on pill), 4.8s (Home reveal), 10.4s (Court 2 live swap), 12.6s (₱680 deposit punch-in), 16.6s (CheckoutDrawer QR focus), 20.5s (VL-8492 receipt payoff), 23.2s (Wellness + Ask Volea AI), 27.2s (End card lockup & phone readability at 360px).
