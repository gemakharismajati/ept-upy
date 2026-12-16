-- ============================================================================
-- EPT UPY - Integrated English Proficiency Test Management System
-- Database Schema for Supabase (PostgreSQL 15+)
-- Pusat Bahasa Universitas PGRI Yogyakarta
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES & RBAC (Terhubung dengan auth.users Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    role VARCHAR(40) NOT NULL DEFAULT 'participant'
        CHECK (role IN ('super_admin', 'admin_pusat_bahasa', 'test_manager', 'item_writer', 'reviewer', 'proctor', 'participant')),
    identity_number VARCHAR(50), -- NIM / NIK
    participant_type VARCHAR(30) DEFAULT 'mahasiswa_upy'
        CHECK (participant_type IN ('mahasiswa_upy', 'sivitas_upy', 'alumni', 'umum')),
    study_program VARCHAR(150),
    faculty VARCHAR(150),
    institution VARCHAR(150) DEFAULT 'Universitas PGRI Yogyakarta',
    phone VARCHAR(30),
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. EPT PERIODS
CREATE TABLE IF NOT EXISTS public.ept_periods (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    registration_start TIMESTAMPTZ NOT NULL,
    registration_end TIMESTAMPTZ NOT NULL,
    test_start_date DATE NOT NULL,
    test_end_date DATE NOT NULL,
    total_quota INT NOT NULL DEFAULT 100,
    fee_amount NUMERIC(12,2) DEFAULT 0,
    requirements TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'scheduled', 'open_registration', 'full', 'closed', 'test_ongoing', 'completed', 'archived')),
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TEST SESSIONS
CREATE TABLE IF NOT EXISTS public.test_sessions (
    id BIGSERIAL PRIMARY KEY,
    ept_period_id BIGINT NOT NULL REFERENCES public.ept_periods(id) ON DELETE CASCADE,
    session_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    quota INT NOT NULL DEFAULT 50,
    registered_count INT NOT NULL DEFAULT 0,
    location_or_mode VARCHAR(150) DEFAULT 'Online IBT',
    require_webcam BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'open' CHECK (status IN ('scheduled', 'open', 'full', 'ongoing', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. REGISTRATIONS
CREATE TABLE IF NOT EXISTS public.registrations (
    id BIGSERIAL PRIMARY KEY,
    registration_number VARCHAR(50) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    ept_period_id BIGINT NOT NULL REFERENCES public.ept_periods(id) ON DELETE CASCADE,
    test_session_id BIGINT NOT NULL REFERENCES public.test_sessions(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'submitted'
        CHECK (status IN ('submitted', 'under_review', 'needs_correction', 'verified', 'rejected', 'cancelled')),
    attendance_status VARCHAR(20) DEFAULT 'pending' CHECK (attendance_status IN ('pending', 'attended', 'absent')),
    admin_notes TEXT,
    verified_by UUID REFERENCES public.profiles(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, ept_period_id)
);

-- 5. BANK SOAL (CATEGORIES, STIMULI, ITEMS, OPTIONS, REVIEWS)
CREATE TABLE IF NOT EXISTS public.question_categories (
    id BIGSERIAL PRIMARY KEY,
    section VARCHAR(20) NOT NULL CHECK (section IN ('listening', 'reading')),
    code VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.question_stimuli (
    id BIGSERIAL PRIMARY KEY,
    type VARCHAR(20) NOT NULL CHECK (type IN ('audio', 'passage', 'image')),
    title VARCHAR(150) NOT NULL,
    content TEXT,
    file_url TEXT,
    max_play_count INT DEFAULT 1,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.question_items (
    id BIGSERIAL PRIMARY KEY,
    item_code VARCHAR(50) UNIQUE NOT NULL,
    category_id BIGINT NOT NULL REFERENCES public.question_categories(id),
    stimulus_id BIGINT REFERENCES public.question_stimuli(id) ON DELETE SET NULL,
    question_text TEXT NOT NULL,
    difficulty VARCHAR(20) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    competency_tag VARCHAR(100),
    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'submitted_for_review', 'in_review', 'revision_required', 'approved', 'published', 'retired', 'archived')),
    current_version INT DEFAULT 1,
    created_by UUID REFERENCES public.profiles(id),
    approved_by UUID REFERENCES public.profiles(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.question_options (
    id BIGSERIAL PRIMARY KEY,
    question_item_id BIGINT NOT NULL REFERENCES public.question_items(id) ON DELETE CASCADE,
    option_label CHAR(1) NOT NULL CHECK (option_label IN ('A', 'B', 'C', 'D')),
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(question_item_id, option_label)
);

CREATE TABLE IF NOT EXISTS public.question_reviews (
    id BIGSERIAL PRIMARY KEY,
    question_item_id BIGINT NOT NULL REFERENCES public.question_items(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES public.profiles(id),
    decision VARCHAR(30) NOT NULL CHECK (decision IN ('approved', 'revision_required', 'rejected')),
    comments TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EXAM ATTEMPTS, ANSWERS, PROCTORING, RESULTS, CERTIFICATES
CREATE TABLE IF NOT EXISTS public.test_attempts (
    id BIGSERIAL PRIMARY KEY,
    attempt_token UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    registration_id BIGINT UNIQUE NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    test_session_id BIGINT NOT NULL REFERENCES public.test_sessions(id),
    status VARCHAR(30) NOT NULL DEFAULT 'in_progress'
        CHECK (status IN ('not_started', 'in_progress', 'paused_disconnected', 'submitted', 'auto_submitted', 'terminated')),
    started_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ,
    last_heartbeat_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.test_answers (
    id BIGSERIAL PRIMARY KEY,
    test_attempt_id BIGINT NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
    question_item_id BIGINT NOT NULL REFERENCES public.question_items(id),
    question_option_id BIGINT REFERENCES public.question_options(id),
    is_flagged BOOLEAN DEFAULT FALSE,
    is_correct BOOLEAN,
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(test_attempt_id, question_item_id)
);

CREATE TABLE IF NOT EXISTS public.proctor_incidents (
    id BIGSERIAL PRIMARY KEY,
    test_attempt_id BIGINT NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
    proctor_id UUID REFERENCES public.profiles(id),
    incident_type VARCHAR(40) NOT NULL,
    severity VARCHAR(20) DEFAULT 'low',
    description TEXT NOT NULL,
    action_taken VARCHAR(150),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.test_results (
    id BIGSERIAL PRIMARY KEY,
    test_attempt_id BIGINT UNIQUE NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    listening_correct INT DEFAULT 0,
    listening_total INT DEFAULT 0,
    listening_score NUMERIC(8,2) DEFAULT 0,
    reading_correct INT DEFAULT 0,
    reading_total INT DEFAULT 0,
    reading_score NUMERIC(8,2) DEFAULT 0,
    total_score NUMERIC(8,2) DEFAULT 0,
    score_type VARCHAR(20) DEFAULT 'raw',
    validation_status VARCHAR(20) DEFAULT 'validated',
    is_published BOOLEAN DEFAULT TRUE,
    published_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.certificates (
    id BIGSERIAL PRIMARY KEY,
    test_result_id BIGINT UNIQUE NOT NULL REFERENCES public.test_results(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    certificate_number VARCHAR(80) UNIQUE NOT NULL,
    verification_token UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    issued_date DATE DEFAULT CURRENT_DATE,
    valid_until DATE DEFAULT (CURRENT_DATE + INTERVAL '2 years'),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'reissued')),
    revocation_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(60),
    entity_id VARCHAR(60),
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- RPC FUNCTION: TRANSAKSIONAL QUOTA LOCK PENDAFTARAN SESI
-- ============================================================================
CREATE OR REPLACE FUNCTION public.register_for_session(
    p_user_id UUID,
    p_period_id BIGINT,
    p_session_id BIGINT
) RETURNS JSONB AS $$
DECLARE
    v_session RECORD;
    v_reg_number VARCHAR(50);
    v_reg_id BIGINT;
BEGIN
    SELECT * INTO v_session FROM public.test_sessions WHERE id = p_session_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Sesi ujian tidak ditemukan.');
    END IF;
    IF v_session.registered_count >= v_session.quota THEN
        RETURN jsonb_build_object('success', false, 'message', 'Kuota sesi sudah penuh.');
    END IF;

    v_reg_number := 'REG-EPT-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || LPAD((v_session.registered_count + 1)::TEXT, 4, '0');

    INSERT INTO public.registrations (registration_number, user_id, ept_period_id, test_session_id, status)
    VALUES (v_reg_number, p_user_id, p_period_id, p_session_id, 'submitted')
    RETURNING id INTO v_reg_id;

    UPDATE public.test_sessions
    SET registered_count = registered_count + 1,
        status = CASE WHEN registered_count + 1 >= quota THEN 'full' ELSE status END
    WHERE id = p_session_id;

    RETURN jsonb_build_object('success', true, 'registration_id', v_reg_id, 'registration_number', v_reg_number);
EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('success', false, 'message', 'Anda sudah terdaftar pada periode ini.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- TRIGGER AUTO-CREATE PROFILE SAAT SIGNUP SUPABASE AUTH
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'participant')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- SEED DATA AWAL (KATEGORI SOAL, PERIODE DEMO, & CONTOH SOAL APPROVED)
-- ============================================================================
INSERT INTO public.question_categories (section, code, name) VALUES
('listening', 'LST-P1', 'Part 1: Short Statements'),
('listening', 'LST-P2', 'Part 2: Conversations'),
('reading', 'RDG-P1', 'Part 1: Incomplete Sentences'),
('reading', 'RDG-P2', 'Part 2: Reading Comprehension')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.ept_periods (code, name, description, registration_start, registration_end, test_start_date, test_end_date, total_quota, fee_amount, requirements, status)
VALUES (
    'EPT-2027-01',
    'EPT UPY Periode Januari 2027',
    'Tes Kemampuan Bahasa Inggris resmi Pusat Bahasa Universitas PGRI Yogyakarta untuk mahasiswa, sivitas akademika, dan umum.',
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '30 days',
    CURRENT_DATE + INTERVAL '35 days',
    CURRENT_DATE + INTERVAL '37 days',
    120,
    0,
    'Email aktif, NIM/NIK, laptop/desktop, headset, dan koneksi internet stabil.',
    'open_registration'
) ON CONFLICT (code) DO NOTHING;

INSERT INTO public.test_sessions (ept_period_id, session_code, name, session_date, start_time, end_time, quota, location_or_mode, status)
SELECT id, 'EPT-2027-01-S1', 'Sesi Pagi (08.30 - 10.30 WIB)', CURRENT_DATE + INTERVAL '35 days', '08:30', '10:30', 60, 'Online IBT', 'open'
FROM public.ept_periods WHERE code = 'EPT-2027-01'
ON CONFLICT (session_code) DO NOTHING;

INSERT INTO public.test_sessions (ept_period_id, session_code, name, session_date, start_time, end_time, quota, location_or_mode, status)
SELECT id, 'EPT-2027-01-S2', 'Sesi Siang (13.00 - 15.00 WIB)', CURRENT_DATE + INTERVAL '35 days', '13:00', '15:00', 60, 'Online IBT', 'open'
FROM public.ept_periods WHERE code = 'EPT-2027-01'
ON CONFLICT (session_code) DO NOTHING;

-- Contoh Soal Reading Approved agar Exam Engine langsung bisa diuji
WITH cat AS (SELECT id FROM public.question_categories WHERE code = 'RDG-P1' LIMIT 1),
q1 AS (
    INSERT INTO public.question_items (item_code, category_id, question_text, difficulty, competency_tag, status)
    SELECT 'Q-RDG-0001', cat.id, 'The university language center _______ a new online English proficiency platform next semester.', 'easy', 'Grammar - Future Tense', 'approved'
    FROM cat ON CONFLICT (item_code) DO NOTHING RETURNING id
)
INSERT INTO public.question_options (question_item_id, option_label, option_text, is_correct)
SELECT id, 'A', 'will launch', true FROM q1
UNION ALL SELECT id, 'B', 'launched', false FROM q1
UNION ALL SELECT id, 'C', 'launching', false FROM q1
UNION ALL SELECT id, 'D', 'has launched', false FROM q1;

WITH cat AS (SELECT id FROM public.question_categories WHERE code = 'RDG-P1' LIMIT 1),
q2 AS (
    INSERT INTO public.question_items (item_code, category_id, question_text, difficulty, competency_tag, status)
    SELECT 'Q-RDG-0002', cat.id, 'All participants must bring their valid identification card _______ entering the examination room.', 'medium', 'Preposition', 'approved'
    FROM cat ON CONFLICT (item_code) DO NOTHING RETURNING id
)
INSERT INTO public.question_options (question_item_id, option_label, option_text, is_correct)
SELECT id, 'A', 'before', true FROM q2
UNION ALL SELECT id, 'B', 'between', false FROM q2
UNION ALL SELECT id, 'C', 'during', false FROM q2
UNION ALL SELECT id, 'D', 'since', false FROM q2;

INSERT INTO public.system_settings (key, value, description) VALUES
('institution_name', 'Universitas PGRI Yogyakarta', 'Nama resmi institusi'),
('unit_name', 'Pusat Bahasa Universitas PGRI Yogyakarta', 'Nama unit penyelenggara'),
('scoring_mode', 'raw_only', 'Mode penilaian default sebelum tabel scaled score disahkan'),
('certificate_prefix', 'CERT/PB-UPY', 'Prefix nomor sertifikat resmi')
ON CONFLICT (key) DO NOTHING;
