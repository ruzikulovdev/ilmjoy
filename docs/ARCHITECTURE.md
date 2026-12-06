# System Architecture — ILMJOY MVP

## High-Level Layers
1. **Presentation Layer (`src/app/**`, `src/components/**`)**:
   - Mobile-first Next.js App Router pages (Server Components for initial state + Client Components for interactive map, booking, QR pass, partner controls, unit-economics calculator).
   - Single codebase serving both standard web browsers and Telegram Mini App WebView.
2. **API & RBAC Boundary (`src/app/api/**`)**:
   - All mutations validate inputs with Zod v4, verify `SessionActor` roles via `src/lib/domain/permissions.ts`, and apply sliding-window rate limits where needed.
3. **Pure Domain Engines (`src/lib/domain/*`)**:
   - `occupancy.ts`: Freshness thresholds (`<=15m` fresh, `15–60m` aging, `>60m` stale), open/closed `Asia/Tashkent` evaluation, `OccupancySensorAdapter` future contract.
   - `booking-engine.ts`: Time-slot overlap & capacity checks, 30-day quota eligibility validation.
   - `qr-token.ts`: HMAC-SHA256 signed QR Pass tokens without PII + nonce replay defense.
   - `unit-economics.ts`: GMV vs Net Revenue separation, period-accurate CAC, churn-aware LTV (`N/A` guard), single-mode lead billing.
   - `csv-import.ts`: RFC-4180 CSV & JSON parser, Zod validation, Haversine (<120m) & name/address duplicate detection.
   - `telegram.ts`: Official `WebAppData` HMAC-SHA256 `initData` verification.
4. **Persistence Layer (`src/lib/store/platform-store.ts` + `supabase/migrations/*`)**:
   - Zero-config Demo Mode uses a mutex-serialized transactional store (`.ilmjoy-demo/state.json`) isolating `demo` records from `actual` Waitlist/Partner applications.
   - Production Supabase mode uses PostgreSQL with 33+ tables, RLS policies, and `create_atomic_booking` RPC.
