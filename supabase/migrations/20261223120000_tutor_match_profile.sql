-- Tutor matching profile. Additive only: every column is nullable, nothing existing changes.
-- Tutors fill this in once from their portal. The match engine reads it.
alter table tutors add column if not exists committed_through date;       -- last date they can commit to tutoring
alter table tutors add column if not exists vibe_tags text[];             -- e.g. bubbly, calm, direct, high energy
alter table tutors add column if not exists good_with text[];             -- e.g. anxious, behind, high achieving
alter table tutors add column if not exists languages text[];
alter table tutors add column if not exists background text;              -- optional, self described, soft signal only
alter table tutors add column if not exists about text;                   -- short note that can be shared with families
alter table tutors add column if not exists has_ipad boolean;
alter table tutors add column if not exists city text;
alter table tutors add column if not exists subject_comfort jsonb;        -- { "AP Calculus AB": "strong", ... }
alter table tutors add column if not exists away_dates text;              -- free text: finals, travel, breaks
alter table tutors add column if not exists profile_completed_at timestamptz;

-- What a family or Sahib asked for when the student closed (style, region, language, anything else).
alter table students add column if not exists match_prefs jsonb;          -- { style:[], language:'', region:'', notes:'' }
