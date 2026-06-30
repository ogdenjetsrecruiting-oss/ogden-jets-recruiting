// ingest-sms
// Receives native SMS events captured on the coach's Android device by MacroDroid and
// writes them into interaction_logs. The Postgres BEFORE INSERT trigger
// (link_recruit_by_phone) auto-links the row to a recruit by phone number.
//
// Why this exists (correction to the original spec): the spec had MacroDroid POST directly
// to the REST endpoint with the public anon key, but the only RLS policy was TO authenticated
// -> every insert would be rejected. Instead, MacroDroid posts here with a shared secret, and
// this function inserts using the service-role key (which bypasses RLS). The service key is
// never placed on the device.
//
// Required Supabase function secrets:
//   SMS_INGEST_SECRET          shared secret MacroDroid sends in the `x-ingest-secret` header
//   SUPABASE_URL               (injected automatically)
//   SUPABASE_SERVICE_ROLE_KEY  (injected automatically)
//
// Expected request body (from MacroDroid):
//   {
//     "direction": "inbound" | "outbound",
//     "sender":    "+18015550199",   // for inbound, the recruit; for outbound, the coach
//     "recipient": "+18015550100",   // for outbound, the recruit; for inbound, the coach
//     "body":      "message text"
//   }

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { corsHeaders, jsonResponse, insertInteractionLog } from '../_shared/cors.ts'

interface SmsRequest {
  direction?: string
  sender?: string
  recipient?: string
  body?: string
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  // 1. Validate the shared secret.
  const expectedSecret = Deno.env.get('SMS_INGEST_SECRET')!
  const providedSecret = req.headers.get('x-ingest-secret')
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return jsonResponse({ error: 'Unauthorized' }, 401)
  }

  try {
    const { direction, sender, recipient, body } = (await req.json()) as SmsRequest

    if (direction !== 'inbound' && direction !== 'outbound') {
      return jsonResponse({ error: "direction must be 'inbound' or 'outbound'" }, 400)
    }
    if (!sender || !recipient) {
      return jsonResponse({ error: 'sender and recipient are required' }, 400)
    }

    // 2. Insert via service role. recruit_id is left null; the DB trigger links it.
    const logRes = await insertInteractionLog({
      channel: 'sms',
      direction,
      sender,
      recipient,
      body: body ?? '',
    })

    if (!logRes.ok) {
      const detail = await logRes.text()
      console.error('SMS log insert failed:', detail)
      return jsonResponse({ error: 'Insert failed', detail }, 502)
    }

    return jsonResponse({ success: true })
  } catch (err) {
    console.error('ingest-sms error:', err)
    return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 400)
  }
})
