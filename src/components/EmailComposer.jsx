import { useState } from 'react'
import { supabase, sendEmailFunctionUrl } from '../lib/supabaseClient'

// Composes and sends a recruiting email via the send-recruit-email Edge Function.
// The function delivers through Gmail SMTP and logs the interaction; on success we ask
// the parent to refresh the timeline.
export default function EmailComposer({ recruit, onSent }) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [status, setStatus] = useState(null) // null | 'sending' | 'sent' | error string
  const [open, setOpen] = useState(false)

  async function handleSend(e) {
    e.preventDefault()
    setStatus('sending')
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      const res = await fetch(sendEmailFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token ?? ''}`,
        },
        body: JSON.stringify({
          to: recruit.email,
          subject,
          // Minimal HTML wrapper around the plain-text body.
          bodyHtml: `<div>${body.replace(/\n/g, '<br/>')}</div>`,
          recruitId: recruit.id,
        }),
      })

      if (!res.ok) {
        const detail = await res.json().catch(() => ({}))
        throw new Error(detail.error || `Request failed (${res.status})`)
      }

      setStatus('sent')
      setSubject('')
      setBody('')
      onSent?.()
    } catch (err) {
      setStatus(err.message)
    }
  }

  if (!recruit.email) {
    return (
      <p className="text-sm text-gray-500">No email on file — add one to send messages.</p>
    )
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-channel-email px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        Compose Email
      </button>
    )
  }

  return (
    <form onSubmit={handleSend} className="space-y-3 rounded-lg border border-jets-border bg-jets-surface p-4">
      <p className="text-sm text-gray-400">
        To: <span className="font-medium text-gray-300">{recruit.email}</span>
      </p>
      <input
        type="text"
        required
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject"
        className="w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
      />
      <textarea
        required
        rows={6}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Message…"
        className="w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="rounded-md bg-jets-teal px-4 py-2 text-sm font-semibold text-jets-navy hover:opacity-90 disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-gray-400 hover:underline"
        >
          Cancel
        </button>
        {status === 'sent' && <span className="text-sm text-emerald-400">Sent ✓</span>}
        {status && status !== 'sending' && status !== 'sent' && (
          <span className="text-sm text-red-400">{status}</span>
        )}
      </div>
    </form>
  )
}
