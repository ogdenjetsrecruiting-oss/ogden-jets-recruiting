import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// Channel color flags (also defined in tailwind.config.js as channel.*).
const CHANNEL_META = {
  sms: { label: 'SMS', dot: 'bg-channel-sms', badge: 'bg-blue-500/20 text-blue-300' },
  email: { label: 'Email', dot: 'bg-channel-email', badge: 'bg-violet-500/20 text-violet-300' },
  call: { label: 'Call', dot: 'bg-channel-call', badge: 'bg-emerald-500/20 text-emerald-300' },
}

function formatWhen(ts) {
  if (!ts) return ''
  try {
    return new Date(ts).toLocaleString()
  } catch {
    return ts
  }
}

export default function InteractionTimeline({ recruitId, refreshKey }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('interaction_logs')
        .select('*')
        .eq('recruit_id', recruitId)
        .order('logged_at', { ascending: false })
      if (!active) return
      setLogs(data ?? [])
      setLoading(false)
    }
    if (recruitId) load()
    return () => {
      active = false
    }
  }, [recruitId, refreshKey])

  if (loading) return <p className="text-sm text-gray-400">Loading interactions…</p>
  if (logs.length === 0)
    return <p className="text-sm text-gray-400">No logged interactions yet.</p>

  return (
    <ol className="space-y-3">
      {logs.map((log) => {
        const meta = CHANNEL_META[log.channel] ?? CHANNEL_META.call
        return (
          <li key={log.id} className="flex gap-3">
            <span className={`mt-1.5 h-3 w-3 flex-shrink-0 rounded-full ${meta.dot}`} />
            <div className="flex-1 rounded-lg border border-jets-border bg-jets-surface p-3 shadow-sm">
              <div className="mb-1 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${meta.badge}`}
                  >
                    {meta.label}
                  </span>
                  <span className="text-xs uppercase tracking-wide text-gray-400">
                    {log.direction}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{formatWhen(log.logged_at)}</span>
              </div>
              {log.subject && (
                <p className="text-sm font-medium text-jets-text">{log.subject}</p>
              )}
              {log.body && (
                <p className="whitespace-pre-wrap text-sm text-gray-300">{log.body}</p>
              )}
              {log.channel === 'call' && log.duration_seconds > 0 && (
                <p className="mt-1 text-xs text-gray-400">
                  Duration: {Math.round(log.duration_seconds / 60)} min
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
