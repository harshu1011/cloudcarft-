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

Populate the Supabase values in `.env.local`, then run the SQL migration in `supabase/migrations/20261130_create_profiles.sql` through the Supabase SQL Editor or CLI.

For email OTP registration, turn on email confirmations in Supabase and configure the confirmation email template to include `{{ .Token }}`.

## Security

Never commit `.env.local` or use a Supabase `service_role` / secret key in the browser. The application only needs the project URL and publishable key.
