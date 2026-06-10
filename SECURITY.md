# Security Protocol — Community Reviews

A practical checklist that should be followed before launch and revisited periodically.

## 1. Authentication & sessions
- Email/password only (no third-party OAuth) via Supabase Auth.
- Email verification required before posting/reviewing.
- Password minimum length 8 chars (enforced client-side in [Register.jsx](src/pages/Register.jsx) and server-side by Supabase auth settings — set "Minimum password length" to 8+ in the Supabase dashboard).
- Session tokens are managed by Supabase (HTTPS-only, short-lived access token + refresh token rotation). Do not store tokens manually in `localStorage`.
- Enable "Secure email change" and "Confirm email" in Supabase Auth settings.

## 2. Authorization — Row Level Security (RLS)
- **Never trust client-side role checks alone.** All tables in [supabase/schema.sql](supabase/schema.sql) have RLS enabled; policies are the real authorization boundary.
- Public can only read `published` reviews/posts/active comments; owners and staff (`admin`/`moderator`) can read/write their own content.
- `site_settings` and `reports` are admin/staff-only for writes.
- Re-run the policy review whenever a new table or feature is added — a missing `enable row level security` statement exposes the whole table.

## 3. Input handling
- All forms use `zod` + `react-hook-form` for validation before submission.
- User-generated content (reviews, posts, comments) is rendered through `react-markdown` **without** `rehype-raw`, so raw HTML is escaped automatically — this is the primary XSS defense for rendered content.
- File uploads go through Supabase Storage (`uploads` bucket) with policies restricting writes to authenticated users and updates/deletes to the file owner.

## 4. Transport & headers
- `Content-Security-Policy` must be set as a real **HTTP response header** at the hosting/CDN layer (Netlify `_headers`, Vercel `headers`, nginx, etc.). It is deliberately **not** a `<meta>` tag, because a strict `script-src` breaks Vite's dev Fast Refresh and `frame-ancestors` is ignored in meta tags. The recommended policy is documented in [index.html](index.html): `default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none'`.
- `Referrer-Policy: strict-origin-when-cross-origin` is set.
- Serve the site over HTTPS only; configure HSTS at the hosting layer.

## 5. Secrets management
- No credentials are committed to the repo. `.env` is git-ignored; `.env.example` documents the required `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
- The anon key is safe to expose client-side **only** because RLS enforces access — never use the Supabase `service_role` key in frontend code.
- Rotate keys immediately if accidentally committed or leaked.

## 6. Logging & error handling
- `console.error`/`console.log` calls that could leak auth/user details are gated behind `import.meta.env.DEV` so they don't appear in production builds.
- Avoid surfacing raw backend error messages to end users; show generic messages and log details only in dev.

## 7. Abuse prevention
- Client-side keyword pre-check for spam/profanity on submission (real enforcement belongs in DB triggers/RLS, not just the client).
- "Report" flow available for posts, comments, reviews, messages, and users; staff review queue in [Admin.jsx](src/pages/Admin.jsx).
- Rely on Supabase's built-in rate limiting for auth endpoints (sign-up, password reset, OTP).

## 8. Ongoing maintenance
- Run `npm audit` regularly and patch high/critical vulnerabilities.
- Keep `@supabase/supabase-js` and other dependencies up to date.
- Periodically review Supabase Auth logs and the `reports` table for abuse patterns.
- Review RLS policies whenever schema changes are made — this is the single most important recurring task.
