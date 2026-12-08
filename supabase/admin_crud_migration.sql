-- Run this once on databases that already have the initial PARA PO schema.
alter table public.toda
  add column if not exists president text not null default 'Pres. TBD',
  add column if not exists units_count integer not null default 50,
  add column if not exists status text not null default 'Good Standing',
  add column if not exists active_complaints integer not null default 0,
  add column if not exists location text not null default 'Main Barangay Terminal',
  add column if not exists contact text not null default '',
  add column if not exists hours text not null default '',
  add column if not exists units_label text not null default '50 Registered Sidecars',
  add column if not exists tarifa text not null default 'Official Tarifa: Pending verification',
  add column if not exists inspection text not null default 'Not inspected',
  add column if not exists incidents text not null default '0 reports this month';

alter table public.reports
  add column if not exists reported_route text;

create or replace function public.report_case_no(r public.reports)
returns text language sql stable as $$
  select 'PP-TAG-' || to_char(r.created_at at time zone 'Asia/Manila', 'YYYY') || '-' || r.id;
$$;

drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports
  for insert
  with check (
    (reporter_user_id is null and keep_anonymous)
    or reporter_user_id = auth.uid()
    or auth.role() = 'service_role'
  );

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'toda_units_count_nonnegative'
      and conrelid = 'public.toda'::regclass
  ) then
    alter table public.toda
      add constraint toda_units_count_nonnegative check (units_count >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'toda_status_allowed'
      and conrelid = 'public.toda'::regclass
  ) then
    alter table public.toda
      add constraint toda_status_allowed
      check (status in ('Good Standing', 'Probation', 'Suspended'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'toda_active_complaints_nonnegative'
      and conrelid = 'public.toda'::regclass
  ) then
    alter table public.toda
      add constraint toda_active_complaints_nonnegative
      check (active_complaints >= 0);
  end if;
end;
$$;
