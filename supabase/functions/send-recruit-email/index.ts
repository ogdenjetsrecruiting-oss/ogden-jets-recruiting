// send-recruit-email
// Relays an outbound recruiting email through the Gmail SMTP server (STARTTLS on 587)
// using an App-Specific Password, then logs the interaction into Postgres.
//
// Uses denomailer (Deno-native SMTP) rather than npm:nodemailer for reliability on the
// Supabase Edge (Deno) runtime.
//
// Required Supabase function secrets:
//   GMAIL_USER                 e.g. ogden_jets_recruiting@gmail.com
//   GMAIL_APP_PASSWORD         16-character Google App Password (no spaces)
//   SUPABASE_URL               (injected automatically by Supabase)
//   SUPABASE_SERVICE_ROLE_KEY  (injected automatically by Supabase)

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { SMTPClient } from 'https://deno.land/x/denomailer@1.6.0/mod.ts'
import { corsHeaders, jsonResponse, insertInteractionLog } from '../_shared/cors.ts'

interface EmailRequest {
  to: string
  subject: string
  bodyHtml: string
  recruitId?: string | null
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const { to, subject, bodyHtml, recruitId } = (await req.json()) as EmailRequest

    if (!to || !subject || !bodyHtml) {
      return jsonResponse({ error: 'Missing required fields: to, subject, bodyHtml' }, 400)
    }

    const gmailUser = Deno.env.get('GMAIL_USER')!
    const gmailPass = Deno.env.get('GMAIL_APP_PASSWORD')!

    // 1. Fire email through Gmail SMTP (STARTTLS, port 587).
    const client = new SMTPClient({
      connection: {
        hostname: 'smtp.gmail.com',
        port: 587,
        tls: false, // STARTTLS upgrade negotiated on the plaintext 587 connection
        auth: {
          username: gmailUser,
          password: gmailPass,
        },
      },
    })

    await client.send({
      from: `Ogden Jets Football <${gmailUser}>`,
      to,
      subject,
      html: bodyHtml,
    })
    await client.close()

    // 2. Log interaction into Postgres via the service-role key (bypasses RLS).
    const logRes = await insertInteractionLog({
      recruit_id: recruitId ?? null,
      channel: 'email',
      direction: 'outbound',
      sender: gmailUser,
      recipient: to,
      subject,
      body: bodyHtml,
    })

    if (!logRes.ok) {
      console.error('Email delivered, but database logging failed:', await logRes.text())
    }

    return jsonResponse({ success: true, logged: logRes.ok })
  } catch (err) {
    console.error('send-recruit-email error:', err)
    return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 400)
  }
})
