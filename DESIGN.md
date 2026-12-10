# Volea — Design System (`DESIGN.md`)

Extracted strictly from the 7 approved Stitch mockups in `design-mock/` (`home.html`, `pickleball.html`, `wellness.html`, `cafe.html`, `contact.html`, `checkout-drawer.html`, `guest-receipt.html`). Do not invent colors, fonts, spacing, radii, or component styles not listed here.

---

## 1. Colors

The approved mockups render in **Light Mode** by default (`darkMode: 'class'` is configured in Tailwind with the dark token set below).

### Light Mode (Active in Mockups)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Page Canvas (`light-background`) | `#F7F5F0` | Main warm alabaster stone page background across all screens |
| Elevated Card / Lowest Surface | `#FFFFFF` | Cards, sticky booking summary, checkout drawer, receipt |
| Surface Container / Secondary Fill | `#EFECE6` | Secondary warm sand pill buttons, subtle controls, studio tint (`pool-tint`) |
| Surface Container High / Hover / Outline Variant | `#E5E0D8` | Hover fill for `#EFECE6` pills, dividers, input borders, drawer edge |
| Surface Container Highest | `#DDD6CC` | High-contrast neutral surface step |
| Structural Ink (`brand-navy` / `light-on-surface`) | `#1C1917` | Headings, active nav, selected date cards, dark checkout band background |
| Muted Body Ink (`light-on-surface-variant`) | `#57534E` | Body copy, inactive nav links, secondary labels |
| Subtle Outline / Metadata Ink (`light-outline`) | `#78716C` | Captions, map labels, dashed upload borders, muted metadata |
| **Primary Accent (`light-primary`)** | **`#C2410C`** | Primary Terracotta Clay CTAs, confirmed/selected state, active focus rings |
| Primary Hover (`light-primary-container`) | `#9A3412` | Primary button hover fill & border |
| On-Primary Ink | `#FFFFFF` | Text/icons on `#C2410C` and `#1C1917` |
| Accent Soft Tint (`court-tint`) | `#FFF1EB` | Soft terracotta badges, status pills, drawer utility buttons |
| Accent Soft Hover / Map Block | `#FFE4D6` | Hover/secondary terracotta tint |
| Accent Border (`court-border`) | `#FED7AA` | Borders on terracotta-tinted chips/buttons |
| Dark-Band Eyebrow Accent (`light-inverse-primary`) | `#FDBA74` | Uppercase eyebrow text inside `#1C1917` dark bands |
| Map Park Block Tint | `#E7ECE5` | Muted sage park block on BGC vector map |
| Error (`light-error`) | `#BA1A1A` | Error ink (`#FFDAD6` container, `#93000A` on-container) |

### Dark Mode (Defined in Mockup Config)

| Token | Hex |
| :--- | :--- |
| `dark-background` / `dark-surface` | `#101411` |
| `dark-surface-container-lowest` | `#0B0F0C` |
| `dark-surface-container-low` | `#181D19` |
| `dark-surface-container` | `#1C211D` |
| `dark-surface-container-high` | `#272B27` |
| `dark-surface-container-highest` | `#313632` |
| `dark-surface-bright` | `#363A36` |
| `dark-on-surface` / `dark-on-background` | `#E0E4DD` |
| `dark-on-surface-variant` | `#BFC9BE` |
| `dark-outline` | `#89938A` |
| `dark-outline-variant` / `dark-surface-variant` | `#3F4941` |
| `dark-primary` | `#89D7A2` (`on-primary` `#00391D`) |
| `dark-primary-container` | `#15683D` (`on-primary-container` `#95E4AE`) |
| `dark-secondary` | `#A0C9FF` (`on-secondary` `#00325A`) |
| `dark-secondary-container` | `#0D4B80` (`on-secondary-container` `#8CBBF7`) |
| `dark-error` | `#FFB4AB` (`on-error` `#690005`, container `#93000A` / `#FFDAD6`) |

---

## 2. Typography

- **2 Font Families (zero italics):**
  - **Display / Headings (`display`, `headline`):** `'Bricolage Grotesque', sans-serif` (Google Fonts weights `600, 700`) — used for `H1`, section `H2`, and the `Volea` navbar wordmark.
  - **Body / UI / Numerals (`title`, `body`, `label`, `mono`):** `'DM Sans', sans-serif` (Google Fonts weights `400, 500, 600, 700`) — used for card `H3`, nav links, buttons, body copy, time slots, booking code (`VL-8492`), and `₱` prices.
- **Icon Font:** `Material Symbols Outlined` (`1em` inline-block, `line-height: 1`).
- **Tabular Numerals:** Apply `tabular-nums` to all prices (`₱`), times, dates, phone numbers, and receipt codes (`VL-8492`).

### Type Scale

| Role | Font | Size | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Hero `H1` | Bricolage Grotesque | `50px` (`32px` mobile) | `1.06` (`58px` / `38px`) | `-0.03em` (`-1.56px`) | `700` |
| Subpage `H1` (`display-md`) | Bricolage Grotesque | `42px` (`28px` mobile) | `48px` (`34px` mobile) | `-1.26px` | `700` |
| Section `H2` | Bricolage Grotesque | `32px`–`34px` (`24px` mobile) | `1.15` (`40px` / `30px`) | `-0.02em` | `600`–`700` |
| Drawer / Sub-section `H2` | Bricolage Grotesque | `22px`–`26px` | `28px`–`32px` | `-0.66px` to `-0.78px` | `600` |
| Navbar Wordmark | Bricolage Grotesque | `18px` | `1` | `-0.02em` | `700` |
| Card `H3` (`title-lg`) | DM Sans | `20px` | `26px` | `-0.4px` (`-0.01em`) | `600` |
| Body Large / Lead | DM Sans | `17px`–`18px` | `1.55` (`28px`) | `0` | `400` |
| Body Default | DM Sans | `16px` | `24px` (`1.5`) | `0` | `400` |
| Body Small / Input / Nav | DM Sans | `14px`–`15px` | `20px` | `0` | `400` (body), `500` (inactive nav), `600` (active nav / CTA) |
| Label / Chip / Caption | DM Sans | `12px`–`13px` | `16px`–`18px` | `0`–`0.2px` | `500`–`600` |

---

## 3. Spacing Scale

Named tokens from the mockup config (plus standard Tailwind 4px grid used in body):

- `gutter-xs`: `4px`
- `gutter-sm`: `8px`
- `gutter-md`: `16px`
- `gutter-lg`: `24px`
- `gutter-xl`: `32px`
- `page-margin`: `32px`
- `section`: `64px`
- `btn-x`: `22px`, `btn-y`: `12px`
- Navbar vertical padding: `py-5` (`20px`); center nav link gap: `28px`
- Checkout drawer width: `460px`, inner padding `28px` (`p-7`), stack gap `24px` (`gap-6`)

---

## 4. Border Radius

| Token / Class | Value | Usage |
| :--- | :--- | :--- |
| `rounded-sm` | `6px` | Micro badges, court tags, small chips |
| `rounded-btn` | `10px` | Drawer inputs, drawer square/rect buttons |
| `rounded` (`DEFAULT`) | `12px` | Time slot chips, compact interactive controls |
| `rounded-media` | `14px` | Inner media frames, map sub-panels |
| `rounded-md` / `rounded-[16px]` | `16px` | Date day-cards, nested info cards |
| `rounded-lg` / `rounded-[20px]` | `20px` | Map container, medium cards |
| `rounded-xl` / `rounded-[24px]` | `24px` | Primary white cards, hero media frames, receipt ticket |
| `rounded-full` | `9999px` | Page CTAs, navbar CTA, segmented toggles, status pills |

---

## 5. Shadows & Motion

### Shadows
- **Elevated Card (`24px` cards, receipt):** `0 1px 2px rgba(28,25,23,0.04), 0 8px 24px rgba(28,25,23,0.06)`
- **Hero / Featured Media:** `0 1px 2px rgba(28,25,23,0.04), 0 20px 48px rgba(28,25,23,0.12)`
- **Compact Card / Date Card:** `0 1px 2px rgba(28,25,23,0.04), 0 4px 12px rgba(28,25,23,0.04)`
- **Glass Overlay Chip:** `0 4px 16px rgba(28,25,23,0.12)`
- **Selected Charcoal Control:** `0 4px 14px rgba(28,25,23,0.16)`
- **Primary Button (Navbar / Small):** `inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 3px rgba(28,25,23,0.14)`
- **Primary Button (Hero / Page CTA):** `inset 0 1px 0 rgba(255,255,255,0.22), 0 4px 12px rgba(194,65,12,0.22)`
- **Drawer Primary Submit:** `inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(28,25,23,0.12)`
- **Subtle Utility Button:** `0 1px 2px rgba(28,25,23,0.06)`
- **Drawer Overlay:** `shadow-2xl`

### Transitions
- `state-change`: `150ms ease-out` (hover/color/active micro-interactions)
- `surface-enter`: `250ms cubic-bezier(0.2, 0, 0, 1)` (drawer open)
- `surface-exit`: `150ms cubic-bezier(0.3, 0, 1, 1)` (drawer close)

---

## 6. Component Rules

### Navbar (`<header>`)
- Transparent over `#F7F5F0` canvas (`py-5`), **no bottom border**.
- 3-slot balanced grid (`grid-cols-[1fr_auto_1fr]`):
  1. Left: `Volea` logo mark (`h-[28px] mix-blend-multiply`) + `Volea` wordmark (`Bricolage Grotesque 700 18px`).
  2. Dead center: 5 links (`Home`, `Pickleball`, `Wellness`, `Cafe`, `Contact`), `gap-[28px]`, `14px`. Active link is `font-semibold text-[#1C1917]` with **no pill or underline**; inactive is `font-medium text-[#57534E] hover:text-[#1C1917]`.
  3. Right: Primary terracotta pill CTA `Book a Court` (`h-[36px] px-4 rounded-full`).

### Buttons
- **Page Primary CTA:** `rounded-full`, `h-[46px] px-6`, `bg-[#C2410C] text-white font-semibold text-[15px]`, inset highlight + terracotta shadow, `hover:bg-[#9A3412] hover:-translate-y-px active:scale-[0.97]`, `focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2`. Max **one** primary terracotta CTA per viewport block.
- **Page Secondary CTA:** `rounded-full`, `h-[46px] px-6`, `bg-[#EFECE6] text-[#1C1917] font-semibold text-[15px] hover:bg-[#E5E0D8] active:scale-[0.97]`.
- **Drawer Primary Submit:** `w-full min-h-[44px] px-[22px] py-[12px] rounded-[10px] bg-[#C2410C] border border-[#9A3412] text-white font-semibold text-[15px]`.
- **Drawer Utility / Copy / Close Button:** `min-h-[44px] px-4 rounded-[10px] bg-[#FFF1EB] border border-[#FED7AA] text-[#1C1917] text-[12px] font-medium`.

### Cards
- Borderless `#FFFFFF` surface, `rounded-[24px] overflow-hidden`, elevated card shadow (`0 1px 2px rgba(28,25,23,0.04), 0 8px 24px rgba(28,25,23,0.06)`).
- Media at the top of feature cards is **full-bleed edge-to-edge** (`object-cover`, flush with card top/sides), never inset with padding.
- High-contrast promo/process band uses `#1C1917` background, `#FFFFFF` headings, `#FDBA74` uppercase eyebrow.

### Inputs (Checkout Drawer)
- Full-width, `min-h-[44px] px-3.5 rounded-[10px]`, `border border-[#E5E0D8] bg-[#FFFFFF]`, `text-[#1C1917] text-[14px]`.
- Focus state: `focus:border-[#C2410C] focus:ring-0`.
- Numeric inputs (mobile `+63`, reference number) apply `tabular-nums`.
