import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { formatHeight, stepAverage, toE164US } from '../lib/metrics'
import { STATUS_COLORS } from '../lib/constants'
import { toCSV, parseCSV } from '../lib/csv'

// Export column order — also doubles as the header row written to the CSV file.
const EXPORT_COLUMNS = [
  'first_name',
  'last_name',
  'email',
  'phone_number',
  'high_school',
  'state',
  'class_year',
  'position_category',
  'position_primary',
  'position_secondary',
  'recruiting_status',
  'height_inches',
  'weight_lbs',
  'gpa_cumulative',
]

// Required fields per spec §2.7 acceptance criteria — a row missing any of these fails
// validation and blocks the whole import (all-or-nothing).
const REQUIRED_IMPORT_FIELDS = [
  'first_name',
  'last_name',
  'high_school',
  'class_year',
  'position_category',
  'position_primary',
  'height_inches',
  'weight_lbs',
  'gpa_cumulative',
]

const NUMERIC_IMPORT_FIELDS = ['class_year', 'height_inches', 'weight_lbs', 'gpa_cumulative']

// Boolean clearance flags importable from CSV — parsed from 'true'/'1'/'yes' (case-
// insensitive), anything else non-blank is false, blank is omitted (DB default applies).
const BOOLEAN_IMPORT_FIELDS = [
  'is_physically_verified',
  'is_forty_laser',
  'physical_exam_cleared',
  'medical_waiver_signed',
]

// Phone columns that get normalized to E.164 on import, same as RecruitForm.jsx, so the
// SMS auto-link trigger can match them.
const PHONE_IMPORT_FIELDS = ['phone_number', 'parent_phone']

// Column allow-list for import — required fields + the same optional columns exposed via
// export, plus the phone columns and boolean clearance flags. Unknown CSV headers are
// silently dropped so a row can never mass-assign arbitrary/unexpected columns.
const ALLOWED_IMPORT_FIELDS = [
  ...new Set([
    ...REQUIRED_IMPORT_FIELDS,
    ...EXPORT_COLUMNS,
    ...PHONE_IMPORT_FIELDS,
    ...BOOLEAN_IMPORT_FIELDS,
  ]),
]

const MAX_IMPORT_FILE_BYTES = 2 * 1024 * 1024 // ~2 MB
const MAX_IMPORT_DATA_ROWS = 1000

function downloadCSV(filename, csvText) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// Validate one parsed CSV row (all values arrive as strings). Returns a list of error
// strings; an empty list means the row is valid and ready to insert.
function validateImportRow(row, index) {
  const errors = []
  for (const field of REQUIRED_IMPORT_FIELDS) {
    const value = row[field]
    if (value === undefined || value === null || String(value).trim() === '') {
      errors.push(`Row ${index + 1}: missing required field "${field}"`)
    }
  }
  for (const field of NUMERIC_IMPORT_FIELDS) {
    const value = row[field]
    if (value !== undefined && value !== null && String(value).trim() !== '' && Number.isNaN(Number(value))) {
      errors.push(`Row ${index + 1}: field "${field}" must be a number (got "${value}")`)
    }
  }
  return errors
}

// Build the payload Supabase will insert from a validated CSV row. Only allow-listed
// columns are copied over (no `{ ...row }` mass assignment) — unknown headers are
// silently dropped. Blank cells are OMITTED from the payload (not forced to null) so
// the column's DB default applies; numeric fields are coerced to Number, boolean
// clearance flags are parsed from common truthy strings, and phone fields are
// normalized to E.164 the same way RecruitForm.jsx does.
function rowToPayload(row) {
  const payload = {}
  for (const field of ALLOWED_IMPORT_FIELDS) {
    if (!(field in row)) continue
    const value = typeof row[field] === 'string' ? row[field].trim() : row[field]
    if (value === '' || value === null || value === undefined) continue

    if (NUMERIC_IMPORT_FIELDS.includes(field)) {
      payload[field] = Number(value)
    } else if (BOOLEAN_IMPORT_FIELDS.includes(field)) {
      payload[field] = ['true', '1', 'yes'].includes(String(value).toLowerCase())
    } else if (PHONE_IMPORT_FIELDS.includes(field)) {
      payload[field] = toE164US(value)
    } else {
      payload[field] = value
    }
  }
  return payload
}

export default function Directory() {
  const [recruits, setRecruits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') ?? ''

  // CSV import state: parsed/validated rows staged for a preview before any commit.
  const [importPreview, setImportPreview] = useState(null) // { validRows, errors, fileName }
  const [importBusy, setImportBusy] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const fileInputRef = useRef(null)

  // Shared loader — used by the initial mount effect and re-invoked after a successful
  // CSV import so the directory reflects the newly-inserted rows without a page reload.
  async function loadRecruits(activeRef) {
    setLoading(true)
    const { data, error } = await supabase
      .from('recruits')
      .select('*')
      .order('last_name', { ascending: true })
    if (activeRef && !activeRef.current) return
    if (error) setError(error.message)
    else setRecruits(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    const activeRef = { current: true }
    loadRecruits(activeRef)
    return () => {
      activeRef.current = false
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

  // Export the CURRENTLY FILTERED rows (respects the text filter + ?status= filter above)
  // to a downloaded CSV. Client-side only — Blob + object URL, no network call.
  function handleExport() {
    const csv = toCSV(filtered, EXPORT_COLUMNS)
    const stamp = new Date().toISOString().slice(0, 10)
    downloadCSV(`recruits-export-${stamp}.csv`, csv)
  }

  function handleImportClick() {
    setImportMessage('')
    fileInputRef.current?.click()
  }

  // Parse + validate the selected file client-side and stage a preview. Nothing is
  // committed to Supabase until the coach confirms.
  async function handleFileSelected(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file later
    if (!file) return
    setImportMessage('')

    if (file.size > MAX_IMPORT_FILE_BYTES) {
      setImportPreview({
        fileName: file.name,
        rowCount: 0,
        validRows: [],
        errors: [
          `File is ${(file.size / (1024 * 1024)).toFixed(1)} MB — the import limit is ${
            MAX_IMPORT_FILE_BYTES / (1024 * 1024)
          } MB.`,
        ],
      })
      return
    }

    const text = await file.text()
    const parsedRows = parseCSV(text)

    if (parsedRows.length > MAX_IMPORT_DATA_ROWS) {
      setImportPreview({
        fileName: file.name,
        rowCount: parsedRows.length,
        validRows: [],
        errors: [
          `File has ${parsedRows.length} data rows — the import limit is ${MAX_IMPORT_DATA_ROWS} rows per file.`,
        ],
      })
      return
    }

    const errors = []
    const validRows = []
    parsedRows.forEach((row, i) => {
      const rowErrors = validateImportRow(row, i)
      if (rowErrors.length > 0) {
        errors.push(...rowErrors)
      } else {
        validRows.push(rowToPayload(row))
      }
    })

    setImportPreview({
      fileName: file.name,
      rowCount: parsedRows.length,
      validRows,
      errors,
    })
  }

  function handleCancelImport() {
    setImportPreview(null)
    setImportMessage('')
  }

  // All-or-nothing commit: if the preview has any validation errors, nothing is inserted.
  async function handleConfirmImport() {
    if (!importPreview || importPreview.errors.length > 0 || importPreview.validRows.length === 0) return
    setImportBusy(true)
    setImportMessage('')
    const { error } = await supabase.from('recruits').insert(importPreview.validRows)
    setImportBusy(false)
    if (error) {
      setImportMessage(`Import failed: ${error.message}`)
      return
    }
    setImportMessage(`Imported ${importPreview.validRows.length} recruit(s).`)
    setImportPreview(null)
    await loadRecruits()
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-jets-text">
          Recruit Directory{' '}
          <span className="text-sm font-normal text-gray-400">({filtered.length})</span>
          {statusFilter && (
            <button
              onClick={() => setSearchParams({})}
              className="rounded-full bg-jets-teal/10 px-2 py-0.5 text-xs font-medium text-jets-teal hover:bg-jets-teal/20"
              title="Clear status filter"
            >
              {statusFilter} ✕
            </button>
          )}
        </h2>
        <div className="flex items-center gap-3">
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by name, school, position…"
            className="w-72 rounded-md border border-jets-border bg-jets-surface px-3 py-2 text-sm text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
          />
          <button
            type="button"
            onClick={handleExport}
            className="rounded-md border border-jets-teal px-3 py-2 text-sm font-medium text-jets-teal hover:bg-jets-teal/10"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleImportClick}
            className="rounded-md border border-jets-border px-3 py-2 text-sm font-medium text-gray-300 hover:bg-jets-navy"
          >
            Import CSV
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileSelected}
            className="hidden"
            aria-label="Import CSV file"
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
          Could not load recruits: {error}
        </div>
      )}

      {importMessage && (
        <div
          className={`mb-4 rounded-md px-3 py-2 text-sm ${
            importMessage.startsWith('Import failed')
              ? 'bg-red-500/10 text-red-400'
              : 'bg-emerald-500/10 text-emerald-300'
          }`}
        >
          {importMessage}
        </div>
      )}

      {importPreview && (
        <div className="mb-4 rounded-lg border border-jets-border bg-jets-surface p-4 shadow-sm">
          <p className="mb-2 text-sm font-semibold text-jets-text">
            Import preview — {importPreview.fileName} ({importPreview.rowCount} row
            {importPreview.rowCount === 1 ? '' : 's'} parsed)
          </p>
          {importPreview.errors.length > 0 ? (
            <>
              <p className="mb-2 text-sm text-red-400">
                {importPreview.errors.length} validation error
                {importPreview.errors.length === 1 ? '' : 's'} found — nothing will be imported until
                these are fixed (all-or-nothing).
              </p>
              <ul className="mb-3 max-h-48 list-disc space-y-1 overflow-y-auto pl-5 text-xs text-red-300">
                {importPreview.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mb-3 text-sm text-emerald-300">
              All {importPreview.validRows.length} row
              {importPreview.validRows.length === 1 ? '' : 's'} valid and ready to import.
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={importBusy || importPreview.errors.length > 0 || importPreview.validRows.length === 0}
              className="rounded-md bg-jets-teal px-4 py-2 text-sm font-semibold text-jets-navy hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {importBusy ? 'Importing…' : `Confirm Import (${importPreview.validRows.length})`}
            </button>
            <button
              type="button"
              onClick={handleCancelImport}
              disabled={importBusy}
              className="rounded-md border border-jets-border px-4 py-2 text-sm text-gray-300 hover:bg-jets-navy disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-jets-border bg-jets-surface shadow-sm">
        <table className="min-w-full divide-y divide-jets-border text-sm">
          <thead className="bg-jets-navy text-left text-xs uppercase tracking-wide text-gray-400">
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
          <tbody className="divide-y divide-jets-border">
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
                  <Link to="/recruits/new" className="text-jets-teal underline">
                    Add one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const step = stepAverage(r)
                return (
                  <tr key={r.id} className="hover:bg-jets-navy">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        to={`/recruits/${r.id}`}
                        className="text-jets-teal hover:underline"
                      >
                        {r.first_name} {r.last_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-300">{r.position_primary}</td>
                    <td className="px-4 py-3 text-gray-300">{r.class_year}</td>
                    <td className="px-4 py-3 text-gray-300">{r.high_school}</td>
                    <td className="px-4 py-3 text-gray-300">{formatHeight(r.height_inches)}</td>
                    <td className="px-4 py-3 font-semibold text-channel-call">
                      {r.is_forty_laser && r.forty_yard_dash ? r.forty_yard_dash : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {!r.is_forty_laser && r.forty_yard_dash ? r.forty_yard_dash : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-300">{step ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          STATUS_COLORS[r.recruiting_status] ?? 'bg-gray-500/20 text-gray-300'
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
