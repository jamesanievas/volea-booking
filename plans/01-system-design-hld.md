# 01 — System Design (HLD), Caching & Failure Modes

## 1. Workload Profile (~5,000 Users, Single Venue)

* **Traffic Ratio:** **~90–95% Reads / ~5–10% Writes**
  * **High-read surfaces:** Home (`/`), Cafe showcase (`/cafe`), Contact (`/contact`), and browsing court/wellness availability (`/pickleball`, `/wellness`).
  * **Contention-sensitive writes:** Booking prime-time courts (weekday evenings / weekend mornings) and limited-capacity wellness classes. Average QPS is low (< 5–10 req/s), but **bursty contention** happens when multiple users try to book the same 6:00 PM court simultaneously.

## 2. Minimal Component Architecture

```mermaid
flowchart LR
    U["Customer / Staff Browser"] -->|"HTTPS"| Edge["Vercel Edge CDN & Next.js App Router"]
    Edge -->|"ISR / Cached Static"| Public["Showcase Pages: /, /cafe, /contact"]
    Edge -->|"Dynamic SSR & Route Handlers"| App["Booking, Receipt & /admin Services"]
    App -->|"ACID SQL + GIST Locks"| DB[("Supabase PostgreSQL")]
    App -->|"Signed Upload / Read"| Store[("Supabase Storage: payment-proofs")]
    App -->|"Staff Session Check"| Auth["Supabase Auth (Admin Only)"]
    App -->|"Non-blocking Emails"| Mail["Resend Transactional Email"]
```

### Where We Invest vs. Where We Intentionally Relax

| Concern | Decision | Why |
| :--- | :--- | :--- |
| **Durability & Concurrency** | **Invest heavily** in PostgreSQL (`EXCLUDE USING gist`, `FOR UPDATE`, integer centavos, WAL backups) | Confirmed bookings and 40% deposit records can never be lost or double-booked. |
| **Showcase Caching** | **Invest via platform** (Next.js Static/ISR + CDN) | Home, Cafe, and Contact serve at edge speed (`< 1.5s` LCP) with near-zero origin load. |
| **Availability Caching** | **Relax / Skip Redis** — query indexed Postgres directly | At ~5,000 users, indexed queries take ~10–40ms. Skipping Redis avoids stale "ghost availability" and extra infra cost. |
| **Async Infrastructure** | **Relax / Skip Kafka & Workers** | Email sending via Resend is fast and low-volume; handle cleanly without blocking DB commit. |
| **Payment Gateway** | **Relax for v1** (Static QR + Screenshot + `/admin` Approve) | Eliminates gateway fees, webhooks, and DTI/BIR paperwork for portfolio & early launch. |
| **Real-time Chat** | **Relax / Skip WebSockets** (Messenger `m.me/...` link) | Staff already live in Messenger; zero dead-inbox risk and zero socket infra. |

---

## 3. Latency Budgets

* **Showcase pages (`/`, `/cafe`, `/contact`):** `< 1.0–1.5s` LCP via CDN/ISR edge cache.
* **Availability lookup (`GET /api/availability`):** `< 200ms` p95 (single indexed Postgres query in `ap-southeast-1` Singapore region, closest to PH).
* **Booking submission (`POST /api/bookings`):** `< 1.5–2.5s` total (screenshot upload + Postgres transaction).
* **Transactional email (Resend):** Asynchronous/non-blocking (`< 10s` delivery). If Resend temporarily fails, **never roll back a committed booking**—log the failure and let `/receipt/[code]` remain immediately viewable on screen.

---

## 4. Failure Modes & Mitigations

1. **Two users submit the exact same court/hour at the same millisecond:**
   * *Mitigation:* Postgres `EXCLUDE USING gist` rejects the second insert with SQLSTATE `23P01` → API returns `409 Conflict` ("Slot was just taken") and cleans up the second user's uploaded screenshot from Storage.
2. **User uploads a screenshot, then closes the tab or DB write fails:**
   * *Mitigation:* Wrap DB insert carefully; if DB fails, delete the storage object in a `catch` block. Keep storage objects private and served only via short-lived signed URLs to `/admin`.
3. **Fake/blank screenshot locks a prime-time court indefinitely:**
   * *Mitigation:* Staff review the `/admin` queue and click **Reject** (immediately frees the slot). Optionally add an `expires_at` visual warning in `/admin` for `pending_verification` items older than 2 hours.
4. **Customer typos their email address:**
   * *Mitigation:* Immediately redirect/render the live `/receipt/[code]?t=...` screen right after submission so they can bookmark or screenshot their Booking Code even if the email bounces.
5. **Supabase free-tier 7-day inactivity pause:**
   * *Mitigation:* Acceptable during portfolio review (just wake/keep-alive before demos), **must upgrade to Pro (with Point-in-Time Recovery)** before March 2027 commercial opening.
6. **Public spam flooding `POST /api/bookings` or upload endpoint:**
   * *Mitigation:* Enforce strict file validation (`image/jpeg`, `image/png`, `image/webp`, max `5MB`), Zod input bounds, and lightweight per-IP rate limiting on booking/upload routes.
