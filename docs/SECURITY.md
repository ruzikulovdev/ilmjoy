# Security & Privacy Architecture — ILMJOY MVP

## 1. Authentication & Authorization
- Server-side session & role evaluation via `src/lib/auth/session.ts` and `src/lib/domain/permissions.ts`.
- PostgreSQL Row Level Security (`supabase/migrations/0003_rls_and_atomic_functions.sql`) enforces tenant isolation and blocks `investor` role from reading PII tables.
- Demo roles (`isDemoSession: true`) are strictly isolated from production admin mutations.

## 2. QR Study Pass Security
- Tokens use `ILMJOY1.<base64url_payload>.<hmac_sha256_sig>` verified with `crypto.timingSafeEqual`.
- Payload contains only `passId`, `bookingId`, `placeId`, `orgId`, `nonce`, `iat`, `exp`, `demo`. **Zero phone numbers or personal PII inside QR payloads.**
- Server tracks `nonce` and pass lifecycle (`active` -> `checked_in` -> `used`) plus unique active check-in lock to block screenshot replay.

## 3. Consent & Minor Protection
- `waitlist` and `leads` require explicit `consentGranted === true`.
- Minor applicants (`isMinor === true`) cannot submit partner leads without `guardianConsentGranted === true`.

## 4. Telegram Security
- `POST /api/telegram/auth` verifies `initData` using official `WebAppData` HMAC-SHA256 derivation and checks `auth_date` expiry. `initDataUnsafe` is never trusted.
- `POST /api/telegram/webhook` checks `x-telegram-bot-api-secret-token`, applies sliding-window rate limits, and restricts `/occupancy` to verified partner staff IDs.

## 5. HTTP & Secret Hygiene
- Security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) configured in `next.config.ts`.
- `SUPABASE_SERVICE_ROLE_KEY` and `QR_SIGNING_SECRET` are strictly server-only and excluded via `.gitignore`.
