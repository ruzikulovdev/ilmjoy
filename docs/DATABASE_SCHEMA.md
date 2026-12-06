# Database Schema — ILMJOY MVP

To‘liq SQL migratsiyalar [`supabase/migrations/`](../supabase/migrations/) papkasida joylashgan:
- `0001_core_schema.sql`
- `0002_indexes_and_constraints.sql`
- `0003_rls_and_atomic_functions.sql`
- `0004_seed_taxonomy_and_demo.sql`

## 33 Core Tables
`users`, `profiles`, `organizations`, `organization_members`, `places`, `place_categories`, `place_services`, `place_amenities`, `place_photos`, `opening_hours`, `access_rules`, `occupancy_updates`, `bookable_spaces`, `booking_slots`, `bookings`, `passes`, `check_ins`, `check_outs`, `favorites`, `reviews`, `partner_offers`, `partner_quotas`, `courses`, `trial_lessons`, `leads`, `consent_records`, `waitlist`, `partner_applications`, `data_sources`, `audit_logs`, `notifications`, `business_model_scenarios`, `analytics_events` (+ `import_batches`, `system_settings`).

## Data Integrity & Concurrency Rules
- `available_seats` is strictly nullable (`CHECK (available_seats IS NULL OR available_seats >= 0)`). Unknown seat counts are NEVER coerced to `0`.
- `create_atomic_booking(...)` locks `bookable_spaces` with `SELECT ... FOR UPDATE` inside a transaction to prevent concurrent booking of the last slot.
- `check_ins` enforces uniqueness per pass (`UNIQUE (pass_id)`) to block duplicate active check-ins and QR screenshot replay.
- `waitlist(contact_normalized)` has a `UNIQUE` index preventing duplicate registrations.
- Row Level Security isolates partner organizations and blocks `investor` role from accessing PII tables.
