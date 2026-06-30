# MacroDroid SMS Sync Setup

Native SMS on the coach's Android phone is mirrored into the CRM by MacroDroid. Each text
fires an HTTP POST to the **`ingest-sms` Edge Function** (not the raw REST table). The function
validates a shared secret and inserts via the service role; the Postgres trigger then links
the message to a recruit by phone number automatically.

> **Why the Edge Function and not direct REST?** The database's RLS only grants the
> `authenticated` role write access. MacroDroid would post with the public anon key (`anon`
> role) and be rejected. Routing through the function with a shared secret keeps the database
> locked down and keeps the powerful service-role key off the device.

## Endpoint

```
POST https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/ingest-sms
```

## Common configuration (both macros)

- **Action:** HTTP Request (POST)
- **Content-Type:** `application/json`
- **Headers:**
  - `x-ingest-secret: <YOUR_SMS_INGEST_SECRET>`  ← the value you set via `supabase secrets set SMS_INGEST_SECRET=...`

(No Supabase apikey/Authorization header is needed — the function is gated by the shared secret.)

> Use E.164 numbers (`+18015550199`) wherever possible so the linking trigger matches your
> recruit records. Store recruit phone numbers in E.164 in the app (the form normalizes them).

## Macro 1 — Inbound SMS Logger

- **Trigger:** SMS Received → Any Content (or scope to numbers starting with `+1`)
- **Body (JSON):**

```json
{
  "direction": "inbound",
  "sender": "[sms_number]",
  "recipient": "<COACH_DEVICE_NUMBER_E164>",
  "body": "[sms_message]"
}
```

## Macro 2 — Outbound SMS Logger

- **Trigger:** SMS Sent → Any Content
- **Body (JSON):**

```json
{
  "direction": "outbound",
  "sender": "<COACH_DEVICE_NUMBER_E164>",
  "recipient": "[sms_number]",
  "body": "[sms_message]"
}
```

`[sms_number]` and `[sms_message]` are MacroDroid's native magic variables (zero-latency,
resolved on-device). Replace `<COACH_DEVICE_NUMBER_E164>` with the coach's own number.

## Verifying

1. Add a recruit in the CRM with a phone number you can text.
2. Send a text to/from that number on the coach's phone.
3. The message should appear in the recruit's Interaction Timeline within seconds, color-flagged
   blue (SMS). If it lands unlinked, double-check both numbers are E.164 and match the recruit
   record.
