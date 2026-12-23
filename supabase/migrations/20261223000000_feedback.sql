-- SafeSpeak: feedback (kritik dan saran) about the website.
-- Run this after 20261208000000_reports.sql.
--
-- Privacy: feedback is anonymous and never linked to a report. The text is redacted
-- and encrypted by the server before it gets here, like report notes. Only the server
-- (service_role) can read or write the table; admins read it on /staff/feedback.

create table if not exists public.feedback (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),
  source          text not null check (source in ('page', 'after_report')),
  rating          smallint check (rating between 1 and 5),
  language        text not null,
  body_encrypted  text not null
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;
grant select, insert, delete on public.feedback to service_role;
grant usage, select on all sequences in schema public to service_role;
