-- 0003_link_trigger.sql
-- Automatic recruit resolution (spec §2).
-- When an interaction_log is inserted with a NULL recruit_id, parse the non-coach phone
-- number, strip punctuation, and link it to the matching recruit automatically.
--
-- The match tries two forms:
--   1. The number exactly as stored (recruits.phone_number, ideally E.164).
--   2. A punctuation-stripped form of the incoming number, in case the source wasn't clean.
-- The client normalizes recruits.phone_number to E.164 on insert (see src/lib/metrics.js),
-- and MacroDroid should send the device number in E.164 too, so #1 is the common path.

CREATE OR REPLACE FUNCTION link_recruit_by_phone()
RETURNS TRIGGER AS $$
DECLARE
  matched_id UUID;
  target_phone TEXT;
  cleaned_phone TEXT;
BEGIN
  -- Only attempt linking when not already linked.
  IF NEW.recruit_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  -- Identify which number belongs to the prospect (the non-coach number).
  IF NEW.direction = 'inbound' THEN
    target_phone := NEW.sender;
  ELSE
    target_phone := NEW.recipient;
  END IF;

  cleaned_phone := REGEXP_REPLACE(COALESCE(target_phone, ''), '[^\d+]', '', 'g');

  -- Look up by exact stored value or by the cleaned incoming value.
  SELECT id INTO matched_id
  FROM recruits
  WHERE phone_number = target_phone
     OR phone_number = cleaned_phone
  LIMIT 1;

  IF matched_id IS NOT NULL THEN
    NEW.recruit_id := matched_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_link_recruit_by_phone ON interaction_logs;
CREATE TRIGGER trigger_link_recruit_by_phone
BEFORE INSERT ON interaction_logs
FOR EACH ROW
EXECUTE FUNCTION link_recruit_by_phone();
