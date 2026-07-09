import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { stepAverage } from '../lib/metrics'
import { STATUS_ORDER, STATUS_COLORS, STATUS_BAR } from '../lib/constants'

const CHANNEL_DOT = { sms: 'bg-channel-sms', email: 'bg-channel-email', call: 'bg-channel-call' }

function KpiCard({ label, value, sub, accent = 'text-jets-text' }) {
  return (
    <div className="rounded-xl border border-jets-border bg-jets-surface p-4 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${accent}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
    </div>
  )
}

// A labeled horizontal bar scaled against `max`.
function Bar({ label, count, max, barClass = 'bg-jets-teal', to }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0
  const labelEl = to ? (
    <Link to={to} className="hover:text-jets-teal hover:underline">
      {label}
    </Link>
  ) : (
    label
  )
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 flex-shrink-0 truncate text-gray-300">{labelEl}</span>
      <div className="h-4 flex-1 overflow-hidden rounded bg-jets-navy">
        <div className={`h-full ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 flex-shrink-0 text-right font-medium text-gray-300">{count}</span>
    </div>
  )
}

export default function Dashboard() {
  const [recruits, setRecruits] = useState([])
  const [activity, setActivity] = useState([])
  const [offeredOrCommittedTargets, setOfferedOrCommittedTargets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      const [recruitsRes, activityRes, collegeTargetsRes] = await Promise.all([
        supabase.from('recruits').select('*'),
        supabase
          .from('interaction_logs')
          .select('id, channel, direction, subject, body, logged_at, recruits(first_name, last_name)')
          .order('logged_at', { ascending: false })
          .limit(8),
        supabase
          .from('college_targets')
          .select('recruit_id')
          .in('interest_status', ['Offered', 'Committed']),
      ])
      if (!active) return
      if (recruitsRes.error) setError(recruitsRes.error.message)
      else setRecruits(recruitsRes.data ?? [])
      setActivity(activityRes.data ?? [])
      setOfferedOrCommittedTargets(collegeTargetsRes.data ?? [])
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [])

  // Distinct recruits with at least one college_targets row in Offered/Committed —
  // equivalent to SELECT count(distinct recruit_id) FROM college_targets
  // WHERE interest_status IN ('Offered','Committed').
  const collegeOffersOrCommits = useMemo(
    () => new Set(offeredOrCommittedTargets.map((t) => t.recruit_id)).size,
    [offeredOrCommittedTargets]
  )

  const stats = useMemo(() => {
    const total = recruits.length
    const byStatus = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]))
    const byClass = {}
    const byPosition = {}
    let verified = 0
    let stepSum = 0
    let stepN = 0

    for (const r of recruits) {
      if (byStatus[r.recruiting_status] != null) byStatus[r.recruiting_status] += 1
      byClass[r.class_year] = (byClass[r.class_year] ?? 0) + 1
      byPosition[r.position_primary] = (byPosition[r.position_primary] ?? 0) + 1
      if (r.is_physically_verified) verified += 1
      const s = stepAverage(r)
      if (s != null) {
        stepSum += s
        stepN += 1
      }
    }

    const fastest = recruits
      .filter((r) => r.is_forty_laser && r.forty_yard_dash)
      .sort((a, b) => a.forty_yard_dash - b.forty_yard_dash)
      .slice(0, 5)

    const topStep = recruits
      .map((r) => ({ r, step: stepAverage(r) }))
      .filter((x) => x.step != null)
      .sort((a, b) => b.step - a.step)
      .slice(0, 5)

    return {
      total,
      byStatus,
      byClass,
      byPosition,
      verified,
      verifiedPct: total ? Math.round((verified / total) * 100) : 0,
      avgStep: stepN ? Math.round((stepSum / stepN) * 10) / 10 : null,
      committed: byStatus.Committed ?? 0,
      offered: byStatus.Offered ?? 0,
      fastest,
      topStep,
    }
  }, [recruits])

  if (loading) return <p className="text-gray-400">Loading dashboard…</p>
  if (error)
    return (
      <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
        Could not load data: {error}
      </div>
    )

  const maxStatus = Math.max(1, ...Object.values(stats.byStatus))
  const classYears = Object.keys(stats.byClass).sort()
  const maxClass = Math.max(1, ...Object.values(stats.byClass))
  const positions = Object.entries(stats.byPosition).sort((a, b) => b[1] - a[1])
  const maxPos = Math.max(1, ...positions.map(([, c]) => c))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-jets-text">Recruiting Dashboard</h2>
        <Link
          to="/recruits/new"
          className="rounded-md bg-jets-teal px-4 py-2 text-sm font-semibold text-jets-navy hover:opacity-90"
        >
          + Add Recruit
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total Recruits" value={stats.total} />
        <KpiCard label="Offered" value={stats.offered} accent="text-amber-400" />
        <KpiCard label="Committed" value={stats.committed} accent="text-jets-teal" />
        <KpiCard
          label="Combine Verified"
          value={`${stats.verifiedPct}%`}
          sub={`${stats.verified} of ${stats.total}`}
        />
        <KpiCard
          label="College Offers/Commits"
          value={collegeOffersOrCommits}
          sub="Recruits with an Offered or Committed college target"
          accent="text-jets-teal"
        />
      </div>

      {/* Pipeline funnel */}
      <section className="rounded-xl border border-jets-border bg-jets-surface p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Pipeline Funnel
        </h3>
        <div className="space-y-2">
          {STATUS_ORDER.map((s) => (
            <Bar
              key={s}
              label={s}
              count={stats.byStatus[s]}
              max={maxStatus}
              barClass={STATUS_BAR[s]}
              to={`/directory?status=${encodeURIComponent(s)}`}
            />
          ))}
        </div>
      </section>

      {/* Class year + position breakdowns */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-jets-border bg-jets-surface p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400">
            By Class Year
          </h3>
          <div className="space-y-2">
            {classYears.length === 0 ? (
              <p className="text-sm text-gray-400">No data.</p>
            ) : (
              classYears.map((y) => (
                <Bar key={y} label={`Class of ${y}`} count={stats.byClass[y]} max={maxClass} barClass="bg-jets-teal/60" />
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-jets-border bg-jets-surface p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400">
            By Position
          </h3>
          <div className="space-y-2">
            {positions.length === 0 ? (
              <p className="text-sm text-gray-400">No data.</p>
            ) : (
              positions.map(([pos, count]) => (
                <Bar key={pos} label={pos} count={count} max={maxPos} barClass="bg-channel-sms" />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Leaderboards */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-jets-border bg-jets-surface p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            Fastest (Laser 40)
          </h3>
          {stats.fastest.length === 0 ? (
            <p className="text-sm text-gray-400">No laser-timed 40s recorded.</p>
          ) : (
            <ol className="space-y-2">
              {stats.fastest.map((r, i) => (
                <li key={r.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">
                    <span className="mr-2 text-gray-500">{i + 1}.</span>
                    <Link to={`/recruits/${r.id}`} className="text-jets-teal hover:underline">
                      {r.first_name} {r.last_name}
                    </Link>{' '}
                    <span className="text-gray-500">· {r.position_primary}</span>
                  </span>
                  <span className="font-semibold text-channel-call">{r.forty_yard_dash}s</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-xl border border-jets-border bg-jets-surface p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            Top S.T.E.P. Grades
          </h3>
          {stats.topStep.length === 0 ? (
            <p className="text-sm text-gray-400">No S.T.E.P. grades recorded.</p>
          ) : (
            <ol className="space-y-2">
              {stats.topStep.map(({ r, step }, i) => (
                <li key={r.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">
                    <span className="mr-2 text-gray-500">{i + 1}.</span>
                    <Link to={`/recruits/${r.id}`} className="text-jets-teal hover:underline">
                      {r.first_name} {r.last_name}
                    </Link>{' '}
                    <span className="text-gray-500">· {r.position_primary}</span>
                  </span>
                  <span className="font-semibold text-jets-text">{step}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Recent activity */}
      <section className="rounded-xl border border-jets-border bg-jets-surface p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
          Recent Activity
        </h3>
        {activity.length === 0 ? (
          <p className="text-sm text-gray-400">
            No interactions logged yet. Emails, SMS, and calls will appear here.
          </p>
        ) : (
          <ul className="space-y-2">
            {activity.map((a) => (
              <li key={a.id} className="flex items-center gap-3 text-sm">
                <span className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${CHANNEL_DOT[a.channel] ?? 'bg-gray-500'}`} />
                <span className="text-gray-300">
                  {a.recruits ? `${a.recruits.first_name} ${a.recruits.last_name}` : 'Unlinked'}
                </span>
                <span className="text-xs uppercase tracking-wide text-gray-400">
                  {a.channel} · {a.direction}
                </span>
                <span className="flex-1 truncate text-gray-400">{a.subject || a.body}</span>
                <span className="flex-shrink-0 text-xs text-gray-500">
                  {a.logged_at ? new Date(a.logged_at).toLocaleDateString() : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
