// Position-specific JSONB templates (spec §3). Each entry describes the fields stored in
// recruits.position_specific_stats for a given position group, plus default values and
// field metadata so RecruitForm can render the right inputs dynamically.
//
// `type` drives the input widget: 'number' | 'text' | 'select'.

export const POSITION_SCHEMAS = {
  QB: {
    label: 'Quarterback',
    fields: [
      { key: 'passing_yards_season', label: 'Passing Yards (Season)', type: 'number' },
      { key: 'passing_tds', label: 'Passing TDs', type: 'number' },
      { key: 'interceptions', label: 'Interceptions', type: 'number' },
      { key: 'completion_percentage', label: 'Completion %', type: 'number' },
      { key: 'rushing_yards', label: 'Rushing Yards', type: 'number' },
      { key: 'throw_release_time_seconds', label: 'Release Time (s)', type: 'number' },
      {
        key: 'hand_dominance',
        label: 'Hand Dominance',
        type: 'select',
        options: ['Right', 'Left'],
      },
    ],
  },
  OL: {
    label: 'Offensive Line',
    fields: [
      { key: 'pancake_blocks_season', label: 'Pancake Blocks (Season)', type: 'number' },
      { key: 'sacks_allowed', label: 'Sacks Allowed', type: 'number' },
      {
        key: 'preferred_alignment',
        label: 'Preferred Alignment',
        type: 'select',
        options: ['Left Tackle', 'Left Guard', 'Center', 'Right Guard', 'Right Tackle'],
      },
      {
        key: 'vertical_pass_set_grade',
        label: 'Vertical Pass Set Grade',
        type: 'select',
        options: ['A', 'B', 'C', 'D', 'F'],
      },
      {
        key: 'reach_block_execution_rating',
        label: 'Reach Block Execution',
        type: 'select',
        options: ['Elite', 'Good', 'Average', 'Poor'],
      },
    ],
  },
  DB: {
    label: 'Defensive Back',
    fields: [
      { key: 'tackles_solo', label: 'Solo Tackles', type: 'number' },
      { key: 'interceptions', label: 'Interceptions', type: 'number' },
      { key: 'pass_breakups', label: 'Pass Breakups', type: 'number' },
      {
        key: 'preferred_coverage',
        label: 'Preferred Coverage',
        type: 'select',
        options: ['Press Man', 'Off Man', 'Zone', 'Hybrid'],
      },
      {
        key: 'hip_fluidity_rating',
        label: 'Hip Fluidity',
        type: 'select',
        options: ['Fluid', 'Average', 'Tight'],
      },
    ],
  },
  Specialists: {
    label: 'Specialists (LS/K/P)',
    fields: [
      {
        key: 'long_snap_release_velocity_seconds',
        label: 'Long Snap Release (s)',
        type: 'number',
      },
      { key: 'field_goal_long_yards', label: 'FG Long (yds)', type: 'number' },
      { key: 'punt_hang_time_seconds', label: 'Punt Hang Time (s)', type: 'number' },
      {
        key: 'kickoff_touchback_percentage',
        label: 'Kickoff Touchback %',
        type: 'number',
      },
    ],
  },
}

// Convenience list for dropdowns.
export const POSITION_SCHEMA_KEYS = Object.keys(POSITION_SCHEMAS)

/** Empty stats object for a given schema key, used to seed new recruits. */
export function emptyStatsFor(schemaKey) {
  const schema = POSITION_SCHEMAS[schemaKey]
  if (!schema) return {}
  return schema.fields.reduce((acc, f) => {
    acc[f.key] = ''
    return acc
  }, {})
}
