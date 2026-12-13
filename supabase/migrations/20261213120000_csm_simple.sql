-- CSM workspace v2: plain to-do lists for the few clients and tutor candidates she owns.
-- The v1 tables below were created Dec 11 and are empty, so they are replaced.
drop table if exists public.csm_notes;
drop table if exists public.csm_checkins;
drop table if exists public.csm_steps;

create table if not exists public.csm_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_name text,
  contact text,
  subject text,
  hours_total numeric,
  timezone text,
  availability text,
  notes text,
  portal_student_id uuid references public.students(id) on delete set null,
  tutor_id uuid references public.tutors(id) on delete set null,
  archived boolean not null default false,
  created_by text,
  created_at timestamptz not null default now()
);
create table if not exists public.csm_candidates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  source text,
  notes text,
  portal_tutor_id uuid references public.tutors(id) on delete set null,
  archived boolean not null default false,
  created_by text,
  created_at timestamptz not null default now()
);
create table if not exists public.csm_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_kind text not null check (owner_kind in ('client','candidate')),
  owner_id uuid not null,
  task_key text not null,
  ok boolean,
  confidence int check (confidence between 1 and 5),
  skipped boolean not null default false,
  notes text,
  done_by text,
  done_at timestamptz not null default now(),
  unique (owner_kind, owner_id, task_key)
);
create table if not exists public.csm_log (
  id uuid primary key default gen_random_uuid(),
  owner_kind text not null check (owner_kind in ('client','candidate','tutor')),
  owner_id uuid not null,
  kind text not null check (kind in ('tutor_weekly','family_biweekly','meet','renewal')),
  meet_hours numeric,
  ok boolean,
  confidence int check (confidence between 1 and 5),
  notes text,
  done_by text,
  created_at timestamptz not null default now()
);
create index if not exists csm_log_owner_idx on public.csm_log (owner_kind, owner_id, created_at desc);
alter table public.csm_clients enable row level security;
alter table public.csm_candidates enable row level security;
alter table public.csm_tasks enable row level security;
alter table public.csm_log enable row level security;
