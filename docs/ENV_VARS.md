# Environment Variables & Secrets

Every secret the system uses, and exactly where it lives. Nothing is hardcoded in the repo.

## 1. Frontend (Vite — `.env`, browser-exposed)

| Variable | Source | Notes |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase → Settings → API → Project URL | Safe to expose. |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public key | Public by design; protected by RLS. |

Copy `.env.example` → `.env` and fill these in. On Vercel, set the same two as Project
Environment Variables.

## 2. Supabase Edge Function secrets (server-side only)

Set with `supabase secrets set KEY=value`. **Never** put these in `.env` or the bundle.

| Variable | Used by | Notes |
| --- | --- | --- |
| `GMAIL_USER` | send-recruit-email | e.g. `ogden_jets_recruiting@gmail.com` |
| `GMAIL_APP_PASSWORD` | send-recruit-email | 16-char Google App Password (App Passwords require 2FA on the Gmail account). |
| `SMS_INGEST_SECRET` | ingest-sms | Random shared secret MacroDroid sends in `x-ingest-secret`. Generate something long. |
| `SUPABASE_URL` | both functions | Injected automatically by Supabase — do not set manually. |
| `SUPABASE_SERVICE_ROLE_KEY` | both functions | Injected automatically by Supabase — do not set manually. Full DB access; never leaves the server. |

```bash
supabase secrets set GMAIL_USER=ogden_jets_recruiting@gmail.com
supabase secrets set GMAIL_APP_PASSWORD=abcdefghijklmnop
supabase secrets set SMS_INGEST_SECRET=$(openssl rand -hex 24)
```

## 3. GitHub Actions secrets (keep-alive workflow)

Repo → Settings → Secrets and variables → Actions:

| Secret | Notes |
| --- | --- |
| `SUPABASE_REF` | Project ref (the subdomain in your project URL). |
| `SUPABASE_ANON_KEY` | Same anon key as the frontend. |
