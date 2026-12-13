-- Deletes chat messages after 12 months (site.noteRetentionMonths), every night at 03:00 UTC.
-- Needs the pg_cron extension: Supabase dashboard > Database > Extensions > pg_cron.
-- Run this after 20261208000000_reports.sql.

create extension if not exists pg_cron;

select cron.schedule(
  'safespeak-delete-old-messages',
  '0 3 * * *',
  $$ delete from public.report_messages where created_at < now() - interval '12 months' $$
);
