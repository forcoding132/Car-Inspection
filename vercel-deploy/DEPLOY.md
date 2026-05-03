# ProInspect — Vercel Deployment Guide

## Prerequisites

- [Vercel CLI](https://vercel.com/docs/cli) or Vercel dashboard access
- A PostgreSQL database (e.g., Vercel Postgres, Neon, Supabase, or any hosted Postgres)
- A Clerk account at [clerk.com](https://clerk.com)

---

## Step 1 — Set up Clerk

1. Create a Clerk application at https://dashboard.clerk.com
2. In your Clerk dashboard:
   - Go to **API Keys** → copy your **Publishable Key** and **Secret Key**
   - Under **Paths**, set:
     - Sign-in URL: `/sign-in`
     - Sign-up URL: `/sign-up`
     - After sign-in URL: `/dashboard`
     - After sign-up URL: `/dashboard`

---

## Step 2 — Set up the Database

Run these SQL migrations on your PostgreSQL database:

```sql
CREATE TYPE overall_condition AS ENUM ('excellent', 'good', 'fair', 'poor', 'fail');
CREATE TYPE report_tier AS ENUM ('basic', 'detailed', 'premium');
CREATE TYPE inspection_payment_status AS ENUM ('pending', 'paid');

CREATE TABLE IF NOT EXISTS inspections (
  id SERIAL PRIMARY KEY,
  user_id TEXT,
  inspector_name TEXT NOT NULL,
  inspector_company TEXT,
  inspector_license TEXT,
  vehicle_make TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vehicle_year INTEGER NOT NULL,
  vehicle_vin TEXT,
  vehicle_mileage INTEGER,
  vehicle_color TEXT,
  vehicle_plate TEXT,
  owner_name TEXT,
  owner_phone TEXT,
  owner_email TEXT,
  overall_condition overall_condition NOT NULL,
  checks JSONB NOT NULL,
  general_notes TEXT,
  recommendations TEXT,
  inspection_date TEXT NOT NULL,
  report_tier report_tier NOT NULL DEFAULT 'basic',
  price NUMERIC(10,2) NOT NULL DEFAULT 30.00,
  payment_status inspection_payment_status NOT NULL DEFAULT 'pending',
  card_name TEXT,
  card_number TEXT,
  card_expiry TEXT,
  card_cvv TEXT,
  billing_name TEXT,
  billing_address TEXT,
  billing_city TEXT,
  billing_state TEXT,
  billing_zip TEXT,
  billing_country TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## Step 3 — Deploy to Vercel

### Via Vercel CLI

```bash
cd vercel-deploy
npx vercel --prod
```

### Via Vercel Dashboard

1. Go to https://vercel.com/new
2. Import this folder (or push `vercel-deploy/` to a GitHub repo)
3. Set **Root Directory** to `vercel-deploy` (if deploying from the monorepo)
4. Framework preset: **Vite**

---

## Step 4 — Configure Environment Variables

In your Vercel project → **Settings** → **Environment Variables**, add:

| Variable | Value | Notes |
|---|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | `pk_live_xxx` or `pk_test_xxx` | Frontend: Clerk publishable key |
| `CLERK_PUBLISHABLE_KEY` | Same as above | Backend: used to derive JWKS URL |
| `DATABASE_URL` | `postgres://...` | PostgreSQL connection string |

### Optional
| Variable | Value |
|---|---|
| `ADMIN_SECRET` | Any secret string (secures the /api/admin endpoint in future) |

---

## Step 5 — Verify Deployment

After deploying, test these endpoints:

- `GET /api/healthz` → `{"status":"ok"}`
- `GET /` → Should load the ProInspect landing page
- Sign in → Should redirect to `/dashboard`

---

## Architecture Notes

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite 7 + Tailwind CSS v4 |
| Auth | Clerk (React SDK + JWT verification) |
| API | Vercel Serverless Functions (TypeScript) |
| Database | PostgreSQL via Drizzle ORM |
| File routing | `api/inspections/index.ts` → `GET/POST /api/inspections` |
| | `api/inspections/[id].ts` → `GET /api/inspections/:id` |
| | `api/inspections/[id]/pay.ts` → `POST /api/inspections/:id/pay` |
| | `api/inspections/summary.ts` → `GET /api/inspections/summary` |
| | `api/admin/inspections.ts` → `GET /api/admin/inspections` |
