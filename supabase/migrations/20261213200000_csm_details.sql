-- Every CSM step and check-in records structured details (who said what, who was assigned).
alter table public.csm_tasks add column if not exists details jsonb not null default '{}'::jsonb;
alter table public.csm_log add column if not exists details jsonb not null default '{}'::jsonb;
