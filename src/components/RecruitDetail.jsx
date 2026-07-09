import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { bmi, bmiCategory, formatHeight, stepAverage } from '../lib/metrics'
import { eligibilityEstimate, eligibilityDisplay } from '../lib/eligibility'
import { POSITION_SCHEMAS } from '../data/positionSchemas'
import InteractionTimeline from './InteractionTimeline'
import EmailComposer from './EmailComposer'
import CollegeTargets from './CollegeTargets'

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-jets-border bg-jets-surface p-3 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className="text-lg font-semibold text-jets-text">{value ?? '—'}</p>
    </div>
  )
}

// Manual call logger — inserts a 'call' interaction directly (coach is authenticated).
function CallLogger({ recruit, onLogged }) {
  const [notes, setNotes] = useState('')
  const [minutes, setMinutes] = useState('')
  const [busy, setBusy] = useState(false)

  async function logCall(e) {
    e.preventDefault()
    setBusy(true)
    await supabase.from('interaction_logs').insert({
      recruit_id: recruit.id,
      channel: 'call',
      direction: 'outbound',
      sender: 'coach',
      recipient: recruit.phone_number ?? recruit.first_name,
      body: notes,
      duration_seconds: Math.round((Number(minutes) || 0) * 60),
    })
    setNotes('')
    setMinutes('')
    setBusy(false)
    onLogged?.()
  }

  return (
    <form onSubmit={logCall} className="space-y-2 rounded-lg border border-jets-border bg-jets-surface p-4">
      <p className="text-sm font-medium text-gray-300">Log a Call</p>
      <textarea
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Call notes…"
        className="w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
      />
      <div className="flex items-center gap-3">
        <input
          type="number"
          min="0"
          step="1"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="Minutes"
          className="w-28 rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-sm text-jets-text placeholder-gray-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-channel-call px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy ? 'Logging…' : 'Log Call'}
        </button>
      </div>
    </form>
  )
}

export default function RecruitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [recruit, setRecruit] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('recruits')
        .select('*')
        .eq('id', id)
        .single()
      if (!active) return
      if (error) setError(error.message)
      else setRecruit(data)
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [id])

  const bumpTimeline = () => setRefreshKey((k) => k + 1)

  if (loading) return <p className="text-gray-400">Loading…</p>
  if (error) return <p className="text-red-400">{error}</p>
  if (!recruit) return <p className="text-gray-400">Recruit not found.</p>

  const bmiValue = bmi(recruit.weight_lbs, recruit.height_inches)
  const step = stepAverage(recruit)
  const eligibilityResult = eligibilityEstimate(recruit)
  const eligibility = eligibilityDisplay(eligibilityResult)
  const schema = POSITION_SCHEMAS[recruit.position_primary]
  const stats = recruit.position_specific_stats ?? {}

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-jets-text">
            {recruit.first_name} {recruit.last_name}
          </h2>
          <p className="text-gray-400">
            {recruit.position_primary}
            {recruit.position_secondary ? ` / ${recruit.position_secondary}` : ''} ·{' '}
            {recruit.high_school} · Class of {recruit.class_year}
          </p>
        </div>
        <Link
          to={`/recruits/${recruit.id}/edit`}
          className="rounded-md border border-jets-teal px-4 py-2 text-sm font-medium text-jets-teal hover:bg-jets-teal/10"
        >
          Edit
        </Link>
      </div>

      {/* Physical + derived indicators */}
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Kinanthropometrics
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Height" value={formatHeight(recruit.height_inches)} />
          <Stat label="Weight" value={recruit.weight_lbs ? `${recruit.weight_lbs} lbs` : null} />
          <Stat
            label="BMI"
            value={bmiValue != null ? `${bmiValue} (${bmiCategory(bmiValue)})` : null}
          />
          <Stat label="Wingspan" value={recruit.wingspan_inches ? `${recruit.wingspan_inches}"` : null} />
        </div>
      </section>

      {/* Combine */}
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Combine{' '}
          {recruit.is_physically_verified ? (
            <span className="ml-2 rounded bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
              Verified
            </span>
          ) : (
            <span className="ml-2 rounded bg-gray-500/20 px-2 py-0.5 text-xs text-gray-300">
              Self-Reported
            </span>
          )}
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat
            label={`40 yd ${recruit.is_forty_laser ? '(Laser)' : '(Hand)'}`}
            value={recruit.forty_yard_dash}
          />
          <Stat label="5-10-5 Shuttle" value={recruit.shuttle_run_5_10_5} />
          <Stat label="3-Cone" value={recruit.three_cone_l_drill} />
          <Stat label="Vertical" value={recruit.vertical_jump_inches ? `${recruit.vertical_jump_inches}"` : null} />
          <Stat label="Broad" value={recruit.broad_jump_inches ? `${recruit.broad_jump_inches}"` : null} />
          <Stat label="Bench @225" value={recruit.bench_press_reps_225} />
          <Stat label="Squat" value={recruit.squat_lbs ? `${recruit.squat_lbs} lbs` : null} />
          <Stat label="Power Clean" value={recruit.power_clean_lbs ? `${recruit.power_clean_lbs} lbs` : null} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {recruit.physical_exam_cleared ? (
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
              Physical ✓
            </span>
          ) : (
            <span className="rounded bg-gray-500/20 px-2 py-0.5 text-xs text-gray-300">
              Physical: pending
            </span>
          )}
          {recruit.medical_waiver_signed ? (
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
              Medical Waiver ✓
            </span>
          ) : (
            <span className="rounded bg-gray-500/20 px-2 py-0.5 text-xs text-gray-300">
              Medical Waiver: pending
            </span>
          )}
        </div>
      </section>

      {/* Academics */}
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Academics
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="GPA (Cumulative)" value={recruit.gpa_cumulative} />
          <Stat label="GPA (NCAA Core)" value={recruit.gpa_ncaa_core} />
          <Stat label="ACT" value={recruit.act_composite} />
          <Stat label="SAT" value={recruit.sat_total} />
          <Stat label="Eligibility ID" value={recruit.ncaa_eligibility_id} />
          <Stat label="Class Rank %ile" value={recruit.class_rank_percentile} />
          <Stat label="Dual-Enrollment Credits" value={recruit.dual_enrollment_credits} />
        </div>

        <div className="mt-4 rounded-lg border border-jets-border bg-jets-surface p-3 shadow-sm">
          <p className="mb-2 text-xs uppercase tracking-wide text-gray-400">Eligibility Estimate</p>
          <span className={`inline-block rounded px-2 py-1 text-sm font-medium ${eligibility.badgeClass}`}>
            {eligibility.label}
          </span>
          <p className="mt-2 text-sm text-gray-300">{eligibility.explanation}</p>
          <p className="mt-2 text-xs italic text-gray-500">
            Informational estimate, not an official eligibility determination.
          </p>
        </div>
      </section>

      {/* S.T.E.P. */}
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
          S.T.E.P. Scouting Grades {step != null && <span className="text-gray-400">· avg {step}</span>}
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Substance" value={recruit.step_substance_grade} />
          <Stat label="Technique" value={recruit.step_technique_grade} />
          <Stat label="Execution" value={recruit.step_execution_grade} />
          <Stat label="Presence" value={recruit.step_presence_grade} />
        </div>
        {recruit.scouting_notes && (
          <p className="mt-3 whitespace-pre-wrap rounded-lg border border-jets-border bg-jets-surface p-3 text-sm text-gray-300 shadow-sm">
            {recruit.scouting_notes}
          </p>
        )}
      </section>

      {/* Position-specific JSONB */}
      {schema && Object.keys(stats).length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
            {schema.label} Metrics
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {schema.fields.map((f) => (
              <Stat key={f.key} label={f.label} value={stats[f.key] || null} />
            ))}
          </div>
        </section>
      )}

      {/* Media links */}
      {(recruit.hudl_profile_url || recruit.scouting_video_link || recruit.twitter_x_handle || recruit.instagram_handle) && (
        <section className="flex flex-wrap gap-3 text-sm">
          {recruit.hudl_profile_url && (
            <a href={recruit.hudl_profile_url} target="_blank" rel="noreferrer" className="text-jets-teal underline">
              Hudl
            </a>
          )}
          {recruit.scouting_video_link && (
            <a href={recruit.scouting_video_link} target="_blank" rel="noreferrer" className="text-jets-teal underline">
              Highlight Video
            </a>
          )}
          {recruit.twitter_x_handle && <span className="text-gray-400">𝕏 {recruit.twitter_x_handle}</span>}
          {recruit.instagram_handle && <span className="text-gray-400">IG {recruit.instagram_handle}</span>}
        </section>
      )}

      {/* College Interest */}
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
          College Interest
        </h3>
        <CollegeTargets recruitId={recruit.id} />
      </section>

      {/* Communications */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
            Outreach
          </h3>
          <EmailComposer recruit={recruit} onSent={bumpTimeline} />
          <CallLogger recruit={recruit} onLogged={bumpTimeline} />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
            Interaction Timeline
          </h3>
          <InteractionTimeline recruitId={recruit.id} refreshKey={refreshKey} />
        </div>
      </section>

      <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-jets-teal hover:underline">
        ← Back to directory
      </button>
    </div>
  )
}
