-- Support plans are sensitive records. This migration intentionally grants no
-- client access until the application's role/assignment model is mapped into
-- audited RLS policies. Never expose the storage bucket publicly.
create table if not exists public.support_plan_versions (
  id uuid primary key default gen_random_uuid(),
  young_person_id uuid not null references public.service_user_intake(id),
  file_url text not null,
  review_date date not null check (review_date <= current_date),
  what_changed text not null check (char_length(trim(what_changed)) between 1 and 500),
  uploaded_by uuid not null default auth.uid() references auth.users(id),
  uploaded_at timestamptz not null default now()
);
create index if not exists support_plan_versions_person_review_idx
  on public.support_plan_versions(young_person_id, review_date desc, uploaded_at desc);
alter table public.support_plan_versions enable row level security;
revoke all on public.support_plan_versions from anon, authenticated;
-- Append-only for application roles. RLS policies and grants for SELECT/INSERT
-- must be added after staff assignments and role sources are confirmed.
insert into storage.buckets (id, name, public)
values ('support-plans', 'support-plans', false)
on conflict (id) do update set public = false;
-- Storage access policies must be created with the same per-person authorization.
