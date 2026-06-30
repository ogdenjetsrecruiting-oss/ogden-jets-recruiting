# Deployment Guide

Run these steps once you've provisioned your own Supabase, Vercel, and GitHub projects.
Nothing here is wired to live services yet — fill in your own refs/keys.

## Prerequisites

```bash
npm install -g supabase   # Supabase CLI (or use npx supabase)
npm install -g vercel     # Vercel CLI
```

## 1. Supabase: database

```bash
supabase login
supabase link --project-ref <YOUR_PROJECT_REF>

# Apply migrations (schema -> RLS -> trigger, in order):
supabase db push
```

Alternatively, paste the three files in `supabase/migrations/` into the Supabase SQL Editor,
in numeric order.

Then create coach accounts under **Authentication → Users** (there is no public sign-up).

## 2. Supabase: Edge Function secrets + deploy

```bash
supabase secrets set GMAIL_USER=ogden_jets_recruiting@gmail.com
supabase secrets set GMAIL_APP_PASSWORD=<16-char-app-password>
supabase secrets set SMS_INGEST_SECRET=<long-random-secret>

supabase functions deploy send-recruit-email
supabase functions deploy ingest-sms
```

(`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected automatically.)

### Gmail App Password

Enable 2-Step Verification on the Gmail account, then create an App Password
(Google Account → Security → App Passwords). Personal Gmail allows ~500 recipients/day.

## 3. Frontend: local + Vercel

```bash
cp .env.example .env      # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev               # http://localhost:5173

# Production
vercel                    # link/create the project
vercel --prod
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel Environment Variables too.

## 4. MacroDroid

See [MACRODROID_SETUP.md](./MACRODROID_SETUP.md). Point both macros at the deployed
`ingest-sms` function with the `x-ingest-secret` header.

## 5. Keep-alive (GitHub Actions)

Add repo secrets `SUPABASE_REF` and `SUPABASE_ANON_KEY` (see [ENV_VARS.md](./ENV_VARS.md)).
The workflow in `.github/workflows/keep_alive.yml` pings the DB twice weekly.

## Verifying end-to-end

- Sign in as a coach → add a recruit → confirm it appears in the Directory.
- Compose an email to a recruit → check delivery + a new `email` row in the timeline.
- Text the coach phone to/from a recruit's number → confirm an auto-linked `sms` row.
- Manually run the keep-alive workflow (workflow_dispatch) → expect HTTP 200.
