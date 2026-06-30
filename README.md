# Ogden Jets Recruiting CRM

A free-tier player-recruiting CRM for the Ogden Jets (Ogden, Utah). Built on a decoupled,
event-driven stack with no platform fees:

- **Frontend:** React + Vite + Tailwind (deployable to Vercel)
- **Backend:** Supabase Postgres (RLS) + REST + Deno Edge Functions
- **Email outbox:** personal Gmail SMTP via App Password (relayed by an Edge Function)
- **SMS sync:** native Android texts captured by MacroDroid → `ingest-sms` Edge Function
- **Keep-alive:** GitHub Action pings the DB twice weekly so the free project never auto-pauses

> **Status:** this repo is the **local framework only**. No live Supabase / Vercel / GitHub
> project is connected. Provision your own and follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Quick start (local)

```bash
npm install
cp .env.example .env     # fill in VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (once you have a project)
npm run dev              # http://localhost:5173
```

With placeholder env values the app builds and renders the login shell; live data requires a
Supabase project (see deployment guide).

## Project layout

```
src/                       React app
  lib/supabaseClient.js    shared Supabase client + email function URL
  lib/metrics.js           BMI, STEP average, height format, E.164 phone normalize
  data/positionSchemas.js  position-specific JSONB templates (QB/OL/DB/Specialists)
  context/AuthContext.jsx  Supabase auth session provider
  components/              Login, Directory, RecruitDetail, RecruitForm, Timeline, EmailComposer
supabase/
  migrations/              0001 schema · 0002 RLS · 0003 phone-link trigger
  functions/               send-recruit-email · ingest-sms · _shared/cors.ts
docs/                      ENV_VARS · MACRODROID_SETUP · DEPLOYMENT
.github/workflows/         keep_alive.yml
```

## How it fits together

1. Coaches sign in (Supabase Auth) and manage recruits in the React app via the REST API
   (RLS grants the `authenticated` role full access).
2. Outbound email goes through `send-recruit-email`, which relays via Gmail SMTP and logs the
   message into `interaction_logs`.
3. MacroDroid posts each native SMS to `ingest-sms` with a shared secret; the function inserts
   the row (service role) and a Postgres trigger links it to a recruit by phone number.
4. BMI and S.T.E.P. averages are computed client-side in `src/lib/metrics.js`.

## Deviations from the source spec

The build fixes a few issues in the original specification:

1. **RLS vs. SMS ingest (real bug).** The spec's only policy was `TO authenticated`, but
   MacroDroid posts with the public anon key (`anon` role) — every direct insert would be
   rejected. SMS now flows through the `ingest-sms` Edge Function (shared-secret + service
   role), so the DB stays locked down and no broad anon write policy is opened.
2. **Stray `--` tokens** in the spec's TS/Bash/YAML were copy-paste artifacts and would not
   compile; removed.
3. **BMI formula** (spec §6 rendered blank) implemented as imperial
   `703 × weight_lbs / height_inches²`.
4. **Email transport** uses Deno-native `denomailer` instead of `npm:nodemailer` for
   reliability on the Supabase Edge runtime (same STARTTLS-on-587 behavior).
5. **Phone matching** is hardened: recruit numbers are normalized to E.164 on save, and the
   link trigger keeps a punctuation-stripping fallback.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) to go live.
