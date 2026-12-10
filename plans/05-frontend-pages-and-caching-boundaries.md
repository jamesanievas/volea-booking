# 05 — 5-Page Frontend Boundaries, Caching & Future Hooks

> **Note:** Visual styling, layout, typography, animations, and copy are intentionally **out of scope** here and should be planned in a dedicated frontend design pass before Phase 4. This file locks the **routing, caching, and component boundaries** so the frontend stays fast, clean, and unbloated.

---

## 1. Exact Route & Caching Map

| Route | Visibility | Data Freshness / Caching | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | Public (Page 1) | Static / ISR (`revalidate = 3600` or static) | Brand hero, overview of Pickleball, Wellness, Cafe, and CTAs to book. |
| `/pickleball` | Public (Page 2) | Page shell static; slots fetched dynamically (`no-store`) | Pick date, court, duration (`>= 1h`) → open shared checkout drawer. |
| `/wellness` | Public (Page 3) | Page shell static; classes/instructors dynamic (`no-store`) | Toggle Group Classes vs. 1-on-1 Instructors → open shared checkout drawer. |
| `/cafe` | Public (Page 4) | Static / ISR (`revalidate = 3600`) | Showcase cafe menu, ambiance, hours, and amenities (read-only, no ordering). |
| `/contact` | Public (Page 5) | Static / ISR (`revalidate = 3600`) | Location map/address, hours, phone/email, and **Facebook Messenger (`m.me/...`) CTA**. |
| `/receipt/[code]` | Unlisted Token URL | `force-dynamic` (`no-store`) | Live guest receipt status + QR/Booking Code + 40%/60% breakdown. |
| `/admin`, `/admin/login` | Private Staff | `force-dynamic` (`no-store`), auth-gated | Verification queue, 60% settlement, blocks & wellness sessions. |

---

## 2. Shared Booking UI Contract (Zero Duplication)

Do **not** build two separate checkout flows for `/pickleball` and `/wellness`. Both pages pass a normalized selection object into **one shared component**: `<BookingCheckoutDrawer />`:

```ts
type BookingSelection =
  | { targetType: 'court' | 'instructor'; resourceId: string; title: string; startsAt: string; durationHours: number; hourlyRateCentavos: number }
  | { targetType: 'class_session'; classSessionId: string; title: string; startsAt: string; durationHours: number; spots: number; maxSpots: number; hourlyRateCentavos: number };
```

**Inside `<BookingCheckoutDrawer />`:**
1. Displays summary + **exact 40% Down Payment (`₱`)** and **60% Balance at Venue (`₱`)**.
2. Displays static **GCash / Maya QR code** + account name/number.
3. Collects Guest Name, Email, Mobile Number, optional GCash Ref #.
4. Accepts **Paste (`Ctrl+V` / clipboard) or File Upload** of payment screenshot (`jpg/png/webp <= 5MB`) with instant client preview.
5. Submits to `POST /api/uploads/payment-proof` → `POST /api/bookings` → redirects to `/receipt/[code]?t=[token]`.

---

## 3. Existing Workspace Assets to Integrate in Phase 4

* `pb-bg.jpg` and files inside `media/` (inspect during the dedicated frontend design pass; optimize via `next/image` so LCP stays `< 1.5s`).

---

## 4. Clean Extension Hooks (Post-MVP — Not Built in v1)

1. **Adding AI Concierge Later:**
   * Create `POST /api/ai/chat` with tool definitions that call `AvailabilityService` and `BookingService` directly—no duplicate slot math or DB queries needed.
   * Keep the AI widget as a floating overlay across the 5 pages with a `"Chat on Messenger"` fallback button.
2. **Upgrading to Automated Payment Gateway (e.g., PayMongo) Before/After March 2027:**
   * Keep `bookings` table and `/receipt/[code]` intact.
   * Add a `payments` ledger table + `POST /api/webhooks/paymongo` that transitions `pending_payment` → `confirmed` automatically (skipping screenshot upload and manual Tab 1 approval).
