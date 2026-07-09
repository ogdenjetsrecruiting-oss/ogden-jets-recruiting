# Ogden Jets Recruiting CRM — Build Spec

Status: draft for review. Written against the live codebase (README.md, src/, supabase/) and
`Football Recruiting CRM Blueprint.md`. Do not build until the Open Decisions section is resolved.

---

## 1. Reconciliation

The blueprint was written for a four-year **NAIA member institution** recruiting athletes to
enroll and compete for its own varsity team: it assumes a registrar, a Designated School
Official, an athletic-compliance office, and an athletic-financial-aid office capable of
issuing scholarships against a 24.00 equivalency cap. The Ogden Jets are not that. Per
`ogdenjets.com`, they are a **developmental program** ("Football · Education · Life Skills —
your next level starts right here") that trains athletes and places them into college
programs. They do not certify NAIA eligibility, do not issue I-20s, and do not carry an
institutional scholarship budget bound by NAIA bylaws.

Read this way, the blueprint's recruiting funnel actually has two legitimate, coexisting
directions for the Jets, and the existing schema already models one of them:

1. **Inbound** — athletes being recruited *to* the Jets developmental program. This is what
   `recruits.recruiting_status` (Prospect → Evaluation → Offered → Committed) and the
   combine/S.T.E.P. scouting fields already track. No change needed here.
2. **Outbound** — once an athlete is with the Jets, colleges (NAIA, NCAA II/III, NJCAA) recruit
   *them*. Nothing in the current schema tracks this side, and it is arguably the Jets' actual
   product. This spec adds it (§2.1).

Everything in the blueprint that assumes the Jets *are* the certifying college — hard
institutional eligibility enforcement, the 24.00 scholarship equivalency cap, JV/varsity
financial-aid segmentation, the 16-week transfer-residency clock, the 24-week season/off-day
rule, and the institutional repeat-course translation layer — does not apply and is out of
scope (§3, tagged `[COLLEGE-INSTITUTION-ONLY]`). The NAIA/NCAA eligibility *rules* themselves
are still useful to the Jets as an advisory tool for their athletes and the coaches recruiting
them (§2.3), just not as an enforced compliance gate the Jets have no authority to certify.

Everything that requires a paid API to operate (WhatsApp Business Cloud API beyond its free
conversation allotment, live InCred/SEVIS integrations, an NCSA sync) is out of scope under the
hard free-to-operate constraint (§3, tagged `[PAID]`/`[EXTERNAL-ONLY]`), but the *tracking* of
those pipelines as manual, free checklists is in scope (§2.5, §2.6) because tracking a fee the
athlete pays costs the CRM nothing.

---

## 2. In-scope features

### 2.1 College Placement / Target-School Tracking (new)

The outbound half of the funnel described in §1: which colleges are recruiting each Jets
athlete, and how far along that interest is.

- **Data:** new table `college_targets`:
  `id UUID PK, recruit_id UUID NOT NULL REFERENCES recruits(id) ON DELETE CASCADE,
  college_name TEXT NOT NULL, level TEXT CHECK (level IN ('NAIA','NCAA DI','NCAA DII',
  'NCAA DIII','NJCAA','Other')), coach_name TEXT, coach_email TEXT, coach_phone TEXT,
  interest_status TEXT DEFAULT 'Watching' CHECK (interest_status IN ('Watching','Contacted',
  'Interested','Offered','Visited','Committed','Declined')), notes TEXT,
  last_contact_date DATE, created_at, updated_at`. Same RLS pattern as `recruits`
  (`TO authenticated`, full access).
- **UI:** new "College Interest" panel on `RecruitDetail.jsx` — list of target schools with
  add/edit/delete, sorted by `last_contact_date` desc. Dashboard gets one new KPI card:
  count of recruits with at least one target in `Offered` or `Committed`.
- **Acceptance criteria:**
  1. A coach can add a college target (name, level, status) from `RecruitDetail` and it
     persists in `college_targets`, readable only by `authenticated` role (verified by RLS
     policy + a manual insert attempt with the anon key failing).
  2. `RecruitDetail` lists all targets for that recruit, most-recently-contacted first, and a
     status change (e.g. Contacted → Offered) persists on save without a full page reload.
  3. Deleting a recruit cascades and removes its `college_targets` rows (`ON DELETE CASCADE`
     verified against the migration).
  4. The new Dashboard KPI card count matches a manual `SELECT count(distinct recruit_id) FROM
     college_targets WHERE interest_status IN ('Offered','Committed')` against the same data.

### 2.2 Recruiting-stage funnel (existing — confirm, no change)

Already built (`STATUS_ORDER`, `STATUS_COLORS`, `STATUS_BAR` in `lib/constants.js`; funnel bars
on `Dashboard.jsx`; status filter on `Directory.jsx`). Reinterpreted per §1 as the *inbound*
funnel (joining the Jets program). No schema or UI change required.
- **Acceptance criteria:** existing behavior is unchanged — `Dashboard` funnel bar counts equal
  `SELECT recruiting_status, count(*) FROM recruits GROUP BY 1` for the current data set.

### 2.3 NAIA Eligibility Helper (client-side, advisory only)

A pure-calculation helper, not a certification. Tells Jets staff whether an athlete's current
academic profile would likely clear the NAIA initial-eligibility bar, per the blueprint's own
GPA-only and multi-criteria pathways.

- **Data:** two new nullable columns on `recruits`: `class_rank_percentile NUMERIC(5,2)` and
  `dual_enrollment_credits INTEGER`. Reuses existing `gpa_cumulative`, `act_composite`,
  `sat_total`. No new table.
- **Logic:** new `src/lib/eligibility.js`, exporting a pure function `naiaQualifier(recruit)`
  implementing:
  - GPA ≥ 2.30 → `QUALIFIER`.
  - GPA 2.00–2.29 and at least 2 of {GPA ≥ 2.00, class rank top 50%, ACT ≥ 18 or SAT ≥ 970} →
    `MULTI_CRITERIA_QUALIFIER`.
  - GPA 2.00–2.29 with fewer than 2 of the above but `dual_enrollment_credits >= 9` → `MULTI_CRITERIA_QUALIFIER` (dual-enrollment alternate path).
  - GPA < 2.00 → `NOT_QUALIFIED`.
  - Otherwise (insufficient data to confirm 2 of 3) → `INSUFFICIENT_DATA`.
- **UI:** badge + one-line explanation on `RecruitDetail`, in the existing "Academics (NCAA)"
  section, labeled "NAIA Eligibility (informational estimate, not an official determination)".
- **Acceptance criteria:**
  1. `naiaQualifier({gpa_cumulative: 2.35})` returns `QUALIFIER`.
  2. `naiaQualifier({gpa_cumulative: 2.15, class_rank_percentile: 40})` returns
     `MULTI_CRITERIA_QUALIFIER` (GPA≥2.00 + top-50% rank = 2 of 3).
  3. `naiaQualifier({gpa_cumulative: 2.10})` (no rank, no test, no dual-enrollment) returns
     `INSUFFICIENT_DATA`.
  4. `naiaQualifier({gpa_cumulative: 1.90})` returns `NOT_QUALIFIED`.
  5. `RecruitDetail` renders the returned label plus the disclaimer text verbatim; verified by
     inspecting rendered output for a recruit in each of the four states above.

### 2.4 Combine / tryout metrics (existing — extend only with a lightweight clearance flag)

Physical testing (40 time, shuttle, cone, vertical, broad, bench, squat, power clean) and
S.T.E.P. grades already exist on `recruits` and are fully built in `RecruitForm`/`RecruitDetail`/
`Dashboard`. The blueprint's "2-day tryout limit" is an NAIA-institution hosting rule and does
not apply (§3). The only gap worth closing is liability tracking for Jets-hosted evaluation
days, independent of NAIA rules.
- **Data:** two new nullable columns on `recruits`: `physical_exam_cleared BOOLEAN DEFAULT
  FALSE`, `medical_waiver_signed BOOLEAN DEFAULT FALSE`.
- **UI:** two checkboxes in `RecruitForm`'s Combine section; two `Stat` badges in
  `RecruitDetail`'s Combine section.
- **Acceptance criteria:**
  1. Both flags default to `false` for existing seeded recruits after migration (no data loss).
  2. Toggling either checkbox in `RecruitForm` and saving persists the value and is reflected
     on `RecruitDetail` without a manual refresh.

### 2.5 Unified communication timeline — add manual WhatsApp & Social Media entries

Email and SMS already flow through `interaction_logs` (Gmail SMTP relay + MacroDroid). This adds
manual logging for WhatsApp and social-media DMs, with **no live API integration** — a coach
types up what was said and logs it, same as the existing `CallLogger` pattern.

- **Data:** migration to widen the `interaction_logs.channel` CHECK constraint from
  `('email','sms','call')` to `('email','sms','call','whatsapp','social')`. No new table.
- **UI:** a new manual-entry form on `RecruitDetail` (same shape as the existing `CallLogger`)
  with a channel selector for WhatsApp / Social Media; `InteractionTimeline.jsx`'s
  `CHANNEL_META` and `Dashboard.jsx`'s `CHANNEL_DOT` get two new entries; `tailwind.config.js`
  gets `channel.whatsapp` and `channel.social` colors.
- **Acceptance criteria:**
  1. The channel-widening migration applies cleanly against the live seeded data (existing
     email/sms/call rows are unaffected).
  2. A coach can log a manual WhatsApp or Social Media interaction from `RecruitDetail`; it
     appears in `InteractionTimeline` with a distinct dot color/badge in the same session
     without a page reload.
  3. Code review confirms the manual-entry handler only calls
     `supabase.from('interaction_logs').insert(...)` — no `fetch`/HTTP call to any
     WhatsApp, Meta, or social-platform endpoint exists anywhere in the changed files.

### 2.6 International athlete document/checklist tracker (free, manual, no integrations)

Tracks where an international recruit stands in the InCred credential-evaluation and F-1/SEVIS
visa pipelines, as a manual checklist coaches update by hand — not a live integration with
InCred, SEVP/SEVIS, or the State Department (all of which require paid or restricted-access
APIs; see §3).

- **Data:** one new column on `recruits`: `is_international BOOLEAN DEFAULT FALSE`. One new
  table `international_checklist`:
  `id UUID PK, recruit_id UUID NOT NULL UNIQUE REFERENCES recruits(id) ON DELETE CASCADE,
  incred_app_number TEXT, incred_tier TEXT CHECK (incred_tier IN ('BASIC_HS',
  'COURSE_BY_COURSE','COMPARABILITY')), incred_status TEXT DEFAULT 'NOT_STARTED' CHECK
  (incred_status IN ('NOT_STARTED','REGISTERED','DOCS_SUBMITTED','IN_REVIEW','COMPLETED')),
  translation_status TEXT DEFAULT 'NOT_REQUIRED' CHECK (translation_status IN
  ('NOT_REQUIRED','PENDING','VERIFIED')), i20_status TEXT DEFAULT 'NOT_STARTED' CHECK
  (i20_status IN ('NOT_STARTED','ISSUED','SIGNED','RECEIVED')), sevis_fee_paid BOOLEAN
  DEFAULT FALSE, ds160_submitted BOOLEAN DEFAULT FALSE, visa_interview_date DATE,
  visa_status TEXT DEFAULT 'NOT_STARTED' CHECK (visa_status IN ('NOT_STARTED','SCHEDULED',
  'APPROVED','DENIED')), notes TEXT, updated_at`.
- **UI:** "International Checklist" panel on `RecruitDetail`, rendered only when
  `is_international = true`; a checkbox in `RecruitForm` toggles it. Fee amounts ($95/$190/$75
  InCred tiers, $20 certified-copy add-on, $350 SEVIS I-901 fee) are shown as static
  informational text, explicitly labeled as fees the athlete/family pays.
- **Acceptance criteria:**
  1. Setting `is_international = true` on a recruit and saving reveals the checklist panel on
     `RecruitDetail`; unchecking it hides the panel (data is retained, not deleted).
  2. Updating any checklist field persists via a Supabase update to `international_checklist`
     under the same RLS pattern as `recruits` (authenticated-only).
  3. Code review confirms no field or button in this feature triggers a network call other than
     the Supabase client — no SEVIS, InCred, or State Department API call exists.
  4. The fee text ("SEVIS I-901: $350, paid by the athlete at fmjfee.com" etc.) renders as
     static copy with no payment form, payment button, or stored payment data.

### 2.7 CSV import/export

- **Data:** no schema change. Export serializes the current `recruits` result set (respecting
  active `Directory` filters) to CSV client-side. Import parses a CSV client-side and inserts
  rows via the existing authenticated Supabase client — no server component, no paid parsing
  service.
- **UI:** "Export CSV" and "Import CSV" buttons on `Directory.jsx`. Import shows a preview
  (row count + validation errors) before committing, given CSV import can create many rows at
  once (see Open Decision §5.7).
- **Acceptance criteria:**
  1. "Export CSV" downloads a `.csv` file with a header row and one data row per
     currently-filtered recruit, matching the on-screen `Directory` filter results by count.
  2. "Import CSV" with a valid sample file (checked into `docs/` or `tests/` as a fixture)
     creates the expected number of new `recruits` rows, confirmed by `Directory` count
     before/after.
  3. Import validates required fields (`first_name`, `last_name`, `high_school`, `class_year`,
     `position_category`, `position_primary`, `height_inches`, `weight_lbs`,
     `gpa_cumulative`) per row; a file with one invalid row reports that row's error and
     commits zero rows from that file (all-or-nothing per import, not partial).
  4. No external network call (no third-party CSV/parsing API) occurs during import or export —
     verified by code review.

### 2.8 Roster/scholarship tracking — not built this round

Evaluated and **not** included as an active feature. The NAIA 24.00 scholarship equivalency
cap and JV/varsity financial-aid segmentation are institutional compliance mechanics that don't
apply to a non-NAIA-member developmental program (§3, `[COLLEGE-INSTITUTION-ONLY]`). A simple
"Jets roster status" field (e.g. Practice Squad / Signed / Placed) might still be useful but
isn't specified by any existing UI or confirmed need — see Open Decision §5.5 before building
it.

---

## 3. Out-of-scope / deferred

| Blueprint feature | Tag | Reason |
|---|---|---|
| WhatsApp Business API (Meta Cloud API) live integration, webhook receiver | `[PAID]` `[EXTERNAL-ONLY]` | Bills per conversation beyond a small free monthly allotment; also requires a verified Meta Business account and public webhook hosting. Manual WhatsApp logging (§2.5) covers the actual need at zero cost. |
| Live InCred API integration | `[PAID]` `[EXTERNAL-ONLY]` | No public free API; InCred evaluations are a paid third-party service the athlete pays for. Manual checklist (§2.6) tracks status for free. |
| Live SEVIS/SEVP integration, DS-160 auto-fill | `[PAID]` `[EXTERNAL-ONLY]` | Federal systems restricted to DSOs at SEVP-certified institutions; the Jets are not one. Manual checklist (§2.6) covers tracking. |
| NAIA 24.00 scholarship equivalency cap + hard DB constraint | `[COLLEGE-INSTITUTION-ONLY]` | Applies to an NAIA member institution's own varsity athletic-aid budget. The Jets don't issue NAIA athletic scholarships. |
| JV/Varsity roster segmenter tied to the equivalency cap | `[COLLEGE-INSTITUTION-ONLY]` | Same reason — depends on the equivalency cap above. |
| NAIA 24-week season / mandatory off-day tracker | `[COLLEGE-INSTITUTION-ONLY]` | Governs an NAIA member's competition calendar, which the Jets don't run. |
| 16-week transfer-residency clock | `[COLLEGE-INSTITUTION-ONLY]` | Applies to a transfer student-athlete's new NAIA institution, not a developmental program. |
| Institutional repeat-course translation layer (NAIA Bylaw 25-B-08) | `[COLLEGE-INSTITUTION-ONLY]` | Requires a university registrar's local transcript policy; the Jets have no registrar. |
| Hard enforcement of NAIA/NCAA eligibility as a compliance gate | `[COLLEGE-INSTITUTION-ONLY]` | The Jets cannot certify eligibility — only the enrolling institution's compliance office can. §2.3 keeps the calculation as advisory only. |
| Bidirectional REST sync with NCSA | `[EXTERNAL-ONLY]` | No public/free partner API; would require a paid vendor relationship. CSV import (§2.7) covers generic bulk ingestion instead. |
| Bulk ingestion from PPI Recruits, Gridiron Imports, NFL Academy, ProKick Australia | `[EXTERNAL-ONLY]` | No public APIs exist for these organizations. CSV import (§2.7) is the free general-purpose substitute. |
| Highlight-video filming/metadata standards enforcement (camera angle, target markers) | `[OVER-SCOPE]` | A coaching/production policy, not something a CRM can check or enforce in software. |
| Automated segmented drip-messaging sequences | `[OVER-SCOPE]` | Adds scheduling complexity and risks tripping Gmail's free-tier sending limits (~500/day); not requested, defer until manual logging proves the need. |
| Email client sidebar plugins (Gmail/Outlook) | `[OVER-SCOPE]` | The existing Gmail-SMTP relay + auto-logging already satisfies "log sent email to the recruit's profile" at no extra build cost. |
| Alumni/donor tracking module (post-graduation career, fundraising) | `[OVER-SCOPE]` | The `college_targets`/`Committed` status (§2.1) already captures the outcome the Jets actually care about — where an athlete landed. Donor/fundraising tracking is a different product; not requested. |

---

## 4. Branding

Current theme (`tailwind.config.js`: `jets.green #0b6e4f`, `jets.dark #0a1f1a`,
`jets.gold #d4a017`) does not match the live site. `ogdenjets.com` uses a bright teal/cyan
accent on dark navy/near-black backgrounds, with the tagline **"Football · Education · Life
Skills — your next level starts right here."**

- **Direction:** replace `jets.green` and `jets.gold` tokens with a teal/cyan primary
  (sampled from the screenshot at `ogdenjets.com_ (1).png` by the builder — do not reuse
  `#0b6e4f`/`#d4a017`) and a dark navy secondary for header/nav chrome. Keep the existing light
  content-card backgrounds (white cards on light gray, per current `Dashboard`/`Directory`
  layout) unless the human opts into a full dark theme (see Open Decision §5.3) — that's a
  bigger visual change than a token swap and should be called out separately if chosen.
- **Acceptance criteria:**
  1. `tailwind.config.js` `jets` tokens are replaced with teal/cyan + dark-navy values distinct
     from the current green/gold values.
  2. A repo-wide search for `jets-green` and `jets-gold` returns zero matches in `src/`
     (excluding this spec and any migration notes) after the rebrand — i.e. every button,
     link, and badge that used the old tokens now uses the new ones.
  3. The tagline "Football · Education · Life Skills" (or the exact ogdenjets.com wording)
     appears somewhere visible in the app shell (header or login screen).

---

## 5. Open decisions for the human

1. **Funnel direction confirmation.** §1 reconciles the blueprint by treating `recruits` as the
   *inbound* Jets-program funnel and adding `college_targets` (§2.1) as the *outbound*
   college-recruiting funnel. Confirm this two-sided model is actually what's wanted, versus
   the CRM being scoped to only one direction.
2. **International tracking depth.** §2.6 builds the full manual InCred + F-1/SEVIS checklist.
   Confirm the Jets currently serve (or expect to serve) international athletes before building
   this — if not, defer it entirely rather than shipping an unused table.
3. **Rebrand now vs. later.** §4 proposes a color/tagline swap in this build round. Confirm
   timing, and confirm whether a full dark-theme redesign is wanted or a light-theme token swap
   (teal/navy accents on the existing white cards) is sufficient.
4. **Extend existing tables vs. adopt blueprint schema wholesale.** This spec extends
   `recruits`/`interaction_logs` with new columns and satellite tables (`college_targets`,
   `international_checklist`) rather than migrating to the blueprint's `prospect`/
   `communication_log` naming. Confirm this is acceptable — it avoids a disruptive migration of
   the 8 live seeded recruits but means the DB won't match the blueprint's table names 1:1.
5. **Roster/scholarship status field.** §2.8 explicitly does not build anything here. Confirm
   whether any lightweight "Jets roster status" (e.g. Practice Squad / Signed / Placed at
   [college]) is wanted, and what "roster" means for a non-institution program, before scoping
   it in a future round.
6. **Eligibility helper framing/liability.** §2.3's NAIA eligibility badge is explicitly
   advisory, not a certification. Confirm coaching staff is comfortable it will never be read
   as an official NAIA determination, and that the disclaimer text is sufficient.
7. **CSV import safety.** §2.7 requires all-or-nothing import with a pre-commit preview because
   bulk-creating recruit records is a meaningfully destructive/irreversible action at scale.
   Confirm the preview-before-commit approach is sufficient, or whether import should be
   gated further (e.g. restricted to specific coaches).

---

## 6. Non-goals / free-tier guardrails

- **No paid APIs, ever.** WhatsApp Business Cloud API beyond its free tier, live InCred API,
  live SEVIS/SEVP integration, NCSA sync, or any other per-message/per-conversation/per-call
  paid service is out of scope for operation. Tracking a fee the athlete/family pays externally
  (InCred's $95–$190 tiers, the $350 SEVIS I-901 fee) is fine — that's free for the CRM to
  record.
- **Stay on existing free infra.** Supabase free-tier project limits apply (roughly: 500MB
  database storage, limited monthly egress, auto-pause after ~7 days of inactivity — already
  mitigated by the existing GitHub Action keep-alive). The new tables/columns in this spec are
  small text/boolean/date fields with negligible storage impact at the CRM's current scale
  (8 seeded recruits, low hundreds expected).
- **Gmail SMTP sending limits.** Personal Gmail App Password sending is capped around 500
  messages/day. No feature in this spec (including CSV import) should trigger bulk email sends;
  CSV import only creates recruit records, it does not email them.
- **No new paid npm packages, build services, or third-party model/API keys.** CSV
  parsing, if a library is used, must be a free/MIT-licensed package bundled at build time —
  no runtime calls to a hosted parsing API.
- **Vercel/GitHub Actions stay on free tier.** No feature in this spec requires upgrading
  either.
