-- 0002_rls_policies.sql
-- Row-Level Security for the Ogden Jets CRM.
--
-- Security model:
--   * The React app authenticates coaches via Supabase Auth -> they act as the
--     `authenticated` role and get full read/write access.
--   * SMS ingest does NOT use a broad `anon` write policy. MacroDroid posts to the
--     `ingest-sms` Edge Function with a shared secret; that function writes using the
--     service-role key, which bypasses RLS. So no anon policy is needed here.
--     (This corrects the original spec, whose only policy was TO authenticated while
--      MacroDroid posted with the anon key -> every insert would have been rejected.)

ALTER TABLE recruits ENABLE ROW LEVEL SECURITY;
ALTER TABLE interaction_logs ENABLE ROW LEVEL SECURITY;

-- Re-runnable: drop then recreate.
DROP POLICY IF EXISTS "Coaches full access to recruits" ON recruits;
CREATE POLICY "Coaches full access to recruits"
  ON recruits
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Coaches full access to logs" ON interaction_logs;
CREATE POLICY "Coaches full access to logs"
  ON interaction_logs
  TO authenticated
  USING (true)
  WITH CHECK (true);
