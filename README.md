# Cloudcraft Academy

A multi-cloud learning dashboard for AWS, Azure, Google Cloud, and cloud-native skills.

## Features

- Guided learning paths for AWS, Azure, and Google Cloud
- Curated freeCodeCamp video library covering certifications, Docker, Kubernetes, Linux, and networking
- Supabase authentication with email/password sign-in and OTP registration verification
- A secure `profiles` table protected by row-level security
- Local-only admin controls

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Populate the Supabase values in `.env.local`, then run both SQL migrations in `supabase/migrations/` through the Supabase SQL Editor or CLI.

For email OTP registration, turn on email confirmations in Supabase and configure the confirmation email template to include `{{ .Token }}`. Complete one real registration before launching so you verify the delivery and OTP flow end-to-end.

## Deployment

In your hosting provider's environment-variable settings, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then rebuild the site. Do not add service-role keys to the browser or GitHub.

## Administrator access

The browser does not contain an administrator password. Instead, the app recognizes the Supabase Auth `app_metadata.role` value of `admin`, which can be assigned only from the Supabase Dashboard or a trusted server. For example, in the Supabase SQL Editor, run the following for the owner's account:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
where email = 'owner@example.com';
```

Sign out and back in after changing the role so the account receives a new token.

## Security

Never commit `.env.local` or use a Supabase `service_role` / secret key in the browser. The application only needs the project URL and publishable key.
