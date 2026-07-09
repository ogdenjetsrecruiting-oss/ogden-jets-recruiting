// General college-eligibility advisory estimate — NOT an official determination.
//
// IMPORTANT: the Ogden Jets are a developmental program, not an NAIA (or any) member
// institution. This helper is a generic advisory estimate modeled on common
// NCAA/JUCO-style initial-eligibility GPA thresholds. It exists to give coaches and
// families a rough read on an athlete's academic standing — nothing here is filed
// with, or binding on, any certifying body. Always paired in the UI with the
// disclaimer: "Informational estimate, not an official eligibility determination."

export const ELIGIBILITY_RESULTS = {
  QUALIFIER: 'QUALIFIER',
  MULTI_CRITERIA_QUALIFIER: 'MULTI_CRITERIA_QUALIFIER',
  NOT_QUALIFIED: 'NOT_QUALIFIED',
  INSUFFICIENT_DATA: 'INSUFFICIENT_DATA',
}

/**
 * Pure, client-side eligibility advisory estimate.
 *
 * Rules (GPA-first, then a multi-criteria fallback band for GPA 2.00–2.29):
 *   - GPA >= 2.30                                          -> QUALIFIER
 *   - GPA 2.00–2.29 AND >=2 of {GPA>=2.00 (always true here),
 *     class_rank_percentile <= 50, ACT>=18 or SAT>=970}     -> MULTI_CRITERIA_QUALIFIER
 *   - GPA 2.00–2.29 with <2 of the above but
 *     dual_enrollment_credits >= 9                          -> MULTI_CRITERIA_QUALIFIER
 *   - GPA < 2.00                                            -> NOT_QUALIFIED
 *   - GPA 2.00–2.29, can't confirm 2 of 3, no dual-enrollment path -> INSUFFICIENT_DATA
 *   - missing/invalid GPA                                   -> INSUFFICIENT_DATA
 *
 * @param {object} recruit - expects gpa_cumulative, class_rank_percentile, act_composite,
 *   sat_total, dual_enrollment_credits (any may be null/undefined).
 * @returns {'QUALIFIER'|'MULTI_CRITERIA_QUALIFIER'|'NOT_QUALIFIED'|'INSUFFICIENT_DATA'}
 */
export function eligibilityEstimate(recruit = {}) {
  const gpa = toNumberOrNull(recruit.gpa_cumulative)

  if (gpa == null) return ELIGIBILITY_RESULTS.INSUFFICIENT_DATA
  if (gpa < 2.0) return ELIGIBILITY_RESULTS.NOT_QUALIFIED
  if (gpa >= 2.3) return ELIGIBILITY_RESULTS.QUALIFIER

  // GPA is in the 2.00–2.29 band — evaluate the multi-criteria path.
  const rank = toNumberOrNull(recruit.class_rank_percentile)
  const act = toNumberOrNull(recruit.act_composite)
  const sat = toNumberOrNull(recruit.sat_total)
  const dualCredits = toNumberOrNull(recruit.dual_enrollment_credits)

  const gpaCriterionMet = true // GPA >= 2.00 is guaranteed by this band
  const rankCriterionMet = rank != null && rank <= 50
  const testCriterionMet = (act != null && act >= 18) || (sat != null && sat >= 970)

  const criteriaMet = [gpaCriterionMet, rankCriterionMet, testCriterionMet].filter(Boolean).length

  if (criteriaMet >= 2) return ELIGIBILITY_RESULTS.MULTI_CRITERIA_QUALIFIER
  if (dualCredits != null && dualCredits >= 9) return ELIGIBILITY_RESULTS.MULTI_CRITERIA_QUALIFIER

  // Fewer than 2 of 3 confirmed and no dual-enrollment alternate path — we can't tell
  // whether rank/test data that's simply missing would have pushed this over the line.
  return ELIGIBILITY_RESULTS.INSUFFICIENT_DATA
}

function toNumberOrNull(value) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'string') value = value.trim()
  if (value === '') return null
  const n = Number(value)
  return Number.isNaN(n) ? null : n
}

// Display metadata per result: label, badge tint classes (matches the STATUS_COLORS /
// jets dark-theme tinted-badge pattern), and a short human explanation.
const ELIGIBILITY_META = {
  [ELIGIBILITY_RESULTS.QUALIFIER]: {
    label: 'Qualifier',
    badgeClass: 'bg-green-500/20 text-green-300',
    explanation: 'Cumulative GPA of 2.30 or higher clears the GPA-only threshold.',
  },
  [ELIGIBILITY_RESULTS.MULTI_CRITERIA_QUALIFIER]: {
    label: 'Multi-Criteria Qualifier',
    badgeClass: 'bg-cyan-500/20 text-cyan-300',
    explanation:
      'GPA is 2.00–2.29, but class rank, test score, or dual-enrollment credits clear the multi-criteria alternate path.',
  },
  [ELIGIBILITY_RESULTS.NOT_QUALIFIED]: {
    label: 'Not Qualified',
    badgeClass: 'bg-red-500/20 text-red-300',
    explanation: 'Cumulative GPA is below 2.00.',
  },
  [ELIGIBILITY_RESULTS.INSUFFICIENT_DATA]: {
    label: 'Insufficient Data',
    badgeClass: 'bg-gray-500/20 text-gray-300',
    explanation:
      'GPA is 2.00–2.29 and there is not enough class-rank, test-score, or dual-enrollment data to confirm a qualifying path (or GPA itself is missing).',
  },
}

/**
 * Look up display metadata for a given eligibilityEstimate() result.
 * @returns {{label: string, badgeClass: string, explanation: string}}
 */
export function eligibilityDisplay(result) {
  return ELIGIBILITY_META[result] ?? ELIGIBILITY_META[ELIGIBILITY_RESULTS.INSUFFICIENT_DATA]
}

// Self-check examples (spec §2.3 acceptance criteria 1-4), verified via a throwaway
// Node script during development — not executed at runtime/import time so this module
// stays safe to bundle into the browser build:
//   eligibilityEstimate({gpa_cumulative: 2.35})                                  -> QUALIFIER
//   eligibilityEstimate({gpa_cumulative: 2.15, class_rank_percentile: 40})       -> MULTI_CRITERIA_QUALIFIER
//   eligibilityEstimate({gpa_cumulative: 2.10})                                  -> INSUFFICIENT_DATA
//   eligibilityEstimate({gpa_cumulative: 1.90})                                  -> NOT_QUALIFIED
