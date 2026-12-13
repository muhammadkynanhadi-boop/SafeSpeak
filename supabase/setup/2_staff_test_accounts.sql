-- SafeSpeak: put two test accounts on the staff list, one per school.
-- First create both users in Supabase: Authentication > Users > Add user > Create new user
-- (email + password, "Auto Confirm User" on). Then replace the two emails below and run this.

insert into public.staff (user_id, role, school_id, display_name)
select id, 'staff', 'labschool-jakarta', 'Guru BK Labschool'
from auth.users where email = 'GANTI-email-guru-labschool@example.com'
on conflict (user_id) do nothing;

insert into public.staff (user_id, role, school_id, display_name)
select id, 'staff', 'fenghsin', 'Feng-Hsin counsellor'
from auth.users where email = 'GANTI-email-guru-fenghsin@example.com'
on conflict (user_id) do nothing;

-- Check: both rows should appear.
select s.display_name, s.role, s.school_id, u.email
from public.staff s join auth.users u on u.id = s.user_id;
