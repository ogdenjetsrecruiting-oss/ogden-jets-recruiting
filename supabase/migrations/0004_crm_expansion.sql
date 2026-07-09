-- 0004_crm_expansion.sql
-- Ogden Jets Recruiting CRM — college target tracking + academic/medical clearance fields.
--
-- What this does:
--   1. Adds a new `college_targets` table so coaches can track which colleges each
--      recruit is being pitched to, the assigned college coach's contact info, and
--      where that relationship stands (Watching -> Committed/Declined).
--   2. Adds four nullable/defaulted columns to `recruits` for class rank percentile,
--      dual enrollment credit count, and physical/medical clearance flags used in the
--      eligibility checklist (spec §2 academic + compliance tracking).
--   3. Enables RLS on the new table with the same authenticated-only, full-access
--      policy pattern used everywhere else in this CRM (see 0002_rls_policies.sql).
--
-- Why:
--   Coaches need a lightweight per-recruit list of which programs are interested and
--   who to contact there, plus a few extra eligibility data points that the base
--   recruits table didn't capture. This is purely additive: no existing column is
--   altered or dropped, and no rows are mutated.
--
-- Idempotent: safe to re-run against the live database.

-- ---------------------------------------------------------------------------
-- College Targets Table
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS college_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recruit_id UUID NOT NULL REFERENCES recruits(id) ON DELETE CASCADE,

    college_name TEXT NOT NULL,
    level TEXT
        CHECK (level IN ('NCAA DI', 'NCAA DII', 'NCAA DIII', 'NJCAA', 'NAIA', 'Other')),

    coach_name TEXT,
    coach_email TEXT,
    coach_phone TEXT,

    interest_status TEXT DEFAULT 'Watching'
        CHECK (interest_status IN ('Watching', 'Contacted', 'Interested', 'Offered', 'Visited', 'Committed', 'Declined')),

    notes TEXT,
    last_contact_date DATE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_college_targets_recruit ON college_targets (recruit_id);

DROP TRIGGER IF EXISTS trigger_college_targets_updated_at ON college_targets;
CREATE TRIGGER trigger_college_targets_updated_at
BEFORE UPDATE ON college_targets
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- Additional Recruit Fields (academic + medical/physical clearance)
-- ---------------------------------------------------------------------------
ALTER TABLE recruits ADD COLUMN IF NOT EXISTS class_rank_percentile NUMERIC(5,2);
ALTER TABLE recruits ADD COLUMN IF NOT EXISTS dual_enrollment_credits INTEGER;
ALTER TABLE recruits ADD COLUMN IF NOT EXISTS physical_exam_cleared BOOLEAN DEFAULT FALSE;
ALTER TABLE recruits ADD COLUMN IF NOT EXISTS medical_waiver_signed BOOLEAN DEFAULT FALSE;

-- ---------------------------------------------------------------------------
-- Row-Level Security for college_targets
-- ---------------------------------------------------------------------------
ALTER TABLE college_targets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Coaches full access to college_targets" ON college_targets;
CREATE POLICY "Coaches full access to college_targets"
  ON college_targets
  TO authenticated
  USING (true)
  WITH CHECK (true);
