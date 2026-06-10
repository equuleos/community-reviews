**Community Reviews**

A community review and discussion platform built with React, Vite, and Supabase.

**Setup**

1. Clone the repository and navigate to the project directory
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your Supabase project credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

4. Run the database migration in `supabase/schema.sql` against your Supabase project (SQL editor or `supabase db push`) — this creates all tables, RLS policies, and the `uploads` storage bucket.
5. Run the app: `npm run dev`

**Security**

See [SECURITY.md](SECURITY.md) for the security protocol checklist (RLS, auth, headers, secrets management, abuse prevention).

**SEO**

`public/robots.txt`, `public/llms.txt`, and `public/sitemap.xml` are served from the site root. Per-page metadata is handled by the `<SEO />` component (`src/components/shared/SEO.jsx`) via `react-helmet-async`.
