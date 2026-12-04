-- ==============================================================================
-- UNIVERSITY RECORDS SYSTEM - RELATIONAL DATABASE SCHEMA (PostgreSQL 16)
-- Assignment: Secure Access Control (TDTU FIT 2026-2027)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "citext";

-- 2. DROP EXISTING OBJECTS (IN REVERSE DEPENDENCY ORDER)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS grades CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS course_lecturers CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP FUNCTION IF EXISTS prevent_audit_log_tampering() CASCADE;

-- ==============================================================================
-- 3. TABLES DEFINITION
-- ==============================================================================

-- 3.1. USERS TABLE
-- Stores credentials and account status. Passwords MUST be hashed (T05).
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username CITEXT UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email CITEXT UNIQUE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2. ROLES TABLE
-- Predefined system roles: student, lecturer, registrar, auditor, admin
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

-- 3.3. USER_ROLES JUNCTION TABLE
-- Supports many-to-many role assignments ("A user may have more than one role")
CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id INT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- 3.4. STUDENTS TABLE
-- Student profile linked 1-1 with user account.
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5. COURSES TABLE
-- Academic courses catalog
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(150) NOT NULL,
    credits INT NOT NULL CHECK (credits > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.6. COURSE_LECTURERS JUNCTION TABLE
-- Maps lecturers to assigned courses. Crucial for T09, T10, T11.
CREATE TABLE course_lecturers (
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    lecturer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (course_id, lecturer_id)
);

-- 3.7. ENROLLMENTS TABLE
-- Connects students to enrolled courses per semester. Managed by Registrar (T12).
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    semester VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ENROLLED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_course_semester UNIQUE (student_id, course_id, semester)
);

-- 3.8. GRADES TABLE (Option B: Midterm, Final, Total)
-- Grades for an enrollment. Modified only by assigned lecturer (T10, T11).
CREATE TABLE grades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enrollment_id UUID UNIQUE NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    midterm_score NUMERIC(4, 2) CHECK (midterm_score IS NULL OR (midterm_score >= 0.0 AND midterm_score <= 10.0)),
    final_score NUMERIC(4, 2) CHECK (final_score IS NULL OR (final_score >= 0.0 AND final_score <= 10.0)),
    total_score NUMERIC(4, 2) CHECK (total_score IS NULL OR (total_score >= 0.0 AND total_score <= 10.0)),
    letter_grade VARCHAR(2) GENERATED ALWAYS AS (
        CASE 
            WHEN total_score IS NULL THEN NULL
            WHEN final_score IS NOT NULL AND final_score < 1.0 THEN 'F'
            WHEN total_score >= 9.0 THEN 'A+'
            WHEN total_score >= 8.5 THEN 'A'
            WHEN total_score >= 8.0 THEN 'B+'
            WHEN total_score >= 7.0 THEN 'B'
            WHEN total_score >= 6.5 THEN 'C+'
            WHEN total_score >= 5.5 THEN 'C'
            WHEN total_score >= 5.0 THEN 'D+'
            WHEN total_score >= 4.0 THEN 'D'
            ELSE 'F'
        END
    ) STORED,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.9. AUDIT_LOGS TABLE (Append-Only)
-- Records sensitive events. Readable by Security Auditor (T14).
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    acting_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    acting_username VARCHAR(100) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    target_resource VARCHAR(150) NOT NULL,
    result VARCHAR(20) NOT NULL CHECK (result IN ('SUCCESS', 'REJECTED', 'FAILED')),
    details JSONB
);

-- ==============================================================================
-- 4. PERFORMANCE & LOOKUP INDEXES
-- ==============================================================================

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_students_student_code ON students(student_code);
CREATE INDEX idx_course_lecturers_lecturer ON course_lecturers(lecturer_id);
CREATE INDEX idx_course_lecturers_course ON course_lecturers(course_id);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_grades_enrollment ON grades(enrollment_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_acting_user ON audit_logs(acting_user_id);
CREATE INDEX idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX idx_audit_logs_details_gin ON audit_logs USING GIN (details);

-- ==============================================================================
-- 5. DATABASE LEVEL SECURITY: APPEND-ONLY AUDIT LOG TRIGGER
-- ==============================================================================

CREATE OR REPLACE FUNCTION prevent_audit_log_tampering()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Security Policy Violation: audit_logs table is append-only. UPDATE and DELETE operations are strictly prohibited.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_protect_audit_logs
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_tampering();
