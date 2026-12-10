# 04 — Lean Private `/admin` Workspace & Operations

Keep `/admin` intentionally tiny: **no charts, no CRM, no chat inbox, no multi-role RBAC tree.** Its only job is turning `pending_verification` screenshots into verified `confirmed` bookings, settling the 60% balance on-site, and blocking maintenance slots.

---

## 1. Staff Authentication & Security

* **Mechanism:** **Supabase Auth** (email + password created manually in Supabase Dashboard for establishment staff; public sign-up disabled).
* **Authorization Guard (`src/lib/admin-auth.ts`):**
  * Verify Supabase session **on the server** (`supabase.auth.getUser()`) in every `/admin` Server Component and every `/api/admin/*` Route Handler.
  * Check `user.email` against an explicit `ADMIN_EMAILS` env allowlist (or `app_metadata.role === 'staff'`) so no accidental non-staff account can ever access `/admin`.
* **Routes:**
  * `/admin/login` — simple email/password sign-in form.
  * `/admin` — protected single workspace with 3 clean tabs.

---

## 2. The 3 Minimal Operational Tabs

### Tab 1: Payment Verification Queue (`status = 'pending_verification'`)
* Ordered oldest-first (`created_at ASC`) with an age indicator (e.g., *"Submitted 14m ago"*).
* Each card/row shows:
  * `booking_code`, Customer Name + Mobile, Service + Date/Time (`Asia/Manila`).
  * Expected **40% Deposit (`₱`)** + optional `payment_ref` typed by customer.
  * **Screenshot Preview:** Rendered via a short-lived (5-minute) **Supabase Storage Signed URL** generated server-side for the private `payment-proofs` bucket.
* **Actions:**
  * **Approve (`POST /api/admin/bookings/[id]/approve`):**
    * Atomic update: `WHERE id = $1 AND status = 'pending_verification'` → sets `status = 'confirmed'`, `verified_by`, `verified_at = now()`.
    * Triggers Resend **Email 2 (Confirmed Online Receipt)**.
  * **Reject (`POST /api/admin/bookings/[id]/reject`):**
    * Requires a short reason preset or text (`"Screenshot unreadable"`, `"Amount mismatch"`, `"Transfer not received in GCash"`).
    * Atomic update: `WHERE id = $1 AND status = 'pending_verification'` → sets `status = 'rejected'`, `rejection_reason`, `verified_by`, `verified_at`.
    * Immediately frees the court/instructor/class spots for other guests and sends Resend **Email 3**.

### Tab 2: Check-In & 60% Balance Settlement (`status IN ('confirmed', 'settled')`)
* Search bar by **`booking_code`**, customer name, or date (defaults to Today in `Asia/Manila`).
* Staff verify the customer's phone `/receipt/[code]` matches the live DB record (`confirmed`).
* **Actions:**
  * **Mark 60% Paid (`POST /api/admin/bookings/[id]/settle`):**
    * `WHERE id = $1 AND status = 'confirmed'` → sets `status = 'settled'`, `settled_at = now()`.
  * **Cancel / No-Show (`POST /api/admin/bookings/[id]/cancel`):**
    * Sets `status = 'cancelled'` (frees future slot if cancelled ahead of time via Messenger reschedule).

### Tab 3: Schedule & Class Management
* **Maintenance / Event Blocks:**
  * Form to block a specific `resource_id` (or "All Courts") for `[starts_at, ends_at]` with a `reason`.
  * Prevent creating a block if an active `confirmed` booking already exists there (or warn staff to handle it first).
* **Wellness Class Sessions:**
  * Create upcoming `class_sessions` (pick `wellness_class`, date/time, optional capacity override) or cancel a session.
  * *(Keep weekly recurring templates out of v1 unless needed—creating sessions for the next 2–4 weeks in a quick form or batch action avoids cron/recurrence-rule bugs.)*

---

## 3. Edge Cases & Auditability

* **Idempotent state transitions:** Every admin endpoint checks the expected current `status` in SQL (`WHERE status = ...`) so two staff members clicking Approve/Settle at the same time cannot double-send emails or corrupt state.
* **Zero client-calculated mutations:** All transitions record `verified_by` and UTC timestamps (`verified_at`, `settled_at`).
