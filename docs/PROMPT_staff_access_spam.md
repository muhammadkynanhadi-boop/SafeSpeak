You are working on SafeSpeak: an anonymous bullying and harassment reporting site for two senior high schools (SMA Labschool Jakarta, `labschool-jakarta`, and National Feng-Hsin Senior High School, `fenghsin`). Stack: Next.js 16 (App Router, read `node_modules/next/dist/docs/` first, see AGENTS.md), Tailwind 4, Supabase (Postgres, Auth), next-intl (zh-TW default, id, en), zod, vitest, Playwright.

Your task is to add two things: (A) role-based staff access to reports, and (B) spam protection. Neither may weaken reporter anonymity.

This is NOT a new project. Read these files before you change anything, and build on them instead of replacing them:
- `supabase/migrations/20261208000000_reports.sql`: tables `reports`, `report_messages`, `staff`, `staff_audit_log`, `rate_limits`, public stats functions
- `src/lib/staff-auth.ts`, `src/app/[locale]/staff/**`: staff sign-in, `getStaff`, `canSee`, audit helpers, inbox and case page
- `src/lib/secrets.ts`: AES-256-GCM message encryption, HMAC follow-up-code hash, rate-limit key
- `src/lib/rate-limit.ts`, `src/lib/redact.ts`, `src/lib/report-schema.ts`, `src/lib/threads.ts`
- `src/app/[locale]/report/actions.ts`, `src/app/[locale]/status/actions.ts`, `src/components/report/ReportForm.tsx`, `src/components/ChatPanel.tsx`

Never edit the existing migration files. Every database change goes in a new migration file in `supabase/migrations/`.

HARD RULES (never break these)
- Never store IP addresses, user agents, device fingerprints or any identifier of the reporter. Not in tables, not in logs, not in error tracking.
- No third-party analytics, tracking cookies or third-party scripts on reporter pages.
- Reporters never create accounts.
- Every staff role is limited to one school, except admin (everything) and viewer (aggregate numbers of every school, nothing else).
- If a rule here conflicts with a convenience, keep the rule and tell me.

========================================
KEEP AS IS (already built, do not rewrite)
========================================
- Follow-up codes are stored only as HMAC-SHA256 with a key derived from SAFESPEAK_SECRET (`hashCode` in secrets.ts), and looked up by `code_hash`. Do NOT switch to a per-row salted hash (argon2id/bcrypt): it makes lookup by code impossible. The HMAC already means a database leak alone cannot be brute-forced.
- Message text is encrypted in the app with AES-256-GCM (`encryptNote`/`decryptNote`). Do NOT add pgsodium or Vault. New encrypted text (internal notes) uses the same functions.
- Reporter notes and chat messages are redacted (`redact.ts`): links, emails, @handles and phone numbers are replaced, not rejected.
- Public sign-up is already off. Staff from another school get 404, not 403.
- Public statistics drop groups under `site.minimumGroupSize` (5).
- Urgent detection and help contacts show even when a report fails or is rate-limited.
- Chat messages are deleted after 12 months by pg_cron.
========================================
A. STAFF ACCESS
========================================

A1. Accounts and sign-in
- No public sign-up. Only an admin can invite staff, from the staff area (`auth.admin.inviteUserByEmail`, server side).
- Only emails on an allowlist can be invited. Read it from env var STAFF_EMAIL_DOMAINS, formatted as `domain=school_id` pairs, comma-separated (for example `labschool.sch.id=labschool-jakarta,fhsh.tc.edu.tw=fenghsin`). An invited case_handler, facilities or viewer gets the school from their domain (for a viewer this is only their home school, used for the default view and language, not a limit). Admins are the only role with no school.
- Keep email + password sign-in, and add mandatory TOTP MFA (Supabase MFA, aal2). A staff member without a verified TOTP factor sees only the MFA setup screen. Every staff page and staff server action requires aal2.
- Sessions expire after 30 minutes idle and after 8 hours total. Implement this in the app (signed, httpOnly timestamps checked in `src/proxy.ts` and in `getStaff`), so it works on the Supabase free plan.
- Add `active boolean not null default true` to `staff`. An admin can deactivate an account: `getStaff` already checks the staff row on every request, so access ends at once. Also revoke the user's sessions server side.

A2. Roles (extend the existing `staff` table; do not create a `staff_roles` table)
Change the role check to these four. Migrate existing `staff` rows to `case_handler`.
- admin (school_id null): every school and every case; invite, deactivate and change roles of staff; assign cases; manage zones and contacts; read the audit log; see the spam list; export aggregate CSV.
- case_handler (school_id required): only cases in their school that are assigned to them. Change status, add internal notes, send replies to the reporter, mark spam or duplicate.
- facilities (school_id required): aggregate data for their school only (zone × time counts, type counts). Never message text, notes or individual case rows.
- viewer (school_id = home school): a cross-school dashboard of aggregate numbers for EVERY school, so the schools (Indonesia and Taiwan) can learn from each other's patterns without sharing any case. Never case rows, message text, notes, assignment or staff names. The dashboard shows the schools side by side on the shared categories (report type, time slot, online channel, duration, score, status counts, trend per month), and zone counts per school (zones differ between schools, so they are not compared directly). Default view: their home school next to the others, in the viewer's language.
Add `assigned_to uuid references auth.users` to `reports`. New reports start unassigned. Urgent unassigned reports are listed first in the admin inbox with a clear marker.

A3. Database security
- Today every query goes through the service_role key, which bypasses RLS. Change the staff area so it queries Supabase with the signed-in staff member's JWT (role `authenticated`), so RLS really enforces A2. Write a helper for this next to `getServerSupabase`, and use it in every staff page and staff action.
- Keep the service_role client only for: inserting reports, the reporter's follow-up-code flow, the public stats functions, rate limiting, and admin invite/deactivate. Each such use stays in a server-only module.
- RLS stays on for every table. With no policy, the default is deny. Write policies on `reports`, `report_messages`, `report_internal_notes`, `staff`, `staff_audit_log` that enforce A2 using `auth.uid()`, the caller's `staff` row (active, role, school_id) and `assigned_to`. Use a `security definer` helper function for "current staff row" to avoid recursive policies.
- Facilities and viewer read only from SECURITY DEFINER functions. Facilities functions are scoped to the caller's school. Viewer functions take a school id and accept any school, but return only the aggregates listed for viewer in A2. Every count under 5 comes back as NULL, and a total must not be derivable by subtracting visible counts (if one count in a row or column is NULL, NULL the next smallest too). Counts come only from reviewed, non-spam, non-duplicate reports (same filter as B4).
- Grant `authenticated` only the table privileges the policies need. `anon` gets nothing.

A4. Internal notes
- New table `report_internal_notes` (id, report_id, created_at, staff_user_id, body_encrypted). Encrypted with `encryptNote`. Never shown to the reporter. Visible to admin and the assigned case_handler only.
- Reporter-facing replies stay in `report_messages` as today.

A5. Audit log (extend `staff_audit_log`, do not create `audit_log`)
- Fix the foreign keys first: `user_id` must not cascade on delete and `report_id` must not be set null. Use `on delete restrict` (or no FK on report_id), so deleting a user or report can never change the log. Staff accounts are deactivated, not deleted.
- Add `old_value text` and `new_value text`. Widen the `action` check to: sign_in, sign_in_failed, view_report, set_status, add_note, reply, assign, mark_spam, mark_duplicate, invite_staff, deactivate_staff, change_role, export_csv.
- For sign_in_failed: store the staff user_id when the email belongs to a staff account, otherwise null. Never store the typed email, IP or user agent.
- Never store reporter data in the log.
- Append-only: a trigger that raises on UPDATE and DELETE (this also stops service_role), plus RLS with no UPDATE or DELETE policy for anyone. Admin can SELECT; nobody else can.

A6. Staff area UI
- Inbox filters: status, type, urgent, zone, assigned to me (admin also: school, unassigned). Case detail with: assign (admin), status, internal notes, reply, mark spam, mark duplicate of another case in the same school.
- Admin pages: staff list (invite, deactivate, change role), audit log, spam list, CSV export of aggregates.
- Pages show only what the role allows. Direct URLs for cases you cannot see return 404, not 403.
- All new strings in en, id and zh-TW message files.

========================================
B. SPAM PROTECTION (layered, no IP storage)
========================================

B1. Bot filter on the report form
- Honeypot field hidden from people and screen readers (aria-hidden, tabindex -1, off-screen, autocomplete off). If it is filled in, return the normal success screen with a fake follow-up code (same format, never stored, matches nothing) and discard the report silently.
- Signed form token (HMAC with a key derived from SAFESPEAK_SECRET, new purpose `form-token`) carrying its render time, issued server-side and passed to ReportForm. Reject a submit sooner than 5 seconds after render. If it is older than 2 hours, do not lose the report: the server returns a fresh token, the client resubmits once automatically, and the draft stays in the form.
- Server validation (keep the existing zod schema and add to it): allowed types only, note at most 500 characters, reject a note that contains the same character 10 or more times in a row. Links are still redacted, not rejected.

B2. Rate limit without storing IPs or counts in Postgres
- Drop the `rate_limits` table and the `hit_rate_limit` function in a new migration. Counts must never be written to Postgres or logs.
- Store: Upstash Redis with expiring keys (env UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN). If those are not set, fall back to an in-memory map for local development only, and log one warning at startup.
- Client address: `cf-connecting-ip` (Cloudflare), else `x-real-ip` (Vercel), else "unknown". Do not trust the first entry of `x-forwarded-for`. The address is used only in memory to make the key.
- Key: HMAC-SHA256(address + bucket) with a key derived from SAFESPEAK_SECRET and the current UTC date (rotates daily). Never the raw address. Redis keys expire after 1 hour.
- Limits per key per hour:
  - submit: 3 reports
  - badCode: 20 follow-up codes that match no report (correct codes are not counted: ChatPanel polls checkStatus every 15 seconds, so counting every check would lock out a reporter in minutes)
  - message: 60 reporter chat messages
- Over the limit, show a calm, translated message ("Please wait a little before sending another report"). Urgent detection and the help contacts still show.

B3. Campus email verification: not in this round. Do not build it.

B4. Staff review
- Add to `reports`: `reviewed_at timestamptz`, `spam boolean not null default false`, `duplicate_of uuid references reports(id)`. Nothing is ever deleted. Each change writes to the audit log.
- Any status change away from `received`, or a reply, sets `reviewed_at`.
- Public stats functions count only reports where `reviewed_at is not null and spam = false and duplicate_of is null`. The 5-report minimum still applies.
- Admin-only page lists every report marked spam or duplicate, with who marked it and when (from the audit log), and lets an admin undo it.

========================================
TESTS (required before you call this done)
========================================
Set up the Supabase CLI local stack (`supabase start`) for the database tests, with seed users for each role and both schools. Add npm scripts `test` (vitest) and `test:db`. Show me every test passing.
1. anon: cannot read reports, report_messages, report_internal_notes, staff or staff_audit_log (direct Supabase query is denied).
2. case_handler: can read assigned cases in their school; cannot read unassigned cases or another school's cases (DB query denied, URL returns 404).
3. facilities: their school's aggregate functions work, another school's aggregates are denied, raw table queries are denied, counts under 5 come back as NULL.
3b. viewer: aggregates for every school work, raw table queries (reports, messages, notes, staff, audit log) are denied for every school, counts under 5 come back as NULL, and no hidden count can be recovered by subtracting a total from the visible counts.
4. Staff without a verified TOTP factor (aal1): cannot reach any staff page or action.
5. staff_audit_log: UPDATE and DELETE fail for every role, admin and service_role included. Deleting a staff user cannot remove log rows.
6. Honeypot filled: success screen with a code, nothing stored, the code matches nothing.
7. Submit 2 seconds after render: rejected. Token older than 2 hours: refreshed and the report goes through.
8. 4th report in one hour from the same address: rate-limited, and the help contacts still show. 21 correct status checks in an hour are not blocked; 21 wrong codes are.
9. Grep the codebase and logging: no IP, user agent or fingerprint is persisted anywhere, and no table has such a column.
10. Report marked as spam: not counted in public stats, still visible to admin in the spam list.
11. Follow-up code: only the HMAC is in the DB, and the status check works with the right code.
12. Deactivated staff: the next request is refused even with a valid session.
13. Session idle for over 30 minutes, or older than 8 hours: sent to sign-in.

========================================
WORKING RULES
========================================
- Work in small steps. After each one, say what changed and which tests cover it.
- RLS policies, grants and triggers go in SQL migration files, never only in the dashboard.
- Update README.md (setup, roles, env vars, how to create the first admin).
- List every env var and secret you add.
- If something is ambiguous, ask me. Don't guess on security.

STILL OPEN (ask me before using these values)
- Exact email domains for each school (STAFF_EMAIL_DOMAINS)
- Who the first admin is (created by SQL, documented in README)
