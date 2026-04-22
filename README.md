# Build a Bouquet

AI-assisted custom bouquet builder with checkout, authentication, account dashboard, and Supabase persistence.

## Tech stack

- Next.js App Router + TypeScript + Tailwind
- Zustand stores:
  - `store/userStore.ts`
  - `store/bouquetStore.ts`
  - `store/cartStore.ts`
- Supabase Auth + Postgres

## Local setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment file:
   ```bash
   cp .env.example .env.local
   ```
3. Fill `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_ADMIN_EMAILS` (comma-separated admin emails)
4. Start:
   ```bash
   npm run dev
   ```

## Required Supabase schema

Run in Supabase SQL editor:

```sql
create table if not exists public.saved_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  design_data jsonb not null default '{}'::jsonb,
  name text not null default 'Untitled Design',
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_data jsonb not null default '{}'::jsonb,
  total_price numeric not null default 0,
  status text not null default 'confirmed',
  created_at timestamptz not null default now()
);

create table if not exists public.bouquets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  wrap jsonb,
  ribbon jsonb,
  total_price numeric not null default 0,
  created_at timestamptz not null default now()
);
```

## Routes

- Public: `/`, `/builder`, `/cart`
- Auth pages: `/auth/login`, `/auth/signup`
- Protected: `/checkout`, `/account`, `/account/designs`, `/account/orders`
- Admin: `/admin` (email must be listed in `NEXT_PUBLIC_ADMIN_EMAILS`)

## API routes

- `GET/POST/DELETE /api/designs`
- `GET/POST/DELETE /api/orders`

These APIs require `Authorization: Bearer <supabase-access-token>`.

## Production checklist

- Set all env vars in deployment provider.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.
- Configure Supabase RLS policies according to your authorization requirements.
