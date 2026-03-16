-- ── Foresight — Supabase Schema ──────────────────────────────────────────────
-- Run this in the Supabase SQL editor to set up all tables.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── creators ─────────────────────────────────────────────────────────────────
create table if not exists creators (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  avatar          text not null,
  niche           text not null,
  bio             text,
  signals         jsonb not null default '[]',
  score_total     integer not null default 0,
  score_growth    integer not null default 0,
  score_niche     integer not null default 0,
  score_viral     integer not null default 0,
  score_timing    integer not null default 0,
  score_trend     text not null default 'stable' check (score_trend in ('rising','stable','falling')),
  score_delta7d   integer not null default 0,
  token_address   text,
  launched_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists creators_score_total_idx on creators (score_total desc);
create index if not exists creators_niche_idx       on creators (niche);

-- ── score_history ─────────────────────────────────────────────────────────────
create table if not exists score_history (
  id          uuid primary key default uuid_generate_v4(),
  creator_id  uuid not null references creators(id) on delete cascade,
  score       integer not null,
  recorded_at timestamptz not null default now()
);

create index if not exists score_history_creator_idx on score_history (creator_id, recorded_at desc);

-- ── watchlist ─────────────────────────────────────────────────────────────────
create table if not exists watchlist (
  id               uuid primary key default uuid_generate_v4(),
  user_id          text not null,
  creator_id       uuid not null references creators(id) on delete cascade,
  alert_enabled    boolean not null default true,
  alert_threshold  integer not null default 5,
  added_at         timestamptz not null default now(),
  unique (user_id, creator_id)
);

create index if not exists watchlist_user_idx on watchlist (user_id);

-- ── alerts ────────────────────────────────────────────────────────────────────
create table if not exists alerts (
  id           uuid primary key default uuid_generate_v4(),
  user_id      text not null,
  creator_id   uuid not null references creators(id) on delete cascade,
  type         text not null check (type in ('score_spike','viral_signal','token_opportunity')),
  message      text not null,
  score_delta  integer not null default 0,
  read         boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists alerts_user_unread_idx on alerts (user_id, read, created_at desc);

-- ── Row Level Security ────────────────────────────────────────────────────────
alter table watchlist enable row level security;
alter table alerts    enable row level security;

-- Watchlist: users can only see and modify their own rows
create policy "watchlist_self" on watchlist
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);

-- Alerts: users can only see their own alerts
create policy "alerts_self" on alerts
  using (user_id = auth.uid()::text);

-- Creators: public read
alter table creators     enable row level security;
alter table score_history enable row level security;

create policy "creators_public_read"      on creators      for select using (true);
create policy "score_history_public_read" on score_history for select using (true);
