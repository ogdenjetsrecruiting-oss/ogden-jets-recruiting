// Derived metrics and formatting helpers. All client-side math for the CRM lives here so
// it isn't duplicated across components.

/**
 * Imperial Body Mass Index (spec §6).
 * BMI = 703 * weight_lbs / (height_inches ^ 2)
 * @returns {number|null} BMI rounded to 1 decimal, or null if inputs are invalid.
 */
export function bmi(weightLbs, heightInches) {
  const w = Number(weightLbs)
  const h = Number(heightInches)
  if (!w || !h || h <= 0) return null
  return Math.round((703 * (w / (h * h))) * 10) / 10
}

/** Standard adult BMI category label, for a quick visual indicator. */
export function bmiCategory(value) {
  if (value == null) return ''
  if (value < 18.5) return 'Underweight'
  if (value < 25) return 'Normal'
  if (value < 30) return 'Overweight'
  return 'Obese'
}

/** Format inches as feet'inches" (e.g. 74.5 -> 6'2.5"). */
export function formatHeight(heightInches) {
  const h = Number(heightInches)
  if (!h) return '—'
  const feet = Math.floor(h / 12)
  const inches = Math.round((h - feet * 12) * 10) / 10
  return `${feet}'${inches}"`
}

/**
 * Average of the four S.T.E.P. grades that are present.
 * @returns {number|null} averaged grade to 1 decimal, or null if none set.
 */
export function stepAverage({
  step_substance_grade,
  step_technique_grade,
  step_execution_grade,
  step_presence_grade,
} = {}) {
  const grades = [
    step_substance_grade,
    step_technique_grade,
    step_execution_grade,
    step_presence_grade,
  ]
    .map(Number)
    .filter((g) => !Number.isNaN(g) && g > 0)
  if (grades.length === 0) return null
  const avg = grades.reduce((a, b) => a + b, 0) / grades.length
  return Math.round(avg * 10) / 10
}

/**
 * Best-effort normalization of a US phone number to E.164 (+1XXXXXXXXXX).
 * Stored on recruits.phone_number so the DB link trigger can match SMS events.
 * Returns the cleaned input unchanged if it doesn't look like a 10/11-digit US number.
 */
export function toE164US(raw) {
  if (!raw) return ''
  const trimmed = String(raw).trim()
  if (trimmed.startsWith('+')) {
    // Already has a country code; just strip non-digits after the plus.
    return '+' + trimmed.slice(1).replace(/\D/g, '')
  }
  const digits = trimmed.replace(/\D/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  return trimmed // leave untouched if it's not a recognizable US number
}
