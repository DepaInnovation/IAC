-- ============================================================================
-- IAC (Islamic Astronomy Center) — Relational Database Schema (7 Tables)
-- วิธีใช้: คัดลอกทั้งหมดไปวางใน Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- ลบตารางแบบเก่า (ถ้ามี)
DROP TABLE IF EXISTS public.iac_site_data CASCADE;

-- ----------------------------------------------------------------------------
-- 1. club_origin : ข้อมูลจุดเริ่มต้นชมรม (4 แขนงรอบดาว)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.club_origin (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  what_text TEXT NOT NULL DEFAULT '',
  founders_text TEXT NOT NULL DEFAULT '',
  purpose_text TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  facebook TEXT NOT NULL DEFAULT '',
  instagram TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2. advisors : คณะผู้บริหาร (director) และอาจารย์ที่ปรึกษา (advisor)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.advisors (
  id BIGSERIAL PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('director', 'advisor')),
  full_name TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  role_title TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT 'female' CHECK (gender IN ('male', 'female')),
  photo_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. generations : รุ่นสมาชิกชมรม (รุ่นที่ 1 – 20)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.generations (
  gen_number INTEGER PRIMARY KEY CHECK (gen_number >= 1 AND gen_number <= 50),
  label TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '',
  is_current BOOLEAN NOT NULL DEFAULT false
);

-- สร้างข้อมูลรุ่นที่ 1–20 ให้อัตโนมัติ
INSERT INTO public.generations (gen_number, label, is_current)
SELECT g, 'รุ่นที่ ' || g, (g = 20)
FROM generate_series(1, 20) AS g
ON CONFLICT (gen_number) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 4. departments : ฝ่ายงานของชมรม (5 ฝ่าย)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.departments (
  id TEXT PRIMARY KEY,
  short_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'book-open',
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO public.departments (id, short_name, full_name, icon_name, sort_order) VALUES
  ('academic',   'วิชาการ',        'ฝ่ายวิชาการ',                 'book-open', 1),
  ('recreation', 'สันทนาการ',      'ฝ่ายสันทนาการ',               'sparkles',  2),
  ('pr-doc',     'ประชาสัมพันธ์ฯ', 'ฝ่ายประชาสัมพันธ์และเอกสาร',   'megaphone', 3),
  ('media',      'มีเดีย',          'ฝ่ายมีเดีย',                   'camera',    4),
  ('facility',   'อาคารสถานที่',   'ฝ่ายอาคารสถานที่',            'house',     5)
ON CONFLICT (id) DO UPDATE SET
  short_name = EXCLUDED.short_name,
  full_name  = EXCLUDED.full_name,
  icon_name  = EXCLUDED.icon_name,
  sort_order = EXCLUDED.sort_order;

-- ----------------------------------------------------------------------------
-- 5. students : ประธานนักเรียน & สมาชิกนักเรียนแต่ละรุ่น/ฝ่าย
--    (เชื่อม FK ไปยัง generations และ departments)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
  id BIGSERIAL PRIMARY KEY,
  gen_number INTEGER NOT NULL REFERENCES public.generations(gen_number) ON DELETE CASCADE,
  department_id TEXT REFERENCES public.departments(id) ON DELETE SET NULL,
  member_type TEXT NOT NULL DEFAULT 'member' CHECK (member_type IN ('president', 'member')),
  full_name TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  role_title TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female')),
  photo_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_students_gen ON public.students(gen_number);
CREATE INDEX IF NOT EXISTS idx_students_dept ON public.students(department_id);

-- ----------------------------------------------------------------------------
-- 6. activities : กิจกรรมของแต่ละรุ่น (เชื่อม FK ไปยัง generations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activities (
  id BIGSERIAL PRIMARY KEY,
  gen_number INTEGER NOT NULL DEFAULT 20 REFERENCES public.generations(gen_number) ON DELETE CASCADE,
  activity_kind TEXT NOT NULL DEFAULT 'main' CHECK (activity_kind IN ('main', 'sub')),
  title TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  event_date TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL DEFAULT 'pos-top' CHECK (position IN ('pos-top', 'pos-mid', 'pos-bottom')),
  description TEXT NOT NULL DEFAULT '',
  cover_photo_url TEXT NOT NULL DEFAULT '',
  social_link TEXT NOT NULL DEFAULT '',
  social_label TEXT NOT NULL DEFAULT 'ลิงก์คลิปที่ลงในไอจีและรูปที่ลง',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activities_gen ON public.activities(gen_number);

-- ----------------------------------------------------------------------------
-- 7. activity_photos : รูปภาพแกลเลอรีหลายรูปของแต่ละกิจกรรม (เชื่อม FK -> activities)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_photos (
  id BIGSERIAL PRIMARY KEY,
  activity_id BIGINT NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_activity_photos_act ON public.activity_photos(activity_id);

-- ----------------------------------------------------------------------------
-- 8. constellations : กลุ่มดาวบนหน้าหลัก (รูป, จุดดาว, เส้นเชื่อม, พิกัด Art)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.constellations (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ar TEXT NOT NULL DEFAULT '',
  name_th TEXT NOT NULL DEFAULT '',
  is_zodiac BOOLEAN NOT NULL DEFAULT false,
  fact TEXT NOT NULL DEFAULT '',
  art_url TEXT NOT NULL DEFAULT '',
  label_pos JSONB NOT NULL DEFAULT '{"x":50,"y":50}'::jsonb,
  stars JSONB NOT NULL DEFAULT '[]'::jsonb,
  lines JSONB NOT NULL DEFAULT '[]'::jsonb,
  art_anchors JSONB NOT NULL DEFAULT '[]'::jsonb,
  art_override JSONB NOT NULL DEFAULT '{"dx":0,"dy":0,"scaleX":1,"scaleY":1,"rot":0}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 9. astronomers : นักดาราศาสตร์อิสลามบนหน้าหลัก (Featured Islamic Astronomers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.astronomers (
  id BIGSERIAL PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL DEFAULT '',
  full_name TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  photo_position TEXT NOT NULL DEFAULT 'center center',
  masterwork TEXT NOT NULL DEFAULT '',
  key_discovery TEXT NOT NULL DEFAULT '',
  global_legacy TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.astronomers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read astronomers" ON public.astronomers;
CREATE POLICY "Public read astronomers" ON public.astronomers FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write astronomers" ON public.astronomers;
CREATE POLICY "Admin write astronomers" ON public.astronomers FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- STORAGE BUCKET: iac-media (เก็บรูปสมาชิกและรูปกิจกรรม)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'iac-media',
  'iac-media',
  true,
  10485760,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read iac-media" ON storage.objects;
CREATE POLICY "Public read iac-media"
  ON storage.objects FOR SELECT USING (bucket_id = 'iac-media');

DROP POLICY IF EXISTS "Admin upload iac-media" ON storage.objects;
CREATE POLICY "Admin upload iac-media"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'iac-media');

DROP POLICY IF EXISTS "Admin update iac-media" ON storage.objects;
CREATE POLICY "Admin update iac-media"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'iac-media');

DROP POLICY IF EXISTS "Admin delete iac-media" ON storage.objects;
CREATE POLICY "Admin delete iac-media"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'iac-media');
