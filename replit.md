# Car Services Platform — Detailing Booking + Inspection Reports

## Overview

A pnpm monorepo containing two separate web applications sharing a common Express API server and PostgreSQL database:
1. **ShineRight Detailing** — car detailing booking app with multi-step booking flow and admin panel
2. **ProInspect** — professional car inspection report tool for mechanics and dealerships

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild
- **Frontend**: React + Vite, TailwindCSS, shadcn/ui
- **Routing**: wouter

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
  - **IMPORTANT**: After codegen, always fix `lib/api-zod/src/index.ts` to contain only `export * from "./generated/api";` (orval regenerates it with a bad second export)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Environment Variables Required

- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET` — Express session secret
- `CLERK_SECRET_KEY` — Clerk secret key (server-side auth)
- `CLERK_PUBLISHABLE_KEY` — Clerk publishable key (server-side)
- `VITE_CLERK_PUBLISHABLE_KEY` — Clerk publishable key (client-side Vite env)
- `VITE_CLERK_PROXY_URL` — Clerk CDN proxy URL (auto-set in production; must be empty/undefined in dev)

## Artifacts

| Artifact | Path | Preview |
|---|---|---|
| `artifacts/api-server` | Express API server | `/api` |
| `artifacts/car-detailing` | ShineRight Detailing frontend | `/` |
| `artifacts/car-inspection` | ProInspect frontend | `/inspection` |

## API Routes

- `/api/healthz` — health check
- `/api/bookings` — CRUD for detailing bookings
- `/api/payments/create-intent`, `/api/payments/confirm` — payment flow
- `/api/packages` — list detailing packages
- `/api/inspections` — CRUD for inspection reports
- `/api/inspections/summary` — summary stats

## Database Schema

### bookings table
- id, name, email, phone
- car_brand, car_model, year, color, condition
- package, add_ons[]
- appointment_date, appointment_time
- total_price, payment_status
- card_name, card_number, card_expiry, card_cvv (masked in UI, shown in admin)
- created_at

### inspections table
- id, inspector_name, inspector_company, inspector_license
- vehicle_make, vehicle_model, vehicle_year, vehicle_vin, vehicle_mileage, vehicle_color, vehicle_plate
- owner_name, owner_phone, owner_email
- overall_condition (excellent/good/fair/poor/fail)
- checks (jsonb — 25 check items with status + notes)
- general_notes, recommendations
- inspection_date, created_at

## Car Detailing App (ShineRight)

- Multi-step booking: customer info → appointment → payment confirmation
- Custom card entry form (card data stored in DB)
- Admin panel at `/admin`: booking stats, searchable table, masked card numbers, eye-icon detail modal
- Packages: Basic Wash $30, Standard Detail $60, Premium Detail $100

## Car Inspection App (ProInspect)

- 25-point inspection checklist across 8 categories (Engine, Brakes, Suspension, Tyres, Lights, Exterior, Interior, Underbody)
- Each check item: pass/fail/needs_attention/na + optional notes
- Printable report view with color-coded status badges
- Dashboard with condition breakdown charts
- Reports list with search/filter

## Known Gotcha

After every `pnpm --filter @workspace/api-spec run codegen`, the file `lib/api-zod/src/index.ts` gets regenerated with a bad second line. Always fix it to:
```ts
export * from "./generated/api";
```
