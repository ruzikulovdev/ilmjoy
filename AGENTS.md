# AGENTS.md — ILMJOY Development Guidelines

## Repository Overview
- Framework: Next.js 16 (App Router, `src/`), React 19, TypeScript strict mode, Tailwind CSS v4.
- Brand single source of truth: `src/config/brand.ts`. Never hardcode brand colors, city, currency, or brand name outside config/dictionaries.
- Data & Domain Separation:
  - Pure domain logic lives in `src/lib/domain/` (occupancy freshness, atomic booking availability, HMAC QR tokens, RBAC permissions, unit economics, CSV import, Telegram HMAC, rate limiting).
  - Persistence lives in `src/lib/store/platform-store.ts` (isolated file-backed transactional Demo Store) and `supabase/migrations/` (production PostgreSQL + RLS + atomic RPCs).

## Coding & Data Integrity Rules
1. Never invent unverified prices, seat counts, occupancy, or partner agreements. Unknown seat counts MUST remain `null`.
2. Always separate `Actual` metrics from `Demo`, `Forecast`, and `Target` (850 catalog goal).
3. Enforce RBAC and tenant `organizationId` scoping on the server and in SQL RLS — never rely on frontend hiding.
4. Demo roles (`isDemoSession: true`) must never execute real production admin mutations.
5. Always run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` before considering a change complete.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
