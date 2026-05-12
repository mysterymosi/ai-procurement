-- AI Procurement MVP — schema + RLS (run in Supabase SQL editor or via CLI)

create extension if not exists "pgcrypto";

create type public.opportunity_type as enum ('procurement', 'grant');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  company_name text,
  sector text,
  bio text,
  company_facts jsonb not null default '{}'::jsonb,
  welcome_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  source text not null default 'manual',
  source_url text,
  country text,
  region text,
  type public.opportunity_type not null default 'procurement',
  published_at timestamptz,
  deadline_at timestamptz,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index opportunities_country_idx on public.opportunities (country);
create index opportunities_type_idx on public.opportunities (type);
create index opportunities_deadline_idx on public.opportunities (deadline_at);

create table public.saved_opportunities (
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create index saved_opportunities_user_idx on public.saved_opportunities (user_id);

create table public.bid_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  inputs_json jsonb not null default '{}'::jsonb,
  output_text text not null default '',
  model text not null default 'gpt-4o-mini',
  prompt_version text not null default 'v1',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index bid_drafts_user_idx on public.bid_drafts (user_id);
create index bid_drafts_opportunity_idx on public.bid_drafts (opportunity_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger opportunities_updated_at
  before update on public.opportunities
  for each row execute function public.set_updated_at();

create trigger bid_drafts_updated_at
  before update on public.bid_drafts
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.bid_drafts enable row level security;

create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id);

create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy opportunities_public_read on public.opportunities
  for select using (true);

create policy saved_select_own on public.saved_opportunities
  for select using (auth.uid() = user_id);

create policy saved_insert_own on public.saved_opportunities
  for insert with check (auth.uid() = user_id);

create policy saved_delete_own on public.saved_opportunities
  for delete using (auth.uid() = user_id);

create policy drafts_select_own on public.bid_drafts
  for select using (auth.uid() = user_id);

create policy drafts_insert_own on public.bid_drafts
  for insert with check (auth.uid() = user_id);

create policy drafts_update_own on public.bid_drafts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy drafts_delete_own on public.bid_drafts
  for delete using (auth.uid() = user_id);
