-- =====================================================================
-- Promote a user to ADMIN (super admin) — Community Reviews
-- =====================================================================
-- HOW TO USE:
-- 1. First register the account normally in the app (Sign Up → verify email).
-- 2. Replace the email below with that account's email.
-- 3. Run this in the Supabase SQL Editor.
-- =====================================================================

update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'robcruz.fx@gmail.com'
);

-- Verify it worked:
select p.role, u.email
from public.profiles p
join auth.users u on u.id = p.id
where u.email = 'robcruz.fx@gmail.com';
