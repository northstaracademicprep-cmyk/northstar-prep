-- CSM workspace: manual checklist steps, check-in log and notes. Read and written only through
-- /api/onboarding?r=tutor-admin (service role). RLS on with no policies, so browser access is denied.
create table if not exists public.csm_steps (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  step_key text not null,
  ok boolean,
  confidence int check (confidence between 1 and 5),
  notes text,
  done_by text,
  done_at timestamptz not null default now(),
  unique (student_id, step_key)
);
create table if not exists public.csm_checkins (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('family','tutor','milestone','renewal')),
  student_id uuid references public.students(id) on delete cascade,
  tutor_id uuid references public.tutors(id) on delete cascade,
  milestone text,
  ok boolean,
  confidence int check (confidence between 1 and 5),
  notes text,
  done_by text,
  created_at timestamptz not null default now()
);
create index if not exists csm_checkins_student_idx on public.csm_checkins (student_id, created_at desc);
create index if not exists csm_checkins_tutor_idx on public.csm_checkins (tutor_id, created_at desc);
create table if not exists public.csm_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  tutor_id uuid references public.tutors(id) on delete cascade,
  body text not null,
  author text,
  created_at timestamptz not null default now()
);
create index if not exists csm_notes_student_idx on public.csm_notes (student_id, created_at desc);
create index if not exists csm_notes_tutor_idx on public.csm_notes (tutor_id, created_at desc);
alter table public.csm_steps enable row level security;
alter table public.csm_checkins enable row level security;
alter table public.csm_notes enable row level security;
