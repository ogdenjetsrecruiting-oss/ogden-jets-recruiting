import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// Interest-status tint map, consistent with the STATUS_COLORS pattern in lib/constants.js —
// tinted (/20) backgrounds with bright text so badges stay legible on the dark theme.
const INTEREST_STATUS_OPTIONS = [
  'Watching',
  'Contacted',
  'Interested',
  'Offered',
  'Visited',
  'Committed',
  'Declined',
]

const INTEREST_STATUS_COLORS = {
  Watching: 'bg-slate-500/20 text-slate-300',
  Contacted: 'bg-blue-500/20 text-blue-300',
  Interested: 'bg-cyan-500/20 text-cyan-300',
  Offered: 'bg-amber-500/20 text-amber-300',
  Visited: 'bg-purple-500/20 text-purple-300',
  Committed: 'bg-green-500/20 text-green-300',
  Declined: 'bg-red-500/20 text-red-300',
}

const LEVEL_OPTIONS = ['NCAA DI', 'NCAA DII', 'NCAA DIII', 'NJCAA', 'NAIA', 'Other']

const inputClass =
  'w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal'

const EMPTY_FORM = {
  college_name: '',
  level: '',
  coach_name: '',
  coach_email: '',
  coach_phone: '',
  interest_status: 'Watching',
  last_contact_date: '',
  notes: '',
}

// Sort by last_contact_date desc, with nulls last (Postgres nullsFirst: false does this
// server-side already, but we re-sort locally too since edits/adds happen in-session).
function sortTargets(list) {
  return [...list].sort((a, b) => {
    if (!a.last_contact_date && !b.last_contact_date) return 0
    if (!a.last_contact_date) return 1
    if (!b.last_contact_date) return -1
    return a.last_contact_date < b.last_contact_date ? 1 : -1
  })
}

function AddTargetForm({ recruitId, onAdded }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!form.college_name.trim()) {
      setFormError('College name is required.')
      return
    }
    setBusy(true)
    const { data, error } = await supabase
      .from('college_targets')
      .insert({
        recruit_id: recruitId,
        college_name: form.college_name.trim(),
        level: form.level || null,
        coach_name: form.coach_name.trim() || null,
        coach_email: form.coach_email.trim() || null,
        coach_phone: form.coach_phone.trim() || null,
        interest_status: form.interest_status,
        last_contact_date: form.last_contact_date || null,
        notes: form.notes.trim() || null,
      })
      .select()
      .single()
    setBusy(false)
    if (error) {
      setFormError(error.message)
      return
    }
    setForm(EMPTY_FORM)
    onAdded(data)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-lg border border-jets-border bg-jets-surface p-4"
    >
      <p className="text-sm font-medium text-gray-300">Add a College Target</p>

      {formError && (
        <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {formError}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="college_name" className="mb-1 block text-xs text-gray-400">
            College name *
          </label>
          <input
            id="college_name"
            type="text"
            required
            value={form.college_name}
            onChange={(e) => update('college_name', e.target.value)}
            placeholder="e.g. Weber State University"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="level" className="mb-1 block text-xs text-gray-400">
            Level
          </label>
          <select
            id="level"
            value={form.level}
            onChange={(e) => update('level', e.target.value)}
            className={inputClass}
          >
            <option value="">Select level…</option>
            {LEVEL_OPTIONS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="interest_status" className="mb-1 block text-xs text-gray-400">
            Interest status
          </label>
          <select
            id="interest_status"
            value={form.interest_status}
            onChange={(e) => update('interest_status', e.target.value)}
            className={inputClass}
          >
            {INTEREST_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="coach_name" className="mb-1 block text-xs text-gray-400">
            Coach name
          </label>
          <input
            id="coach_name"
            type="text"
            value={form.coach_name}
            onChange={(e) => update('coach_name', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="last_contact_date" className="mb-1 block text-xs text-gray-400">
            Last contact date
          </label>
          <input
            id="last_contact_date"
            type="date"
            value={form.last_contact_date}
            onChange={(e) => update('last_contact_date', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="coach_email" className="mb-1 block text-xs text-gray-400">
            Coach email
          </label>
          <input
            id="coach_email"
            type="email"
            value={form.coach_email}
            onChange={(e) => update('coach_email', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="coach_phone" className="mb-1 block text-xs text-gray-400">
            Coach phone
          </label>
          <input
            id="coach_phone"
            type="tel"
            value={form.coach_phone}
            onChange={(e) => update('coach_phone', e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="notes" className="mb-1 block text-xs text-gray-400">
            Notes
          </label>
          <textarea
            id="notes"
            rows={2}
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="Interest notes…"
            className={inputClass}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-jets-teal px-4 py-2 text-sm font-semibold text-jets-navy hover:opacity-90 disabled:opacity-60"
      >
        {busy ? 'Adding…' : 'Add Target'}
      </button>
    </form>
  )
}

function TargetRow({ target, onUpdated, onDeleted }) {
  const [status, setStatus] = useState(target.interest_status ?? 'Watching')
  const [lastContact, setLastContact] = useState(target.last_contact_date ?? '')
  const [busy, setBusy] = useState(false)
  const [rowError, setRowError] = useState('')

  const dirty = status !== (target.interest_status ?? 'Watching') || lastContact !== (target.last_contact_date ?? '')

  async function handleSave() {
    setBusy(true)
    setRowError('')
    const { data, error } = await supabase
      .from('college_targets')
      .update({
        interest_status: status,
        last_contact_date: lastContact || null,
      })
      .eq('id', target.id)
      .select()
      .single()
    setBusy(false)
    if (error) {
      setRowError(error.message)
      return
    }
    onUpdated(data)
  }

  async function handleDelete() {
    if (!window.confirm(`Remove ${target.college_name} from this recruit's target list?`)) return
    setBusy(true)
    setRowError('')
    const { error } = await supabase.from('college_targets').delete().eq('id', target.id)
    setBusy(false)
    if (error) {
      setRowError(error.message)
      return
    }
    onDeleted(target.id)
  }

  const badgeClass = INTEREST_STATUS_COLORS[target.interest_status] ?? 'bg-gray-500/20 text-gray-300'

  return (
    <li className="space-y-3 rounded-lg border border-jets-border bg-jets-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-jets-text">{target.college_name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {target.level && (
              <span className="rounded bg-gray-500/20 px-2 py-0.5 text-xs text-gray-300">
                {target.level}
              </span>
            )}
            <span className={`rounded px-2 py-0.5 text-xs font-medium ${badgeClass}`}>
              {target.interest_status}
            </span>
          </div>
        </div>
        <button
          onClick={handleDelete}
          disabled={busy}
          className="text-xs text-red-400 hover:text-red-300 hover:underline disabled:opacity-60"
        >
          Delete
        </button>
      </div>

      {(target.coach_name || target.coach_email || target.coach_phone) && (
        <p className="text-sm text-gray-300">
          {target.coach_name && <span>{target.coach_name}</span>}
          {target.coach_email && <span className="text-gray-400"> · {target.coach_email}</span>}
          {target.coach_phone && <span className="text-gray-400"> · {target.coach_phone}</span>}
        </p>
      )}

      {target.notes && (
        <p className="whitespace-pre-wrap text-sm text-gray-400">{target.notes}</p>
      )}

      {rowError && (
        <div className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{rowError}</div>
      )}

      <div className="flex flex-wrap items-end gap-3 border-t border-jets-border pt-3">
        <div>
          <label className="mb-1 block text-xs text-gray-400" htmlFor={`status-${target.id}`}>
            Status
          </label>
          <select
            id={`status-${target.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${inputClass} w-40`}
          >
            {INTEREST_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-400" htmlFor={`lastcontact-${target.id}`}>
            Last contact
          </label>
          <input
            id={`lastcontact-${target.id}`}
            type="date"
            value={lastContact}
            onChange={(e) => setLastContact(e.target.value)}
            className={`${inputClass} w-40`}
          />
        </div>
        <button
          onClick={handleSave}
          disabled={busy || !dirty}
          className="rounded-md bg-jets-teal px-3 py-2 text-sm font-semibold text-jets-navy hover:opacity-90 disabled:opacity-40"
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
    </li>
  )
}

export default function CollegeTargets({ recruitId }) {
  const [targets, setTargets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      const { data, error } = await supabase
        .from('college_targets')
        .select('*')
        .eq('recruit_id', recruitId)
        .order('last_contact_date', { ascending: false, nullsFirst: false })
      if (!active) return
      if (error) setError(error.message)
      else setTargets(sortTargets(data ?? []))
      setLoading(false)
    }
    if (recruitId) load()
    return () => {
      active = false
    }
  }, [recruitId])

  function handleAdded(newTarget) {
    setTargets((prev) => sortTargets([newTarget, ...prev]))
  }

  function handleUpdated(updated) {
    setTargets((prev) => sortTargets(prev.map((t) => (t.id === updated.id ? updated : t))))
  }

  function handleDeleted(id) {
    setTargets((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="space-y-4">
      <AddTargetForm recruitId={recruitId} onAdded={handleAdded} />

      {loading ? (
        <p className="text-sm text-gray-400">Loading college targets…</p>
      ) : error ? (
        <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
          Could not load college targets: {error}
        </div>
      ) : targets.length === 0 ? (
        <p className="text-sm text-gray-400">No college interest logged yet.</p>
      ) : (
        <ul className="space-y-3">
          {targets.map((t) => (
            <TargetRow key={t.id} target={t} onUpdated={handleUpdated} onDeleted={handleDeleted} />
          ))}
        </ul>
      )}
    </div>
  )
}
