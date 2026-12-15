# Akash M — Cybersecurity Portfolio

A responsive React, TypeScript, and Vite portfolio for Akash M. Routing is handled by React Router; Tailwind CSS is configured alongside the custom portfolio styles, and Motion provides reduced-motion-aware route transitions. Structured portfolio content, media assets, revision history, and contact inquiries are backed by Supabase and managed from `/admin`.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run lint with `npm run lint`.

## Routes

- `/`, `/about`, `/skills`
- `/internships` and `/internships/:slug`
- `/projects` and `/projects/:slug`
- `/certifications`, `/achievements`, `/community`, `/events`, `/education`, `/contact`
- `/admin` provides owner sign-in, visual section forms, Supabase Storage media uploads, contact inbox management, revision rollback, and validated JSON editing.

`TechText`, `HalftoneReveal`, `LogoLoop`, `DriftWall`, and `CardSwap` are local React Bits-style equivalents in `src/components/ReactBits.tsx`; `ShapeWaves.jsx` is also included in `src/components/`.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys the site whenever `main` is pushed. For the planned public repository `Akash-iot/AKASH-Portfolio`:

1. Push the project to the repository's `main` branch.
2. In **Settings → Pages**, set the build and deployment source to **GitHub Actions**.
3. Wait for the **Deploy portfolio to GitHub Pages** workflow to finish. The site URL will be `https://akash-iot.github.io/AKASH-Portfolio/`.

The Vite base path and React Router basename are configured for project Pages URLs, and the build includes a fallback for direct route loads. To enable Supabase-backed CMS and contact features, add `VITE_SUPABASE_URL` and either `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY` as repository Actions secrets. Never add a Supabase service-role key.

## Supabase CMS & Database Setup

1. Apply the migrations in `supabase/migrations/`:
   - `20261215000000_portfolio_cms.sql` (initial tables, RLS policies, and `portfolio-media` bucket)
   - `20261215100340_cms_hardening_and_features.sql` (`private.is_cms_admin()`, `portfolio_revisions`, `contact_messages`, `updated_at` trigger, and bucket limits)
   - `20261215100402_switch_policies_to_private_admin_helper.sql` (moves RLS admin checks to `private.is_cms_admin()`)
2. Create your owner account in Supabase Authentication and allow-list its UUID in `public.cms_admins`:

   ```sql
   insert into public.cms_admins (user_id)
   values ('YOUR_AUTH_USER_UUID');
   ```

3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`) using your project's API URL and publishable/anon key. Restart Vite after changing environment variables.
4. Open `/admin`, sign in, edit sections visually or via Raw JSON, upload media (images or resume PDF) to `portfolio-media`, review visitor messages in Inbox, or restore prior snapshots from Revisions.

### Security Model

- `public.portfolio_content` stores the published `'site'` JSON document; anyone can read it, while only UUIDs in `public.cms_admins` (checked via `private.is_cms_admin()` in a non-exposed schema) can insert or update it.
- `public.portfolio_revisions` records automatic snapshots on every publish and is readable/deletable only by CMS admins.
- `public.contact_messages` accepts visitor form submissions (`INSERT` only for `anon`/`authenticated`, normalized server-side to `status = 'unread'`) and restricts `SELECT`, `UPDATE`, and `DELETE` to CMS admins.
- `portfolio-media` storage bucket is publicly readable and allows uploads/updates/deletes (up to 10 MB for JPG, PNG, WEBP, GIF, and PDF) only for CMS admins.
- Never put a Supabase `service_role` or secret key in the browser or `VITE_*` variables.
