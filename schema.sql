-- ============================================================
-- Apache — applications table (run in Supabase SQL Editor)
-- Applicants' personal data is protected:
--   * Row Level Security is ON
--   * The public (anon / authenticated) role can ONLY insert
--   * Nobody outside the project dashboard can read applications
--   * Read them from the Supabase dashboard (Table Editor) only —
--     the service_role key bypasses RLS and must stay server-side.
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.applications (
  id                    uuid primary key default gen_random_uuid(),
  reference_number      text not null unique,
  -- Only the phone number is required; every other field is optional
  -- (the checks below still validate format whenever a value is provided;
  --  in Postgres a NULL passes a CHECK, so omitted fields insert cleanly).
  full_name             text check (char_length(btrim(full_name)) between 3 and 100),
  phone                 text not null check (phone ~ '^01[0125][0-9]{8}$'),
  zone                  text,
  shift_duration        text check (shift_duration in ('5 ساعات', '9 ساعات', '12 ساعة')),
  transportation_type   text check (transportation_type in ('موتوسيكل', 'عجلة', 'أخرى')),
  delivery_experience   text check (delivery_experience in ('نعم', 'لا')),
  expected_start_date   date,
  notes                 text check (notes is null or char_length(notes) <= 1000),
  application_status    text not null default 'جديد',
  created_at            timestamptz not null default now()
);

-- One application per phone number per zone (blocks duplicate submissions).
create unique index if not exists applications_phone_zone_unique
  on public.applications (phone, zone);

alter table public.applications enable row level security;

-- Public visitors may INSERT new applications (validated by the checks above)…
drop policy if exists "anon can insert applications" on public.applications;
create policy "anon can insert applications"
  on public.applications
  for insert
  to anon, authenticated
  with check (application_status = 'جديد');

-- …but there is intentionally NO select/update/delete policy for
-- anon/authenticated, so no visitor can ever read another applicant's data.
