-- ScamShield AI initial schema
-- Run in Supabase SQL editor or via `supabase db push`.

create extension if not exists pgcrypto;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 120),
  created_at timestamptz not null default now()
);

-- Scan history: store minimal previews and results, never raw secrets.
create table if not exists public.scan_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scan_type text not null check (scan_type in ('message','url','email','screenshot')),
  input_preview text not null check (char_length(input_preview) <= 200),
  risk_score integer not null check (risk_score between 0 and 100),
  risk_category text not null check (risk_category in ('Safe','Suspicious','Dangerous')),
  summary text not null check (char_length(summary) <= 600),
  result jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists scan_history_user_created_idx
  on public.scan_history (user_id, created_at desc);

-- Community reports
create table if not exists public.scam_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  category text not null check (category in (
    'phishing','upi_fraud','fake_job','scholarship_scam',
    'impersonation','investment_scam','fake_support','other'
  )),
  description text not null check (char_length(description) between 20 and 1500),
  domain text check (domain is null or char_length(domain) <= 253),
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists scam_reports_status_created_idx
  on public.scam_reports (status, created_at desc);

create index if not exists scam_reports_domain_idx
  on public.scam_reports (domain);

-- Votes on reports (one vote per user per report)
create table if not exists public.report_votes (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.scam_reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (report_id, user_id)
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', null));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.scan_history enable row level security;
alter table public.scam_reports enable row level security;
alter table public.report_votes enable row level security;

-- Profiles: self read/update only
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Scan history: strictly user-specific
drop policy if exists "scan_history_select_own" on public.scan_history;
create policy "scan_history_select_own" on public.scan_history
  for select using (auth.uid() = user_id);

drop policy if exists "scan_history_insert_own" on public.scan_history;
create policy "scan_history_insert_own" on public.scan_history
  for insert with check (auth.uid() = user_id);

drop policy if exists "scan_history_delete_own" on public.scan_history;
create policy "scan_history_delete_own" on public.scan_history
  for delete using (auth.uid() = user_id);

-- Community reports: verified reports readable by all; users can insert their own and read their own
drop policy if exists "reports_read_verified_or_own" on public.scam_reports;
create policy "reports_read_verified_or_own" on public.scam_reports
  for select using (status = 'verified' or auth.uid() = user_id);

drop policy if exists "reports_insert_own" on public.scam_reports;
create policy "reports_insert_own" on public.scam_reports
  for insert with check (auth.uid() = user_id);

drop policy if exists "reports_delete_own_pending" on public.scam_reports;
create policy "reports_delete_own_pending" on public.scam_reports
  for delete using (auth.uid() = user_id and status = 'pending');

-- Report votes: authenticated read/vote own
drop policy if exists "votes_read_all" on public.report_votes;
create policy "votes_read_all" on public.report_votes
  for select using (auth.role() = 'authenticated');

drop policy if exists "votes_insert_own" on public.report_votes;
create policy "votes_insert_own" on public.report_votes
  for insert with check (auth.uid() = user_id);

drop policy if exists "votes_delete_own" on public.report_votes;
create policy "votes_delete_own" on public.report_votes
  for delete using (auth.uid() = user_id);

-- Demo seed: explicitly labeled synthetic reports (status = 'verified' for UI demonstration only)
insert into public.scam_reports (user_id, title, category, description, domain, status)
select
  (select id from auth.users limit 1),
  'DEMO: Fake bank KYC update SMS with lookalike domain',
  'phishing',
  'Synthetic demo content — not independently verified intelligence. Message claims bank account will be blocked unless KYC is completed at a lookalike domain.',
  'bank-kyc-update.example.xyz',
  'verified'
where not exists (
  select 1 from public.scam_reports where title = 'DEMO: Fake bank KYC update SMS with lookalike domain'
) and exists (select 1 from auth.users limit 1);
