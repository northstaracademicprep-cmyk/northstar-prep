-- Student-only session ratings. Written and read only through /api/session-rating
-- (service role). RLS is on with no policies, so anon/browser access is denied.
create table if not exists public.session_ratings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  session_id uuid not null references public.sessions(id) on delete cascade,
  tutor_id uuid references public.tutors(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  comment text,
  alert_sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (student_id, session_id)
);
create index if not exists session_ratings_student_idx on public.session_ratings (student_id, created_at desc);
create index if not exists session_ratings_tutor_idx on public.session_ratings (tutor_id, created_at desc);
alter table public.session_ratings enable row level security;
