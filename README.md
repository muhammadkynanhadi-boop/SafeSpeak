This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Database (Supabase)

Reports, the reporter <-> school chat and staff accounts live in Supabase. Until it is set up,
the report form answers "not connected", the map shows no numbers and staff cannot sign in.

1. Create a project at supabase.com.
2. In the SQL editor, run `supabase/migrations/20261208000000_reports.sql`.
3. Optional but recommended: enable the `pg_cron` extension (Database > Extensions), then run
   `supabase/migrations/20261208000100_retention.sql` to delete chat messages after 12 months.
4. Create `.env.local` in this folder:

```bash
SUPABASE_URL=https://<your-project>.supabase.co
# Project Settings > API keys. Both stay on the server: never put them in a NEXT_PUBLIC_ variable.
SUPABASE_ANON_KEY=...            # anon / publishable key, used only for staff sign-in
SUPABASE_SERVICE_ROLE_KEY=...    # service_role / secret key
# At least 32 random characters, e.g. from `openssl rand -base64 48`.
# Encrypts messages and hashes follow-up codes: changing it makes old messages unreadable and old codes invalid.
SAFESPEAK_SECRET=...
```

5. In Authentication > Sign In / Providers, turn off "Allow new users to sign up".
6. Restart `npm run dev`.

### Staff accounts

Nobody can sign up. For each teacher, counsellor or manager:

1. Authentication > Users > Add user (email + password, "Auto confirm user" on).
2. In the SQL editor, put them on the staff list:

```sql
-- A teacher or counsellor: sees only their own school.
insert into public.staff (user_id, role, school_id, display_name)
select id, 'staff', 'labschool-jakarta', 'Guru BK Labschool' from auth.users where email = 'teacher@example.com';
-- school_id is 'labschool-jakarta' or 'fenghsin'.

-- A SafeSpeak manager: sees every school.
insert into public.staff (user_id, role, school_id, display_name)
select id, 'admin', null, 'SafeSpeak admin' from auth.users where email = 'admin@example.com';
```

Staff sign in at `/<language>/staff` (for example `/id/staff`). To remove someone, delete their row
from `public.staff` (or the user itself).

### Photo attachments

Reporters can attach up to 3 photos (`site.attachmentMax`). No SQL is needed: the server creates a
private Storage bucket, `report-attachments`, on the first upload.

- The browser shrinks each photo, then the server decodes and re-encodes it as a plain JPEG with
  `sharp`. That removes all metadata (GPS location, phone model, dates) and refuses anything that is
  not an image. The JPEG is then encrypted with `SAFESPEAK_SECRET` before it is stored.
- Staff see photos only through `/api/staff/reports/<id>/attachments/<name>`, which checks their
  school like the report page. Thumbnails stay blurred until staff choose to show them.
- Photos are deleted after `site.noteRetentionMonths`, by a Vercel Cron job (`vercel.json`) that
  calls `/api/cron/attachments` every night. Set `CRON_SECRET` (any long random string) in the
  Vercel project's environment variables so only Vercel can call it.
- The form warns reporters not to upload private or nude photos. Schools should still agree what
  staff do if one arrives (do not download or forward it; follow the safeguarding procedure).

### Who can see what

- Reporters: only their own report and chat, using the follow-up code. The code is never stored in plain text.
- Staff: only reports from their own school. Admins: every school. Reports from another school answer 404.
- Every sign-in, report view, reply and status change is written to `staff_audit_log`.- The public: only counts per area, time and platform, per school, and only groups of at least
  `site.minimumGroupSize` (5). Message text is never shown publicly.
- All tables are closed to the browser (RLS on, no grants); only this server reads and writes them.

### Songs page

`/<language>/songs` is a wall of songs students leave for anyone having a hard day. Nobody sends a
song to a specific person: there is no name, account, like or reply.

1. In the SQL editor, run `supabase/migrations/20261225000000_songs.sql` (only adds a `songs` table).
2. Staff check songs at `/<language>/staff/songs` (every signed-in staff member, behind the same
   login). New songs are `pending`; the wall and `GET /api/songs` show `approved` songs only.
3. The browser sends only Apple's song ID, the store country and a note (90 characters). The server
   gets the title, cover and links from Apple's iTunes Search API, so nobody can submit a fake cover
   or link. Links, usernames and phone numbers are refused, in the browser and on the server.
   Notes with danger words show the help numbers and are marked urgent for staff.
4. Spam without storing IPs: the same hourly scrambled-connection counter as reports
   (`limits.song` in `src/lib/rate-limit.ts`), a hidden field that only bots fill in, and no new
   songs while `site.songPendingMax` (300) are still waiting.
5. Covers and 30-second previews load straight from Apple in the visitor's browser and are never
   stored here. Apple's terms (performance-partners.apple.com/search-api) require the
   "courtesy of iTunes" line and a link to the song, which the player shows. Search results are
   cached (Apple allows about 20 calls a minute).
6. One language per page: every note is shown only on the language it belongs to. Student notes
   are saved with the page language they were written on (`songs.language`), and each team note
   is written in all three languages. Song titles and artist names stay as Apple has them.
   Visitors can hide a song from their own wall ("Hide this song", with Undo); that is kept only
   in the open tab (sessionStorage) and never sent to the server.
7. Starter playlist: 96 English, Indonesian and Mandarin songs picked by the SafeSpeak team
   (`src/content/starter-playlist.ts`) fill the wall until students add their own. The player
   labels them "Picked by the SafeSpeak team", so nobody takes them for student notes. Turn them off
   with `site.starterPlaylist`. Locally, `SONGS_STARTER_LIMIT=0` or `=3` previews the empty wall
   or a wall with only a few songs.
8. Spotify is not used: its API needs a key and no longer gives 30-second previews to new apps,
   and Apple's terms do not allow its previews to promote another service.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
