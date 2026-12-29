-- ============================================================================
-- SteadyPace — One-Click Supabase Database & Security Setup
-- Paste this entire file into Supabase → SQL Editor → click "Run".
-- Safe to run once on a fresh project (uses IF NOT EXISTS).
-- ============================================================================

-- 1. User settings, tracked conditions, Green/Amber/Red baselines & estimator
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active_condition_id text not null default 'neck-pain',
  conditions jsonb not null default '[]'::jsonb,
  baselines jsonb not null default '{}'::jsonb,
  estimator jsonb not null default '{"goodMax":120,"badFloor":20,"pct":70}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Personal menu of Safe, Pleasure & Happy Hormone Hack (DOSE) activities
create table if not exists public.activities (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null check (category in ('safe', 'pleasure', 'hormone')),
  title text not null,
  duration_min integer not null default 10 check (duration_min > 0),
  energy_cost integer not null default 1 check (energy_cost between 1 and 4),
  zones text[] not null default '{green,amber,red}',
  hormones text[] not null default '{}',
  neck_load text not null default 'gentle',
  notes text not null default '',
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3. Daily check-ins, triggers, warning signs, logged activities & reflection notes
create table if not exists public.daily_entries (
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  condition_id text not null default 'neck-pain',
  zone text not null check (zone in ('green', 'amber', 'red')),
  pain integer not null default 4 check (pain between 0 and 10),
  energy integer not null default 6 check (energy between 0 and 10),
  sleep integer not null default 7 check (sleep between 0 and 10),
  tension integer not null default 4 check (tension between 0 and 10),
  triggers text[] not null default '{}',
  warning_signs text[] not null default '{}',
  logged_activities jsonb not null default '[]'::jsonb,
  reflection_note text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_date)
);

-- Helpful index for fast trend queries
create index if not exists idx_daily_entries_user_date
  on public.daily_entries (user_id, entry_date desc);

-- ============================================================================
-- Row-Level Security (RLS) — guarantees each user ONLY sees their own data
-- ============================================================================
alter table public.user_settings enable row level security;
alter table public.activities enable row level security;
alter table public.daily_entries enable row level security;

drop policy if exists "Users own their settings" on public.user_settings;
create policy "Users own their settings"
  on public.user_settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users own their activities" on public.activities;
create policy "Users own their activities"
  on public.activities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users own their entries" on public.daily_entries;
create policy "Users own their entries"
  on public.daily_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-update timestamps on save
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_settings_updated on public.user_settings;
create trigger trg_user_settings_updated
  before update on public.user_settings
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_daily_entries_updated on public.daily_entries;
create trigger trg_daily_entries_updated
  before update on public.daily_entries
  for each row execute function public.touch_updated_at();
