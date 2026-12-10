# 02 — PostgreSQL Schema, Constraints & Concurrency Locks

**ORM:** Drizzle ORM (`postgres.js` or `node-postgres` pooler in transaction mode)  
**Region:** `ap-southeast-1` (Singapore)  
**Time Rule:** All DB columns use `timestamptz` (UTC). Validation/business hours operate strictly in `Asia/Manila` (`UTC+8`), aligned to whole-hour boundaries (`:00`) with `duration_hours >= 1`.  
**Money Rule:** Store all currency in integer **centavos** (`100 centavos = ₱1.00`) to avoid floating-point rounding bugs.

---

## 1. Required Extension

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
```
Needed so PostgreSQL can combine equality (`resource_id =`) and range overlap (`tstzrange &&`) in one atomic exclusion constraint.

---

## 2. Tables

### `resources` (Pickleball Courts & 1-on-1 Wellness Instructors)
Unifies exclusive hourly spaces so courts and instructors share one locking mechanism.
* `id` (`uuid`, PK)
* `slug` (`text`, unique, not null) — e.g. `court-1`, `coach-ana`
* `name` (`text`, not null)
* `kind` (`text`, not null) — `'court' | 'instructor'`
* `description` (`text`, not null, default `''`)
* `hourly_rate_centavos` (`integer`, not null, `CHECK (hourly_rate_centavos > 0)`)
* `is_active` (`boolean`, not null, default `true`)

### `wellness_classes` (Group Class Templates)
* `id` (`uuid`, PK)
* `slug` (`text`, unique, not null)
* `title` (`text`, not null) — e.g. `"Mat Pilates"`
* `instructor_name` (`text`, not null)
* `description` (`text`, not null, default `''`)
* `default_capacity` (`integer`, not null, `CHECK (default_capacity >= 1)`)
* `hourly_rate_centavos` (`integer`, not null, `CHECK (hourly_rate_centavos > 0)`)
* `is_active` (`boolean`, not null, default `true`)

### `class_sessions` (Concrete Scheduled Instances)
* `id` (`uuid`, PK)
* `class_id` (`uuid`, FK -> `wellness_classes.id`, not null)
* `starts_at` (`timestamptz`, not null)
* `ends_at` (`timestamptz`, not null, `CHECK (ends_at > starts_at)`)
* `capacity` (`integer`, not null, `CHECK (capacity >= 1)`)
* `status` (`text`, not null, default `'scheduled'`) — `'scheduled' | 'cancelled'`
* Index: `(starts_at, status)`

### `schedule_blocks` (Maintenance / Private Event Blocks)
Blocks a specific court/instructor (or all courts if `resource_id IS NULL`) during maintenance or club tournaments.
* `id` (`uuid`, PK)
* `resource_id` (`uuid`, FK -> `resources.id`, nullable)
* `starts_at` (`timestamptz`, not null)
* `ends_at` (`timestamptz`, not null, `CHECK (ends_at > starts_at)`)
* `reason` (`text`, not null)
* Index: `(resource_id, starts_at, ends_at)`

### `bookings` (Single Ledger for Courts, Instructors & Group Classes)
* `id` (`uuid`, PK)
* `booking_code` (`text`, unique, not null) — human-friendly short code, e.g. `PB-7K2M9A`
* `receipt_token` (`text`, unique, not null) — random 32-byte hex/base64url token for `/receipt/[code]?t=...`
* `target_type` (`text`, not null) — `'court' | 'instructor' | 'class_session'`
* `resource_id` (`uuid`, FK -> `resources.id`, nullable) — set when `target_type IN ('court', 'instructor')`
* `class_session_id` (`uuid`, FK -> `class_sessions.id`, nullable) — set when `target_type = 'class_session'`
* `starts_at` (`timestamptz`, not null)
* `ends_at` (`timestamptz`, not null)
* `duration_hours` (`integer`, not null, `CHECK (duration_hours >= 1)`)
* `spots` (`integer`, not null, default `1`, `CHECK (spots >= 1)`) — `1` for exclusive courts/instructors; `>= 1` for group class spots
* **Customer Snapshot (Guest Checkout):**
  * `customer_name` (`text`, not null)
  * `customer_email` (`text`, not null)
  * `customer_mobile` (`text`, not null)
* **Immutable Money Snapshot:**
  * `hourly_rate_centavos` (`integer`, not null)
  * `total_centavos` (`integer`, not null)
  * `deposit_centavos` (`integer`, not null) — server-calculated 40% (`Math.round(total * 0.4)`)
  * `balance_due_centavos` (`integer`, not null) — `total_centavos - deposit_centavos` (60%)
  * `CHECK (deposit_centavos + balance_due_centavos = total_centavos)`
* **Payment Proof & Lifecycle:**
  * `payment_ref` (`text`, nullable) — optional GCash/Maya reference entered by customer
  * `screenshot_path` (`text`, not null) — Supabase Storage object key in `payment-proofs`
  * `status` (`text`, not null, default `'pending_verification'`)
    * Allowed: `'pending_verification' | 'confirmed' | 'settled' | 'rejected' | 'cancelled'`
  * `rejection_reason` (`text`, nullable)
  * `verified_by` (`uuid`, nullable) — Supabase Auth admin user ID
  * `verified_at` (`timestamptz`, nullable)
  * `settled_at` (`timestamptz`, nullable) — when remaining 60% is paid in person
  * `created_at` (`timestamptz`, not null, default `now()`)

**Target Integrity Check:**
```sql
CHECK (
  (target_type IN ('court', 'instructor') AND resource_id IS NOT NULL AND class_session_id IS NULL AND spots = 1)
  OR
  (target_type = 'class_session' AND class_session_id IS NOT NULL AND resource_id IS NULL)
)
```

---

## 3. Double-Booking Prevention (Exact Rules)

### A. Exclusive Courts & 1-on-1 Instructors (DB Exclusion Constraint)
```sql
ALTER TABLE bookings
ADD CONSTRAINT bookings_no_resource_overlap
EXCLUDE USING gist (
  resource_id WITH =,
  tstzrange(starts_at, ends_at, '[)') WITH &&
)
WHERE (
  resource_id IS NOT NULL
  AND status IN ('pending_verification', 'confirmed', 'settled')
);
```
* Half-open range `'[)'` allows back-to-back bookings (e.g., `17:00–18:00` and `18:00–19:00` do **not** overlap).
* Rejected or cancelled bookings automatically drop out of the partial index, immediately freeing the slot.

### B. Group Wellness Classes (Transactional Row Lock)
Inside `db.transaction`:
1. `SELECT capacity, starts_at, ends_at, status FROM class_sessions WHERE id = $1 FOR UPDATE;`
2. Verify `status = 'scheduled'` and `starts_at > now()`.
3. `SELECT COALESCE(SUM(spots), 0) FROM bookings WHERE class_session_id = $1 AND status IN ('pending_verification', 'confirmed', 'settled');`
4. If `booked + requestedSpots > capacity` → abort and return `409 Conflict`.
5. Otherwise `INSERT INTO bookings ...`.

### C. Maintenance / Schedule Blocks Check
Before inserting any court/instructor booking inside the transaction, check `schedule_blocks` for overlapping `(resource_id = $target OR resource_id IS NULL)` with `tstzrange(starts_at, ends_at, '[)') && tstzrange($start, $end, '[)')`. If any exist, return `409 Conflict`.
