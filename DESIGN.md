# Point A — Design System (`DESIGN.md`)

Extracted strictly from the 7 approved Stitch mockups in `design-mock/` (`home.html`, `pickleball.html`, `wellness.html`, `cafe.html`, `contact.html`, `checkout-drawer.html`, `guest-receipt.html`). Do not invent colors, fonts, spacing, radii, or component styles not listed here.

---

## 1. Colors

The approved mockups render in **Light Mode** by default (`darkMode: 'class'` is configured in Tailwind with the dark token set below).

### Light Mode (Active in Mockups)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Page Canvas | `#F5F7FA` | Main page background across all screens |
| Elevated Card / Lowest Surface | `#FFFFFF` | Cards, sticky booking summary, checkout drawer, receipt |
| Surface Container Low | `#F6F8FA` / `#F8FAFC` | Subtle inset containers, light map land |
| Surface Container / Secondary Fill | `#F1F4F8` | Secondary pill buttons, subtle controls |
| Secondary Hover Fill | `#E4E9F0` | Hover state for `#F1F4F8` pills |
| Surface Container High | `#E9EEF4` / `#E8EDF4` / `#EEF2F6` | Inactive slots, subtle map blocks |
| Hairline / Outline Variant | `#E2E8F0` | Dividers, input borders, drawer edge, map strokes |
| Structural Ink (`brand-navy`) | `#0A1D56` | Headings, active nav, selected date cards, dark band background |
| Muted Body Ink | `#475569` | Body copy, inactive nav links, secondary labels |
| Subtle Outline / Metadata Ink | `#64748B` | Captions, map labels, muted metadata |
| **Primary Accent (`light-primary`)** | **`#127848`** | Primary CTAs, success/confirmed state, active focus rings |
| Primary Hover (`light-primary-container`) | `#0E5F39` | Primary button hover fill & border |
| On-Primary Ink | `#FFFFFF` | Text/icons on `#127848` and `#0A1D56` |
| Court Green Tint (`court-tint`) | `#E6F4EC` | Soft green badges, status pills, drawer utility buttons |
| Court Green Border (`court-border`) | `#D3EADD` / `#D5ECDF` | Borders on green-tinted chips/buttons |
| Dark-Band Eyebrow Accent | `#6EE7B7` | Uppercase eyebrow text inside `#0A1D56` navy bands |
| Studio Blue Tint (`pool-tint`) | `#E8EFF7` | Wellness/studio soft tint chips & surfaces |
| Secondary Blue (`light-secondary`) | `#1B4D89` | Secondary semantic token |
| Warning (`warning`) | `#95454C` | Warning / pending semantic token |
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

- **Font Family (1 family only, zero italics):** `'Source Sans 3', 'Source Sans Pro', sans-serif` (Google Fonts weights `400, 500, 600, 700`).
- **Icon Font:** `Material Symbols Outlined` (`1em` inline-block, `line-height: 1`).
- **Tabular Numerals:** Apply `tabular-nums` to all prices (`₱`), times, dates, phone numbers, and receipt codes (`PA-8492`).

### Type Scale

| Role | Size | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- |
| Hero `H1` (Home / Subpages) | `50px` / `48px` (`32px` mobile) | `1.08` (`58px` / `38px`) | `-0.025em` (`-1.56px`) | `700` |
| Receipt / Display `H1` | `36px` (`28px` mobile) | `1.15` | `-0.02em` | `700` |
| Section `H2` | `32px`–`34px` (`24px` mobile) | `1.15` (`40px` / `30px`) | `-0.02em` | `600`–`700` |
| Card / Sub-section `H3` | `20px` | `26px` | `-0.4px` (`-0.01em`) | `600` |
| Body Large / Lead | `17px`–`18px` | `28px` (`1.55`) | `0` | `400` |
| Body Default | `16px` | `24px` (`1.5`) | `0` | `400` |
| Body Small / Input / Nav | `14px`–`15px` | `20px` | `0` | `400` (body), `500` (inactive nav), `600` (active nav / CTA) |
| Label / Chip / Caption | `12px`–`13px` | `16px`–`18px` | `0`–`0.2px` | `500`–`600` |
| Micro Badge / Court Tag | `10px`–`11px` | `14px` | `0.04em` | `600` |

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
- **Elevated Card (`24px` cards, receipt):** `0 1px 2px rgba(10,29,86,0.04), 0 8px 24px rgba(10,29,86,0.06)`
- **Hero / Featured Media:** `0 1px 2px rgba(10,29,86,0.04), 0 20px 48px rgba(10,29,86,0.12)`
- **Compact Card / Date Card:** `0 1px 2px rgba(10,29,86,0.04), 0 4px 12px rgba(10,29,86,0.04)`
- **Selected Navy Control:** `0 4px 14px rgba(10,29,86,0.16)`
- **Primary Button (Navbar / Small):** `inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 3px rgba(10,29,86,0.14)`
- **Primary Button (Hero / Page CTA):** `inset 0 1px 0 rgba(255,255,255,0.22), 0 4px 12px rgba(18,120,72,0.22)`
- **Subtle Utility Button:** `0 1px 2px rgba(10,29,86,0.06)`
- **Drawer Overlay:** `shadow-2xl`

### Transitions
- `state-change`: `150ms ease-out` (hover/color/active micro-interactions)
- `surface-enter`: `250ms cubic-bezier(0.2, 0, 0, 1)` (drawer open)
- `surface-exit`: `150ms cubic-bezier(0.3, 0, 1, 1)` (drawer close)

---

## 6. Component Rules

### Navbar (`<header>`)
- Transparent over `#F5F7FA` canvas (`py-5`), **no bottom border**.
- 3-slot balanced grid:
  1. Left: `Point A` logo mark (`h-[28px]`) + wordmark.
  2. Dead center: 5 links (`Home`, `Pickleball`, `Wellness`, `Cafe`, `Contact`), `gap-[28px]`, `14px`. Active link is `font-semibold text-[#0A1D56]` with **no pill or underline**; inactive is `font-medium text-[#475569] hover:text-[#0A1D56]`.
  3. Right: Primary green pill CTA `Book a Court` (`h-[36px] px-4 rounded-full`).

### Buttons
- **Page Primary CTA:** `rounded-full`, `h-[46px] px-6`, `bg-[#127848] text-white font-semibold text-[15px]`, inset highlight + green shadow, `hover:bg-[#0E5F39] hover:-translate-y-px active:scale-[0.97]`, `focus-visible:ring-2 focus-visible:ring-[#127848] focus-visible:ring-offset-2`. Max **one** primary green CTA per viewport block.
- **Page Secondary CTA:** `rounded-full`, `h-[46px] px-6`, `bg-[#F1F4F8] text-[#0A1D56] font-semibold text-[15px] hover:bg-[#E4E9F0] active:scale-[0.97]`.
- **Drawer Primary Submit:** `w-full min-h-[44px] px-[22px] py-[12px] rounded-[10px] bg-[#127848] border border-[#0E5F39] text-white font-semibold text-[15px]`.
- **Drawer Utility / Copy / Close Button:** `min-h-[44px] px-4 rounded-[10px] bg-[#E6F4EC] border border-[#D3EADD] text-[#0A1D56] text-[12px] font-medium`.

### Cards
- Borderless `#FFFFFF` surface, `rounded-[24px] overflow-hidden`, elevated card shadow (`0 1px 2px rgba(10,29,86,0.04), 0 8px 24px rgba(10,29,86,0.06)`).
- Media at the top of feature cards is **full-bleed edge-to-edge** (`object-cover`, flush with card top/sides), never inset with padding.
- High-contrast promo/process band uses `#0A1D56` background, `#FFFFFF` headings, `#6EE7B7` uppercase eyebrow.

### Inputs (Checkout Drawer)
- Full-width, `min-h-[44px] px-3.5 rounded-[10px]`, `border border-[#E2E8F0] bg-[#FFFFFF]`, `text-[#0A1D56] text-[14px]`.
- Focus state: `focus:border-[#127848] focus:ring-0`.
- Numeric inputs (mobile `+63`, reference number) apply `tabular-nums`.
