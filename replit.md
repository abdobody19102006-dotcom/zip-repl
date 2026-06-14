# The Mariam Universe

A premium cinematic web experience celebrating Mariam's life, memories, and universe — built with love, cosmic design, and production-grade architecture.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm --filter @workspace/mariam-universe run dev` — run the frontend (port 21093, proxied at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, TanStack Query, Wouter
- API: Express 5 + express-session + connect-pg-simple
- DB: PostgreSQL + Drizzle ORM
- Auth: bcryptjs password hashing, cookie-based sessions stored in PostgreSQL
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — all Drizzle table schemas (memories, timeline, gallery, videos, voiceNotes, aiKnowledge, guestbook, achievements, countdown, easterEggs)
- `artifacts/api-server/src/routes/` — Express routes per domain
- `artifacts/api-server/src/middlewares/requireAdmin.ts` — auth middleware for protected routes
- `artifacts/mariam-universe/src/pages/` — React pages (intro, universe, login, dashboard, guestbook, access-denied)
- `artifacts/mariam-universe/src/index.css` — global cosmic theme (Cormorant Garamond + Inter)

## Architecture decisions

- Session-based auth (not JWT) stored in PostgreSQL via connect-pg-simple for persistence across restarts
- Admin password hashed with bcrypt (12 rounds) — hash stored as ADMIN_PASSWORD_HASH env var, not the plaintext
- Email + password auth required; Google OAuth button wired for future integration (set GOOGLE_CLIENT_ID to enable)
- All write endpoints (POST/PATCH/DELETE) protected by `requireAdmin` middleware; GET endpoints are public
- Visitors can read all content, leave guestbook entries, but cannot modify anything

## Product

- `/` — Cinematic intro loading sequence → universe reveal with confetti, fireworks, balloons, particles
- `/universe` — Main hub with live stats, countdown timer, recent guestbook entries, section navigation
- `/login` — Premium glassmorphism admin login with email/password, Google button, remember me, show/hide password
- `/dashboard` — Protected admin dashboard with stats and 12 content section placeholder cards
- `/guestbook` — Public guestbook where visitors can leave messages
- `/access-denied` — Elegant page shown when non-admin attempts admin access

## Admin Credentials

- Email: `abdobody19102006@gmail.com`
- Password: `Admin2006`
- Credentials stored as env vars: `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`

## User preferences

- Do NOT use Firebase — use PostgreSQL + cloud storage
- Premium cosmic/celestial design: deep indigo, warm gold, rose gold, soft lavender
- Fonts: Cormorant Garamond (headings), Inter (body)
- No emojis in the UI
- Build phase by phase — Phase 1 = foundation + intro experience

## Gotchas

- Sessions are stored in PostgreSQL (`sessions` table, auto-created by connect-pg-simple)
- Run `pnpm --filter @workspace/db run push` after any schema changes
- The `requireAdmin` middleware must be applied to all write operations
- Env vars `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` must be set for auth to work in production
- `canvas-confetti` must be installed in `artifacts/mariam-universe` (not workspace root)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
