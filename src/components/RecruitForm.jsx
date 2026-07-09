import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { toE164US } from '../lib/metrics'
import { POSITION_SCHEMAS, POSITION_SCHEMA_KEYS, emptyStatsFor } from '../data/positionSchemas'

const STATUS_OPTIONS = ['Prospect', 'Evaluation', 'Offered', 'Committed', 'Cold']
const CATEGORY_OPTIONS = ['Offense', 'Defense', 'Specialists']

// Scalar field groups rendered generically. `position_primary` and the JSONB block are
// handled separately below.
const FIELD_GROUPS = [
  {
    title: 'Identification',
    fields: [
      { key: 'first_name', label: 'First Name', type: 'text', required: true },
      { key: 'last_name', label: 'Last Name', type: 'text', required: true },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone_number', label: 'Phone', type: 'tel' },
      { key: 'parent_phone', label: 'Parent Phone', type: 'tel' },
      { key: 'high_school', label: 'High School', type: 'text', required: true },
      { key: 'state', label: 'State', type: 'text' },
      { key: 'class_year', label: 'Class Year', type: 'number', required: true },
    ],
  },
  {
    title: 'Kinanthropometrics',
    fields: [
      { key: 'height_inches', label: 'Height (in)', type: 'number', required: true, step: '0.1' },
      { key: 'weight_lbs', label: 'Weight (lbs)', type: 'number', required: true },
      { key: 'wingspan_inches', label: 'Wingspan (in)', type: 'number', step: '0.1' },
      { key: 'arm_length_inches', label: 'Arm Length (in)', type: 'number', step: '0.1' },
      { key: 'hand_size_inches', label: 'Hand Size (in)', type: 'number', step: '0.1' },
    ],
  },
  {
    title: 'Combine',
    fields: [
      { key: 'forty_yard_dash', label: '40 yd', type: 'number', step: '0.01' },
      { key: 'shuttle_run_5_10_5', label: '5-10-5 Shuttle', type: 'number', step: '0.01' },
      { key: 'three_cone_l_drill', label: '3-Cone', type: 'number', step: '0.01' },
      { key: 'vertical_jump_inches', label: 'Vertical (in)', type: 'number', step: '0.1' },
      { key: 'broad_jump_inches', label: 'Broad (in)', type: 'number' },
      { key: 'bench_press_reps_225', label: 'Bench @225', type: 'number' },
      { key: 'squat_lbs', label: 'Squat (lbs)', type: 'number' },
      { key: 'power_clean_lbs', label: 'Power Clean (lbs)', type: 'number' },
    ],
  },
  {
    title: 'Academics',
    fields: [
      { key: 'gpa_cumulative', label: 'GPA (Cumulative)', type: 'number', required: true, step: '0.01' },
      { key: 'gpa_ncaa_core', label: 'GPA (NCAA Core)', type: 'number', step: '0.01' },
      { key: 'act_composite', label: 'ACT', type: 'number' },
      { key: 'sat_total', label: 'SAT', type: 'number' },
      { key: 'ncaa_eligibility_id', label: 'NCAA Eligibility ID', type: 'text' },
      { key: 'class_rank_percentile', label: 'Class Rank %ile (lower = better)', type: 'number', step: '0.1' },
      { key: 'dual_enrollment_credits', label: 'Dual-Enrollment Credits', type: 'number' },
    ],
  },
  {
    title: 'S.T.E.P. Grades (1.0–10.0)',
    fields: [
      { key: 'step_substance_grade', label: 'Substance', type: 'number', step: '0.1' },
      { key: 'step_technique_grade', label: 'Technique', type: 'number', step: '0.1' },
      { key: 'step_execution_grade', label: 'Execution', type: 'number', step: '0.1' },
      { key: 'step_presence_grade', label: 'Presence', type: 'number', step: '0.1' },
    ],
  },
  {
    title: 'Media',
    fields: [
      { key: 'hudl_profile_url', label: 'Hudl URL', type: 'url' },
      { key: 'scouting_video_link', label: 'Highlight Video', type: 'url' },
      { key: 'twitter_x_handle', label: 'X / Twitter', type: 'text' },
      { key: 'instagram_handle', label: 'Instagram', type: 'text' },
    ],
  },
]

// Numeric column names — converted from '' to null and to Number on submit.
const NUMERIC_KEYS = new Set(
  FIELD_GROUPS.flatMap((g) => g.fields)
    .filter((f) => f.type === 'number')
    .map((f) => f.key)
)

const EMPTY = {
  state: 'UT',
  recruiting_status: 'Prospect',
  position_category: 'Offense',
  position_primary: 'QB',
  is_physically_verified: false,
  is_forty_laser: false,
  physical_exam_cleared: false,
  medical_waiver_signed: false,
  position_specific_stats: emptyStatsFor('QB'),
}

function Input({ field, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-300">
        {field.label}
        {field.required && <span className="text-red-400"> *</span>}
      </span>
      <input
        type={field.type}
        step={field.step}
        required={field.required}
        value={value ?? ''}
        onChange={(e) => onChange(field.key, e.target.value)}
        className="w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
      />
    </label>
  )
}

export default function RecruitForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    let active = true
    async function load() {
      const { data, error } = await supabase.from('recruits').select('*').eq('id', id).single()
      if (!active) return
      if (error) setError(error.message)
      else setForm({ ...EMPTY, ...data, position_specific_stats: data.position_specific_stats ?? {} })
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [id, isEdit])

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  // Changing the primary position swaps the JSONB template (preserving overlapping keys).
  function setPosition(pos) {
    setForm((f) => {
      const template = emptyStatsFor(pos)
      const merged = { ...template }
      for (const k of Object.keys(template)) {
        if (f.position_specific_stats?.[k] != null) merged[k] = f.position_specific_stats[k]
      }
      return { ...f, position_primary: pos, position_specific_stats: merged }
    })
  }

  function setStat(key, value) {
    setForm((f) => ({
      ...f,
      position_specific_stats: { ...f.position_specific_stats, [key]: value },
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    // Build payload: coerce numerics, blank -> null, normalize phones to E.164.
    const payload = { ...form }
    for (const key of NUMERIC_KEYS) {
      payload[key] = payload[key] === '' || payload[key] == null ? null : Number(payload[key])
    }
    payload.phone_number = form.phone_number ? toE164US(form.phone_number) : null
    payload.parent_phone = form.parent_phone ? toE164US(form.parent_phone) : null
    payload.email = form.email || null

    const { data, error } = isEdit
      ? await supabase.from('recruits').update(payload).eq('id', id).select('id').single()
      : await supabase.from('recruits').insert(payload).select('id').single()

    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate(`/recruits/${data.id}`)
  }

  if (loading) return <p className="text-gray-400">Loading…</p>

  const schema = POSITION_SCHEMAS[form.position_primary]
  const selectClass =
    'w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-xl font-semibold text-jets-text">
        {isEdit ? 'Edit Recruit' : 'Add Recruit'}
      </h2>

      {error && (
        <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</div>
      )}

      {/* Position + status selects */}
      <section className="rounded-lg border border-jets-border bg-jets-surface p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Classification
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-300">Category</span>
            <select
              value={form.position_category}
              onChange={(e) => setField('position_category', e.target.value)}
              className={selectClass}
            >
              {CATEGORY_OPTIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-300">Primary Position</span>
            <select
              value={form.position_primary}
              onChange={(e) => setPosition(e.target.value)}
              className={selectClass}
            >
              {POSITION_SCHEMA_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k} — {POSITION_SCHEMAS[k].label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-300">Secondary</span>
            <input
              type="text"
              value={form.position_secondary ?? ''}
              onChange={(e) => setField('position_secondary', e.target.value)}
              className={selectClass}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-300">Status</span>
            <select
              value={form.recruiting_status}
              onChange={(e) => setField('recruiting_status', e.target.value)}
              className={selectClass}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-3 flex gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.is_physically_verified}
              onChange={(e) => setField('is_physically_verified', e.target.checked)}
            />
            Physically Verified
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.is_forty_laser}
              onChange={(e) => setField('is_forty_laser', e.target.checked)}
            />
            40 is Laser-Timed
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.physical_exam_cleared}
              onChange={(e) => setField('physical_exam_cleared', e.target.checked)}
            />
            Physical Exam Cleared
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.medical_waiver_signed}
              onChange={(e) => setField('medical_waiver_signed', e.target.checked)}
            />
            Medical Waiver Signed
          </label>
        </div>
      </section>

      {/* Generic scalar groups */}
      {FIELD_GROUPS.map((group) => (
        <section key={group.title} className="rounded-lg border border-jets-border bg-jets-surface p-4">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            {group.title}
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {group.fields.map((f) => (
              <Input key={f.key} field={f} value={form[f.key]} onChange={setField} />
            ))}
          </div>
        </section>
      ))}

      {/* Scouting notes */}
      <section className="rounded-lg border border-jets-border bg-jets-surface p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Scouting Notes
        </h3>
        <textarea
          rows={4}
          value={form.scouting_notes ?? ''}
          onChange={(e) => setField('scouting_notes', e.target.value)}
          className={selectClass}
        />
      </section>

      {/* Position-specific JSONB */}
      {schema && (
        <section className="rounded-lg border border-jets-border bg-jets-surface p-4">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            {schema.label} Metrics
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {schema.fields.map((f) => (
              <label key={f.key} className="block">
                <span className="mb-1 block text-xs font-medium text-gray-300">{f.label}</span>
                {f.type === 'select' ? (
                  <select
                    value={form.position_specific_stats?.[f.key] ?? ''}
                    onChange={(e) => setStat(f.key, e.target.value)}
                    className={selectClass}
                  >
                    <option value="">—</option>
                    {f.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={f.type}
                    value={form.position_specific_stats?.[f.key] ?? ''}
                    onChange={(e) => setStat(f.key, e.target.value)}
                    className={selectClass}
                  />
                )}
              </label>
            ))}
          </div>
        </section>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-jets-teal px-6 py-2 font-semibold text-jets-navy hover:opacity-90 disabled:opacity-60"
        >
          {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Recruit'}
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-md border border-jets-border px-6 py-2 text-gray-300 hover:bg-jets-navy"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
