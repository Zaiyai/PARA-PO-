-- =====================================================================
-- PARA PO! — Taguig City TFRB & POSO Dispatch
-- Complaints pipeline + fare matrix schema for Supabase (PostgreSQL 15+)
--
-- Scope: complaint intake -> triage -> arbitration -> resolution
--        PLUS the fare matrix (toda, fare_routes) it references.
--
-- Conventions
--   * PKs are BIGINT identity (serial). Human case numbers are DERIVED
--     at display time as "PP-TAG-<YYYY>-<id>" (see case_no helper below).
--   * All tables carry created_at/updated_at with an auto trigger.
--   * Row Level Security is ON. Anonymous intake + public reads allowed;
--        writes for reports are owner-only; admin writes go through
--        server-only secret-key API routes (which bypass RLS).
--   * No seed data in this file — insert lookup data via SQL or the UI.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------
create extension if not exists pgcrypto;   -- gen_random_* helpers
create extension if not exists pg_trgm;    -- trigram search (optional)

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type public.report_status as enum (
  'pending_review',
  'under_toda_hearing',
  'escalated_to_tmo',
  'resolved',
  'rejected',
  'duplicated',
  'cancelled'
);

create type public.timeline_step_status as enum (
  'completed',
  'active',
  'upcoming'
);

create type public.fare_route_status as enum (
  'verified',
  'pending_review',
  'flagged'
);

-- ---------------------------------------------------------------------
-- Lookup: violation categories
-- ---------------------------------------------------------------------
create table public.violation_categories (
  id          bigint generated always as identity primary key,
  code        text not null unique,                -- e.g. 'overcharging'
  label       text not null unique,                -- e.g. 'Overcharging'
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Lookup: TODA
-- ---------------------------------------------------------------------
create table public.toda (
  id          bigint generated always as identity primary key,
  code        text not null unique,                -- e.g. 'WBNHS-TODA'
  name        text not null,                       -- e.g. 'Western Bicutan NHS TODA'
  district    text not null check (district in ('District 1', 'District 2')),
  barangay    text not null,
  president   text not null default 'Pres. TBD',
  units_count integer not null default 50 check (units_count >= 0),
  status      text not null default 'Good Standing'
              check (status in ('Good Standing', 'Probation', 'Suspended')),
  active_complaints integer not null default 0 check (active_complaints >= 0),
  location    text not null default 'Main Barangay Terminal',
  contact     text not null default '',
  hours       text not null default '',
  units_label text not null default '50 Registered Sidecars',
  tarifa      text not null default 'Official Tarifa: Pending verification',
  inspection  text not null default 'Not inspected',
  incidents   text not null default '0 reports this month',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Keep existing databases compatible with the admin registry editor.
alter table public.toda add column if not exists president text not null default 'Pres. TBD';
alter table public.toda add column if not exists units_count integer not null default 50;
alter table public.toda add column if not exists status text not null default 'Good Standing';
alter table public.toda add column if not exists active_complaints integer not null default 0;
alter table public.toda add column if not exists location text not null default 'Main Barangay Terminal';
alter table public.toda add column if not exists contact text not null default '';
alter table public.toda add column if not exists hours text not null default '';
alter table public.toda add column if not exists units_label text not null default '50 Registered Sidecars';
alter table public.toda add column if not exists tarifa text not null default 'Official Tarifa: Pending verification';
alter table public.toda add column if not exists inspection text not null default 'Not inspected';
alter table public.toda add column if not exists incidents text not null default '0 reports this month';

-- ---------------------------------------------------------------------
-- Fare matrix
-- ---------------------------------------------------------------------
create table public.fare_routes (
  id              bigint generated always as identity primary key,
  code            text not null unique,            -- e.g. 'WBNHS-FTI'
  toda_id         bigint not null references public.toda(id),
  origin          text not null,                   -- 'WBNHS Gate 1'
  destination     text not null,                   -- 'FTI Terminal'
  via             text,
  barangay        text,                            -- primary barangay label
  distance_kms    numeric(5,2),
  regular_fare    numeric(10,2) not null check (regular_fare >= 0),
  discounted_fare numeric(10,2) check (discounted_fare >= 0), -- 20% fare
  solo_fare       numeric(10,2) check (solo_fare >= 0),       -- private/whole trip
  ordinance       text,                            -- e.g. 'Taguig Ord. No. 2025-04'
  inspection_date date,
  status          public.fare_route_status not null default 'verified',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_fare_routes_toda on public.fare_routes (toda_id);
create index idx_fare_routes_status on public.fare_routes (status);

-- ---------------------------------------------------------------------
-- Core: reports (complaints)
-- ---------------------------------------------------------------------
create table public.reports (
  id                    bigint generated always as identity primary key,
  -- Complainant: NULL when anonymous; FK when the reporter is signed in.
  reporter_user_id      uuid references auth.users(id) on delete set null,
  keep_anonymous        boolean not null default true, -- when false AND reporter_user_id set => "Verified Commuter"
  complainant_label     text,                         -- optional display label, e.g. 'Anonymous Complainant'
  -- Operational references
  fare_route_id         bigint references public.fare_routes(id) on delete set null, -- route at time of filing
  reported_route        text,                         -- route description submitted when a route ID is unavailable
  body_number           text not null,                -- e.g. 'WBNHS-087' (unit identity not in scope)
  violation_category_id bigint references public.violation_categories(id) on delete set null,
  violation             text,                         -- free-text violation narrative
  narrative             text,
  -- Workflow
  status                public.report_status not null default 'pending_review',
  reject_reason         text,
  handled_by            uuid references auth.users(id) on delete set null, -- last triage/rejection actor
  -- Money
  overcharge_amount     numeric(10,2) check (overcharge_amount >= 0),
  refund_amount         numeric(10,2) check (refund_amount >= 0),
  -- Audit
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index idx_reports_status        on public.reports (status);
create index idx_reports_reporter      on public.reports (reporter_user_id);
create index idx_reports_category      on public.reports (violation_category_id);
create index idx_reports_route         on public.reports (fare_route_id);
create index idx_reports_created_at    on public.reports (created_at desc);
create index idx_reports_handled_by    on public.reports (handled_by);

-- ---------------------------------------------------------------------
-- Public case dossier: timeline steps (display only, not internal audit)
-- ---------------------------------------------------------------------
create table public.report_timeline (
  id              bigint generated always as identity primary key,
  report_id       bigint not null references public.reports(id) on delete cascade,
  step_title      text not null,                  -- 'Complaint Verified'
  status          public.timeline_step_status not null default 'upcoming',
  event_at        timestamptz,
  description     text,
  officer_display text,                           -- 'Officer R. Santos (ID #2409)'
  serial          text,                           -- 'SUM-WB-8841-A'
  location        text,
  note            text,                           -- officer write-up
  sort_order      integer not null default 0,     -- explicit ordering
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (report_id, sort_order)
);

create index idx_timeline_report on public.report_timeline (report_id, sort_order);

-- ---------------------------------------------------------------------
-- Evidence (optional). Files live in Supabase Storage; this table only
-- stores the references. Empty rows are fine (evidence optional).
-- ---------------------------------------------------------------------
create table public.report_evidence (
  id           bigint generated always as identity primary key,
  report_id    bigint not null references public.reports(id) on delete cascade,
  storage_path text not null,          -- Storage object path, e.g. 'reports/8841/sidecar.jpg'
  file_name    text,
  mime_type    text,
  label        text,                   -- 'Student_ID.jpg'
  created_at   timestamptz not null default now()
);

create index idx_evidence_report on public.report_evidence (report_id);

-- ---------------------------------------------------------------------
-- Helpers / triggers
-- ---------------------------------------------------------------------

-- Keep updated_at fresh on any row change.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_toda_updated        before update on public.toda            for each row execute function public.set_updated_at();
create trigger trg_fare_routes_updated before update on public.fare_routes     for each row execute function public.set_updated_at();
create trigger trg_reports_updated     before update on public.reports         for each row execute function public.set_updated_at();
create trigger trg_timeline_updated    before update on public.report_timeline for each row execute function public.set_updated_at();

-- Human-readable case number, derived at display time.
-- Usage: select id, public.report_case_no(r) as case_no from reports r;
create or replace function public.report_case_no(r public.reports)
returns text language sql stable as $$
  select 'PP-TAG-' || to_char(r.created_at at time zone 'Asia/Manila', 'YYYY') || '-' || r.id;
$$;

-- Convenience view: reports with case_no, TODA code, route label, category.
create or replace view public.v_reports as
select
  r.id,
  public.report_case_no(r)                          as case_no,
  r.body_number,
  t.code                                            as toda_code,
  fr.code                                           as route_code,
  concat_ws(' ', fr.origin, 'to', fr.destination)  as route_label,
  vc.label                                          as violation_category,
  r.violation,
  r.status,
  r.overcharge_amount,
  r.refund_amount,
  r.keep_anonymous,
  case when r.reporter_user_id is not null then 'Verified Commuter'
       else 'Anonymous Complainant' end             as complainant_type,
  r.created_at,
  r.updated_at
from public.reports r
left join public.fare_routes       fr on fr.id = r.fare_route_id
left join public.toda              t  on t.id  = fr.toda_id
left join public.violation_categories vc on vc.id = r.violation_category_id;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.violation_categories enable row level security;
alter table public.toda                enable row level security;
alter table public.fare_routes         enable row level security;
alter table public.reports             enable row level security;
alter table public.report_timeline     enable row level security;
alter table public.report_evidence     enable row level security;

-- --- violation_categories: public read; server-only admin writes ---
create policy "violation_categories_read" on public.violation_categories
  for select using (true);
create policy "violation_categories_admin_write" on public.violation_categories
  for all to service_role using (true) with check (true);

-- --- toda: public read; server-only admin writes ---
create policy "toda_read" on public.toda
  for select using (true);
create policy "toda_admin_write" on public.toda
  for all to service_role using (true) with check (true);

-- --- fare_routes: public read; server-only admin writes ---
create policy "fare_routes_read" on public.fare_routes
  for select using (true);
create policy "fare_routes_admin_write" on public.fare_routes
  for all to service_role using (true) with check (true);

-- --- reports ---
-- Anyone can file a complaint (anonymous or signed-in). Signed-in filers
-- must have reporter_user_id = their own uid (enforced in app + check below).
create policy "reports_insert" on public.reports
  for insert
  with check (
    (reporter_user_id is null and keep_anonymous)
    or reporter_user_id = auth.uid()
    or auth.role() = 'service_role'
  );

-- Read: public (city transparency — dossier lookup by case_no).
create policy "reports_read" on public.reports
  for select using (true);

-- Update: only the owning signed-in reporter, or server-side admin key.
create policy "reports_update_owner" on public.reports
  for update using (
    auth.role() = 'service_role'
    or reporter_user_id = auth.uid()
  )
  with check (
    auth.role() = 'service_role'
    or reporter_user_id = auth.uid()
  );

-- --- report_timeline: public read; admin/service-role writes ---
create policy "timeline_read" on public.report_timeline
  for select using (true);
create policy "timeline_service_write" on public.report_timeline
  for all to service_role using (true) with check (true);

-- --- report_evidence: public read; admin/service-role writes ---
create policy "evidence_read" on public.report_evidence
  for select using (true);
create policy "evidence_service_write" on public.report_evidence
  for all to service_role using (true) with check (true);

-- Block reporters from silently flipping a report to another user on insert.
-- (Already covered by the insert/update check; kept as a belt-and-suspenders
--  trigger in case the app ever writes reporter_user_id directly.)
create or replace function public.prevent_reporter_spoof()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.reporter_user_id is not null
     and new.reporter_user_id <> auth.uid()
     and auth.role() <> 'service_role' then
    raise exception 'Cannot set reporter_user_id to a different user.';
  end if;
  return new;
end;
$$;

create trigger trg_reports_reporter_before
  before insert or update on public.reports
  for each row execute function public.prevent_reporter_spoof();
