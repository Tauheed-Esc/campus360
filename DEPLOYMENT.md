# Campus360 deployment guide

Campus360 is a Next.js App Router application. The recommended deployment target is Vercel.

## 1. Before deploying

Run locally:

```bash
npm run build
```

If the build succeeds, the app is ready.

## 2. Deploy to Vercel

1. Push the project to GitHub, GitLab, or Bitbucket.
2. Go to <https://vercel.com/new>.
3. Import the repository.
4. Vercel should detect **Next.js** automatically.
5. Use these settings if asked:
   - Framework preset: Next.js
   - Root directory: project root
   - Build command: `npm run build`
   - Output directory: leave default
6. Add this environment variable:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

Use your custom domain instead if you have one.

7. Click **Deploy**.

After deployment, update `NEXT_PUBLIC_SITE_URL` to the final domain and redeploy if you use a custom domain.

## 3. Supabase auth setup

In your Supabase project:

1. Open **Authentication → URL Configuration**.
2. Add your production site URL.
3. Add this redirect URL:

```text
https://your-domain.vercel.app/auth/callback
```

If you use a custom domain, also add:

```text
https://your-custom-domain.com/auth/callback
```

For Vercel preview testing, add the preview deployment callback URL too.

## 4. Google sign in

In Google Cloud Console:

1. Open the OAuth client used for Supabase.
2. Add this authorized redirect URI:

```text
https://vswmgayswqrhyfigfmtn.supabase.co/auth/v1/callback
```

In Supabase:

1. Open **Authentication → Providers → Google**.
2. Keep Google enabled.
3. Confirm the client ID and secret are set.

## 5. Important security notes

- The Supabase publishable key is public by design and safe in the browser.
- Never put the Supabase service role key in the frontend.
- `profiles.role` is protected by RLS and column grants.
- Role assignment comes from verified email rules in Supabase.
- `/dashboard` is protected by the app shell and RLS.

## 6. Public routes

The following routes are public:

```text
/
/login
/privacy
/terms
```

Dashboard routes are not included in the sitemap and are disallowed in `robots.txt`.

## 7. After deployment checklist

- Open the site and scroll through the whole homepage.
- Check `/login`.
- Test Google sign in on the production domain.
- Confirm an admin email lands on the admin dashboard.
- Confirm a staff email such as `es.ece@kitsw.ac.in` lands on the staff dashboard.
- Confirm a student email lands on the student dashboard.
- Check that notifications, complaint creation, filters, and assignment still work.
