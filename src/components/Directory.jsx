import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { formatHeight, stepAverage } from '../lib/metrics'
import { STATUS_COLORS } from '../lib/constants'

export default function Directory() {
  const [recruits, setRecruits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') ?? ''

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('recruits')
        .select('*')
        .order('last_name', { ascending: true })
      if (!active) return
      if (error) setError(error.message)
      else setRecruits(data ?? [])
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [])

  // Real-time text filtering across name, school, position, status,
  // plus an optional status pre-filter from the ?status= query param.
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    let rows = recruits
    if (statusFilter) rows = rows.filter((r) => r.recruiting_status === statusFilter)
    if (!q) return rows
    return rows.filter((r) =>
      [
        r.first_name,
        r.last_name,
        r.high_school,
        r.position_primary,
        r.position_secondary,
        r.recruiting_status,
        String(r.class_year),
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    )
  }, [recruits, filter, statusFilter])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-gray-800">
          Recruit Directory{' '}
          <span className="text-sm font-normal text-gray-500">({filtered.length})</span>
          {statusFilter && (
            <button
              onClick={() => setSearchParams({})}
              className="rounded-full bg-jets-green/10 px-2 py-0.5 text-xs font-medium text-jets-green hover:bg-jets-green/20"
              title="Clear status filter"
            >
              {statusFilter} ✕
            </button>
          )}
        </h2>
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by name, school, position…"
          className="w-72 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-jets-green focus:outline-none focus:ring-1 focus:ring-jets-green"
        />
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Could not load recruits: {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">High School</th>
              <th className="px-4 py-3">Ht</th>
              {/* Laser Verified vs Self-Reported 40 columns (spec roadmap §8) */}
              <th className="px-4 py-3 text-channel-call">40 (Laser)</th>
              <th className="px-4 py-3 text-gray-400">40 (Self)</th>
              <th className="px-4 py-3">STEP</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  Loading…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  No recruits yet.{' '}
                  <Link to="/recruits/new" className="text-jets-green underline">
                    Add one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const step = stepAverage(r)
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        to={`/recruits/${r.id}`}
                        className="text-jets-green hover:underline"
                      >
                        {r.first_name} {r.last_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{r.position_primary}</td>
                    <td className="px-4 py-3">{r.class_year}</td>
                    <td className="px-4 py-3">{r.high_school}</td>
                    <td className="px-4 py-3">{formatHeight(r.height_inches)}</td>
                    <td className="px-4 py-3 font-semibold text-channel-call">
                      {r.is_forty_laser && r.forty_yard_dash ? r.forty_yard_dash : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {!r.is_forty_laser && r.forty_yard_dash ? r.forty_yard_dash : '—'}
                    </td>
                    <td className="px-4 py-3">{step ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          STATUS_COLORS[r.recruiting_status] ?? 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {r.recruiting_status}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
