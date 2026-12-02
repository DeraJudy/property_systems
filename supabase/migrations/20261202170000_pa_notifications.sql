-- Records every time a support log is emailed to a service user's PA.
-- The support worker is NOT stored here: reports read it from the linked
-- support_logs row (support_logs.support_worker_name), so the worker named on
-- the log gets the credit, not whichever user clicked "send".

create table if not exists public.pa_notifications (
  id              uuid primary key default gen_random_uuid(),
  support_log_id  uuid not null references public.support_logs(id) on delete cascade,
  organisation_id uuid,
  recipients      text[] not null default '{}',
  sent_by         uuid default auth.uid() references auth.users(id) on delete set null,
  sent_at         timestamptz not null default now()
);

create index if not exists pa_notifications_support_log_id_idx
  on public.pa_notifications (support_log_id);
create index if not exists pa_notifications_sent_at_idx
  on public.pa_notifications (sent_at);

-- organisation_id is copied from the support log so the client can't spoof it.
create or replace function public.pa_notifications_fill_from_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  select organisation_id into new.organisation_id
  from public.support_logs where id = new.support_log_id;
  new.sent_by := auth.uid();
  new.sent_at := now();
  return new;
end;
$$;

drop trigger if exists pa_notifications_fill_from_log on public.pa_notifications;
create trigger pa_notifications_fill_from_log
  before insert on public.pa_notifications
  for each row execute function public.pa_notifications_fill_from_log();

alter table public.pa_notifications enable row level security;

drop policy if exists pa_notifications_insert on public.pa_notifications;
create policy pa_notifications_insert on public.pa_notifications
  for insert to authenticated
  with check (
    has_permission('support_logs.view')
    and exists (
      select 1 from public.support_logs l
      where l.id = support_log_id
        and has_organisation_access(l.organisation_id)
    )
  );

drop policy if exists pa_notifications_select on public.pa_notifications;
create policy pa_notifications_select on public.pa_notifications
  for select to authenticated
  using (
    has_permission('support_logs.view')
    and has_organisation_access(organisation_id)
  );
