-- SafeSpeak: run this whole file once in the Supabase SQL editor of a NEW project.
-- It is the same as supabase/migrations/20261208000000_reports.sql followed by
-- supabase/migrations/20261223000000_feedback.sql and
-- supabase/migrations/20261225000000_songs.sql.

-- SafeSpeak: reports, the reporter <-> school chat, staff accounts and the audit log.
--
-- Privacy model:
--   * Every table here is closed to the public (RLS on, no policies, no grants).
--     Only the SafeSpeak server touches them, with the service-role key, and the server
--     checks who is asking: a reporter proves ownership with the follow-up code, staff
--     sign in and only see reports for their own school (admins see every school).
--   * Message text is encrypted by the server before it gets here; reporter messages
--     are also redacted (emails, phone numbers, links, long numbers).
--   * Follow-up codes are stored only as an HMAC, never in plain text.
--   * The public website only sees the counts from the public_* functions below, and
--     every group with fewer than 5 reports is dropped (keep this number in step with
--     site.minimumGroupSize in src/config/site.ts).
--   * School ids must match schoolIds in src/config/site.ts.

-- ---------- Reports ----------
create table if not exists public.reports (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  school_id        text not null check (school_id in ('labschool-jakarta', 'fenghsin')),
  type             text not null check (type in ('place', 'online', 'harassment', 'other')),
  zone_id          text,
  time_slot        text check (time_slot in ('morning', 'afternoon', 'evening', 'late_night')),
  channel          text check (channel in ('group_chat', 'social_media', 'online_game', 'class_platform', 'other')),
  duration         text check (duration in ('once', 'days', 'weeks', 'months', 'ongoing')),
  setting          text check (setting in ('campus', 'online', 'unsure')),
  score            smallint check (score between 1 and 5),
  language         text not null,
  urgent           boolean not null default false,
  status           text not null default 'received'
                   check (status in ('received', 'reviewing', 'action_taken', 'closed')),
  code_hash        text not null unique,
  last_message_at  timestamptz,
  last_sender      text check (last_sender in ('reporter', 'staff'))
);

create index if not exists reports_school_idx on public.reports (school_id, last_message_at desc);
create index if not exists reports_zone_slot_idx on public.reports (school_id, zone_id, time_slot);
create index if not exists reports_type_channel_idx on public.reports (school_id, type, channel);

-- ---------- Chat ----------
create table if not exists public.report_messages (
  id              bigint generated always as identity primary key,
  report_id       uuid not null references public.reports (id) on delete cascade,
  created_at      timestamptz not null default now(),
  sender          text not null check (sender in ('reporter', 'staff')),
  staff_user_id   uuid references auth.users (id) on delete set null,
  body_encrypted  text not null
);

create index if not exists report_messages_report_idx on public.report_messages (report_id, created_at);

-- Keeps the inbox order and the "new message" marker on the report.
create or replace function public.touch_report_on_message()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  update public.reports
     set last_message_at = new.created_at, last_sender = new.sender
   where id = new.report_id;
  return new;
end;
$$;

drop trigger if exists report_messages_touch on public.report_messages;
create trigger report_messages_touch after insert on public.report_messages
  for each row execute function public.touch_report_on_message();

-- ---------- Staff ----------
-- Accounts are created by an admin (Supabase dashboard > Authentication > Add user),
-- then given a row here. Nobody can sign up on their own.
--   role 'admin'  : website managers, see every school (school_id must be null)
--   role 'staff'  : teachers / counsellors, see only their school (school_id required)
create table if not exists public.staff (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  role          text not null check (role in ('admin', 'staff')),
  school_id     text check (school_id in ('labschool-jakarta', 'fenghsin')),
  display_name  text not null,
  created_at    timestamptz not null default now(),
  check ((role = 'admin' and school_id is null) or (role = 'staff' and school_id is not null))
);

-- Every time staff open a report, reply or change a status.
create table if not exists public.staff_audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  action     text not null check (action in ('view_report', 'reply', 'set_status', 'sign_in')),
  report_id  uuid references public.reports (id) on delete set null,
  detail     text
);

create index if not exists staff_audit_log_report_idx on public.staff_audit_log (report_id, at);

-- ---------- Rate limits ----------
-- key is an HMAC of the connection and the current hour, made on the server:
-- no IP address is stored, and rows older than two hours are deleted on every call.
create table if not exists public.rate_limits (
  key           text not null,
  bucket        text not null,
  window_start  timestamptz not null,
  hits          integer not null default 0,
  primary key (key, bucket, window_start)
);

create or replace function public.hit_rate_limit(p_key text, p_bucket text, p_max integer)
returns boolean language plpgsql security definer set search_path = public
as $$
declare
  w timestamptz := date_trunc('hour', now());
  n integer;
begin
  delete from public.rate_limits where window_start < now() - interval '2 hours';
  insert into public.rate_limits (key, bucket, window_start, hits)
       values (p_key, p_bucket, w, 1)
  on conflict (key, bucket, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into n;
  return n <= p_max;
end;
$$;

-- ---------- Public statistics (per school, small groups dropped) ----------
create or replace function public.public_zone_slot_counts(p_school text)
returns table (zone_id text, time_slot text, reports bigint)
language sql stable security definer set search_path = public
as $$
  select r.zone_id, r.time_slot, count(*)
  from public.reports r
  where r.school_id = p_school and r.zone_id is not null and r.time_slot is not null
  group by r.zone_id, r.time_slot
  having count(*) >= 5;
$$;

create or replace function public.public_zone_counts(p_school text)
returns table (zone_id text, reports bigint)
language sql stable security definer set search_path = public
as $$
  select r.zone_id, count(*)
  from public.reports r
  where r.school_id = p_school and r.zone_id is not null
  group by r.zone_id
  having count(*) >= 5;
$$;

create or replace function public.public_channel_counts(p_school text)
returns table (channel text, reports bigint)
language sql stable security definer set search_path = public
as $$
  select r.channel, count(*)
  from public.reports r
  where r.school_id = p_school and r.type = 'online' and r.channel is not null
  group by r.channel
  having count(*) >= 5;
$$;

-- ---------- Lock everything down ----------
alter table public.reports enable row level security;
alter table public.report_messages enable row level security;
alter table public.staff enable row level security;
alter table public.staff_audit_log enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.reports, public.report_messages, public.staff, public.staff_audit_log, public.rate_limits
  from anon, authenticated;

-- Only the server (service_role) uses the tables. Newer Supabase projects no longer grant this
-- automatically, so without it every query answers "permission denied".
grant select, insert, update, delete
  on public.reports, public.report_messages, public.staff, public.staff_audit_log, public.rate_limits
  to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke execute on function public.public_zone_slot_counts(text) from public, anon, authenticated;
revoke execute on function public.public_zone_counts(text) from public, anon, authenticated;
revoke execute on function public.public_channel_counts(text) from public, anon, authenticated;
revoke execute on function public.hit_rate_limit(text, text, integer) from public, anon, authenticated;
revoke execute on function public.touch_report_on_message() from public, anon, authenticated;
grant execute on function public.public_zone_slot_counts(text) to service_role;
grant execute on function public.public_zone_counts(text) to service_role;
grant execute on function public.public_channel_counts(text) to service_role;
grant execute on function public.hit_rate_limit(text, text, integer) to service_role;

-- ---------- Feedback (kritik dan saran) ----------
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

-- SafeSpeak: the Songs page (songs students leave for anyone having a hard day).
-- Run this after 20261208000000_reports.sql. It only adds a new table; nothing existing changes.
--
-- Privacy:
--   * No name, account, IP address or device detail is stored, and a song is never linked to a report.
--   * The browser sends only the Apple song ID, the store country and the note. The server fills in
--     the title, artist, cover, preview and Apple Music links from Apple's own answer, so nobody can
--     submit a fake cover or link. Covers and previews stay on Apple's servers; only their URLs are here.
--   * Every new song is 'pending'. The public wall reads only 'approved' songs. Staff approve,
--     reject or remove songs on /staff/songs.
--   * Closed to the browser (RLS on, no grants); only the server (service_role) reads and writes it.

create table if not exists public.songs (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  track_id     bigint not null,
  country      text not null check (country in ('id', 'tw', 'us')),
  title        text not null check (char_length(title) <= 200),
  artist       text not null check (char_length(artist) <= 200),
  artwork_url  text not null check (artwork_url like 'https://%'),
  preview_url  text not null check (preview_url like 'https://%'),
  track_url    text not null check (track_url like 'https://%'),
  note         text not null check (char_length(note) between 1 and 90),
  -- The site language the note was written on. Each language's wall shows only its own notes,
  -- so an English page is all English.
  language     text not null check (language in ('en', 'id', 'zh-TW')),
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  -- Set by an automatic word check that can miss things. Staff must read every note anyway.
  urgent       boolean not null default false,
  reviewed_at  timestamptz
);

create index if not exists songs_status_created_idx on public.songs (status, language, created_at desc);

alter table public.songs enable row level security;
revoke all on public.songs from anon, authenticated;
grant select, insert, update, delete on public.songs to service_role;
grant usage, select on all sequences in schema public to service_role;
