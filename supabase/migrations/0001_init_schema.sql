-- 0001_init_schema.sql
-- Ogden Jets Recruiting CRM — base relational schema (spec §2).
-- Idempotent where practical so it can be re-run safely in the Supabase SQL editor.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Base Recruits Table
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recruits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Demographics & Identification
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone_number TEXT UNIQUE, -- Normalized to E.164 format (e.g. +18015550199)
    parent_phone TEXT,
    high_school TEXT NOT NULL, -- Utah High School (UHSAA) or Transfer Portal origin
    state TEXT DEFAULT 'UT' NOT NULL,
    class_year INTEGER NOT NULL, -- Graduation class year (e.g., 2026)
    recruiting_status TEXT DEFAULT 'Prospect'
        CHECK (recruiting_status IN ('Prospect', 'Evaluation', 'Offered', 'Committed', 'Cold')),

    -- Positional Classification
    position_category TEXT NOT NULL
        CHECK (position_category IN ('Offense', 'Defense', 'Specialists')),
    position_primary TEXT NOT NULL,
    position_secondary TEXT,

    -- Verified Kinanthropometrics
    height_inches NUMERIC(4,1) NOT NULL,
    weight_lbs INTEGER NOT NULL,
    wingspan_inches NUMERIC(4,1),
    arm_length_inches NUMERIC(4,1),
    hand_size_inches NUMERIC(4,1),
    is_physically_verified BOOLEAN DEFAULT FALSE, -- Impartial combine verification vs self-reported

    -- Combine / Performance Testing (Nullable)
    forty_yard_dash NUMERIC(3,2),
    is_forty_laser BOOLEAN DEFAULT FALSE, -- Laser-timed vs hand-timed flag
    shuttle_run_5_10_5 NUMERIC(3,2), -- Pro Agility (change of direction)
    three_cone_l_drill NUMERIC(3,2), -- Agility and bend
    vertical_jump_inches NUMERIC(3,1),
    broad_jump_inches INTEGER,
    bench_press_reps_225 INTEGER, -- Bench reps at 225 lbs (or 185 lbs if HS standard)
    squat_lbs INTEGER,
    power_clean_lbs INTEGER,

    -- US Academic Profiles (NCAA Eligibility Focus)
    gpa_cumulative NUMERIC(3,2) NOT NULL, -- 4.0 Scale
    gpa_ncaa_core NUMERIC(3,2), -- Calculated GPA on 16 core courses (D1 requires min 2.3)
    act_composite INTEGER,
    sat_total INTEGER, -- Max 1600
    ncaa_eligibility_id TEXT, -- NCAA Eligibility Center ID (10-digit)

    -- S.T.E.P. Scouting Grade Metrics (Scale: 1.0 to 10.0 per category)
    step_substance_grade NUMERIC(3,1), -- Character, injury durability, habits
    step_technique_grade NUMERIC(3,1), -- Fundamentals, leverage, footwork
    step_execution_grade NUMERIC(3,1), -- Production, situational context (3rd down)
    step_presence_grade NUMERIC(3,1), -- Locker room leadership, physical traits
    scouting_notes TEXT,

    -- Position-Specific Dynamic Performance Data
    position_specific_stats JSONB DEFAULT '{}'::jsonb,

    -- Media & Digital Footprint
    hudl_profile_url TEXT,
    scouting_video_link TEXT, -- Direct YouTube highlight or social cut
    twitter_x_handle TEXT,
    instagram_handle TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Interaction Logs (unified email, native SMS, and voice calls)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS interaction_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recruit_id UUID REFERENCES recruits(id) ON DELETE CASCADE,
    channel TEXT NOT NULL CHECK (channel IN ('email', 'sms', 'call')),
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    sender TEXT NOT NULL,
    recipient TEXT NOT NULL,
    subject TEXT, -- Primarily used for emails
    body TEXT, -- Raw text content or call notes
    duration_seconds INTEGER DEFAULT 0, -- Used for manual call logs
    logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Performance Indexing
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_recruits_phone ON recruits (phone_number);
CREATE INDEX IF NOT EXISTS idx_recruits_class ON recruits (class_year);
CREATE INDEX IF NOT EXISTS idx_recruits_position ON recruits (position_primary);
CREATE INDEX IF NOT EXISTS idx_interaction_logs_recruit ON interaction_logs (recruit_id);

-- ---------------------------------------------------------------------------
-- Keep updated_at fresh on recruit edits
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_recruits_updated_at ON recruits;
CREATE TRIGGER trigger_recruits_updated_at
BEFORE UPDATE ON recruits
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
