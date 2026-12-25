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
