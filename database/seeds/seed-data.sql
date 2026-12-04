-- ==============================================================================
-- UNIVERSITY RECORDS SYSTEM - COMPREHENSIVE SEED DATA (PostgreSQL 16)
-- Assignment: Secure Access Control (TDTU FIT 2026-2027)
-- Default password for all seed accounts: 'Password123!'
-- Hashed via bcrypt ($2b$12$)
-- ==============================================================================

-- 1. INSERT ROLES
INSERT INTO roles (name, description) VALUES
('admin', 'System Administrator - manages accounts and roles; cannot access academic grades'),
('auditor', 'Security Auditor - inspects audit logs and access control configuration; read-only'),
('registrar', 'Registrar - manages student profiles and enrollments; can view grades but not edit'),
('lecturer', 'Lecturer - manages course rosters and submits/updates grades for assigned courses'),
('student', 'Student - views personal profile, enrollments, and grades; updates contact info')
ON CONFLICT (name) DO NOTHING;

-- 2. INSERT USERS
-- Password for all accounts: 'Password123!'
-- Hash: $2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna
INSERT INTO users (id, username, password_hash, email, is_active) VALUES
('11111111-1111-1111-1111-111111111111', 'admin_user', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'admin@tdtu.edu.vn', TRUE),
('22222222-2222-2222-2222-222222222222', 'auditor_user', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'auditor@tdtu.edu.vn', TRUE),
('33333333-3333-3333-3333-333333333333', 'registrar_user', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'registrar@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444441', 'lecturer1', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'lecturer1@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444442', 'lecturer2', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'lecturer2@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444443', 'gv.nguyenvanan', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'an.nguyen@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444444', 'gv.tranthibich', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'bich.tran@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444445', 'gv.lehoangcuong', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'cuong.le@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444446', 'gv.phamthidzung', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'dung.pham@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444447', 'gv.vuvandat', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'dat.vu@tdtu.edu.vn', TRUE),
('44444444-4444-4444-4444-444444444448', 'gv.hoangthien', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'thien.hoang@tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555551', 'student1', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'student1@tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555552', 'student2', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'student2@tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555553', 'disabled_student', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', 'disabled@tdtu.edu.vn', FALSE),
('55555555-5555-5555-5555-555555555554', '523h0094', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '523h0094@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555555', '523h0097', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '523h0097@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555556', '522h0004', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0004@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555557', '522h0005', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0005@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555558', '522h0006', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0006@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555559', '522h0007', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0007@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555560', '522h0008', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0008@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555561', '522h0009', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0009@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555562', '522h0010', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0010@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555563', '522h0011', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0011@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555564', '522h0012', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0012@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555565', '522h0013', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0013@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555566', '522h0014', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0014@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555567', '522h0015', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0015@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555568', '522h0016', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0016@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555569', '522h0017', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0017@student.tdtu.edu.vn', TRUE),
('55555555-5555-5555-5555-555555555570', '522h0018', '$2b$12$192Ii.uAVJnAGwLczoCgyu.IjZAxVZh0M8DS6alXDJH5gaLGCZUna', '522h0018@student.tdtu.edu.vn', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 3. ASSIGN ROLES
INSERT INTO user_roles (user_id, role_id) SELECT '11111111-1111-1111-1111-111111111111', id FROM roles WHERE name = 'admin' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '22222222-2222-2222-2222-222222222222', id FROM roles WHERE name = 'auditor' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '33333333-3333-3333-3333-333333333333', id FROM roles WHERE name = 'registrar' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444441', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444442', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444443', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444444', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444445', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444446', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444447', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '44444444-4444-4444-4444-444444444448', id FROM roles WHERE name = 'lecturer' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555551', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555552', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555553', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555554', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555555', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555556', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555557', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555558', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555559', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555560', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555561', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555562', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555563', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555564', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555565', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555566', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555567', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555568', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555569', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;
INSERT INTO user_roles (user_id, role_id) SELECT '55555555-5555-5555-5555-555555555570', id FROM roles WHERE name = 'student' ON CONFLICT DO NOTHING;

-- 4. INSERT STUDENTS
INSERT INTO students (id, user_id, student_code, full_name, phone, address) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '55555555-5555-5555-5555-555555555551', '522H0001', 'Nguyen Van A', '0901234567', '19 Nguyen Huu Tho, Tan Phong, Quan 7, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '55555555-5555-5555-5555-555555555552', '522H0002', 'Tran Thi B', '0912345678', '98 Nguyen Huu Tho, Tan Phong, Quan 7, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '55555555-5555-5555-5555-555555555553', '522H0003', 'Le Van C (Disabled)', '0922334455', 'District 7, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '55555555-5555-5555-5555-555555555554', '523H0094', 'Nguyen Quoc Thang', '0931112233', 'District 7, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '55555555-5555-5555-5555-555555555555', '523H0097', 'Nguyen Cong Thinh', '0932223344', 'District 7, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '55555555-5555-5555-5555-555555555556', '522H0004', 'Pham Minh Duc', '0933334455', 'Quan 1, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '55555555-5555-5555-5555-555555555557', '522H0005', 'Le Thi Mai', '0934445566', 'Quan 3, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', '55555555-5555-5555-5555-555555555558', '522H0006', 'Hoang Quoc Bao', '0935556677', 'Quan 4, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', '55555555-5555-5555-5555-555555555559', '522H0007', 'Do Quynh Nhu', '0936667788', 'Quan 5, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', '55555555-5555-5555-5555-555555555560', '522H0008', 'Vu Tuan Kiet', '0937778899', 'Quan 7, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa11', '55555555-5555-5555-5555-555555555561', '522H0009', 'Bui Thi Thu Trang', '0938889900', 'Quan 8, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa12', '55555555-5555-5555-5555-555555555562', '522H0010', 'Truong Van Hung', '0941112233', 'Quan 10, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa13', '55555555-5555-5555-5555-555555555563', '522H0011', 'Dinh Ngoc Anh', '0942223344', 'Binh Thanh, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa14', '55555555-5555-5555-5555-555555555564', '522H0012', 'Phan Gia Huy', '0943334455', 'Phu Nhuan, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa15', '55555555-5555-5555-5555-555555555565', '522H0013', 'Vo Khanh Linh', '0944445566', 'Tan Binh, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa16', '55555555-5555-5555-5555-555555555566', '522H0014', 'Ngo Hai Dang', '0945556677', 'Go Vap, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa17', '55555555-5555-5555-5555-555555555567', '522H0015', 'Dang Thuy Duong', '0946667788', 'Thu Duc, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa18', '55555555-5555-5555-5555-555555555568', '522H0016', 'Duong Quoc Huy', '0947778899', 'Nha Be, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa19', '55555555-5555-5555-5555-555555555569', '522H0017', 'Ly Gia Man', '0948889900', 'Binh Chanh, TP.HCM'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa20', '55555555-5555-5555-5555-555555555570', '522H0018', 'Mai Trung Tin', '0951112233', 'Quan 7, TP.HCM')
ON CONFLICT (id) DO NOTHING;

-- 5. INSERT COURSES
INSERT INTO courses (id, course_code, course_name, credits) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '503001', 'Software Security & Secure Coding', 3),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '503002', 'Advanced Database Systems', 4),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '503003', 'Computer Networks & Security', 3),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '503004', 'Applied Cryptography', 3),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '503005', 'Secure Web Application Development', 3),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '503006', 'Operating System Security & Malware', 3),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb7', '503007', 'Software Testing & Quality Assurance', 3),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb8', '503008', 'Distributed Software Architecture', 4)
ON CONFLICT (id) DO NOTHING;

-- 6. ASSIGN LECTURERS TO COURSES
INSERT INTO course_lecturers (course_id, lecturer_id) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '44444444-4444-4444-4444-444444444441'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '44444444-4444-4444-4444-444444444443'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '44444444-4444-4444-4444-444444444442'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '44444444-4444-4444-4444-444444444444'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '44444444-4444-4444-4444-444444444441'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '44444444-4444-4444-4444-444444444445'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '44444444-4444-4444-4444-444444444447'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '44444444-4444-4444-4444-444444444446'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '44444444-4444-4444-4444-444444444443'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb7', '44444444-4444-4444-4444-444444444446'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb8', '44444444-4444-4444-4444-444444444448')
ON CONFLICT DO NOTHING;

-- 7. ENROLLMENTS
INSERT INTO enrollments (id, student_id, course_id, semester, status) VALUES
('cccccccc-cccc-cccc-cccc-ccccccccccc1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-ccccccccccc2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-ccccccccccc3', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000005', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000006', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000007', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000008', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000009', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000010', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000011', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa11', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000012', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa12', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000013', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa13', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000014', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa14', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000015', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa15', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000016', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa16', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000017', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa17', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000018', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa18', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000019', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa19', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000020', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000021', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000022', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000023', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000024', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000025', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000026', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000027', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000028', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa11', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000029', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa12', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000030', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa20', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000031', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000032', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000033', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000034', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000035', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa13', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000036', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa14', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000037', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa15', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000038', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa16', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '2025-2026-HK2', 'COMPLETED'),
('cccccccc-cccc-cccc-cccc-000000000039', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000040', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000041', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000042', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000043', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000044', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa17', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000045', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000046', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000047', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000048', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa10', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000049', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa18', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5', '2026-2027-HK1', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000050', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000051', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000052', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000053', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000054', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa12', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb6', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000055', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb7', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000056', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb7', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000057', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb7', '2026-2027-HK2', 'ENROLLED'),
('cccccccc-cccc-cccc-cccc-000000000058', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa14', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb7', '2026-2027-HK2', 'ENROLLED')
ON CONFLICT (id) DO NOTHING;

-- 8. GRADES (Option B: 0.4 * Midterm + 0.6 * Final)
INSERT INTO grades (id, enrollment_id, midterm_score, final_score, total_score, updated_by) VALUES
('dddddddd-dddd-dddd-dddd-ddddddddddd1', 'cccccccc-cccc-cccc-cccc-ccccccccccc1', 8.50, 9.00, 8.80, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-ddddddddddd3', 'cccccccc-cccc-cccc-cccc-ccccccccccc2', 8.00, NULL, NULL, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-ddddddddddd2', 'cccccccc-cccc-cccc-cccc-ccccccccccc3', 7.00, 7.50, 7.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000004', 'cccccccc-cccc-cccc-cccc-000000000004', 9.50, 9.50, 9.50, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000005', 'cccccccc-cccc-cccc-cccc-000000000005', 9.00, 9.20, 9.12, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000006', 'cccccccc-cccc-cccc-cccc-000000000006', 6.50, 7.00, 6.80, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000007', 'cccccccc-cccc-cccc-cccc-000000000007', 8.00, 8.50, 8.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000008', 'cccccccc-cccc-cccc-cccc-000000000008', 5.00, 5.50, 5.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000009', 'cccccccc-cccc-cccc-cccc-000000000009', 7.50, 8.00, 7.80, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000010', 'cccccccc-cccc-cccc-cccc-000000000010', 4.00, 3.50, 3.70, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000011', 'cccccccc-cccc-cccc-cccc-000000000011', 8.50, 8.00, 8.20, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000012', 'cccccccc-cccc-cccc-cccc-000000000012', 6.00, 6.50, 6.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000013', 'cccccccc-cccc-cccc-cccc-000000000013', 7.50, 7.00, 7.20, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000014', 'cccccccc-cccc-cccc-cccc-000000000014', 9.00, 8.50, 8.70, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000015', 'cccccccc-cccc-cccc-cccc-000000000015', 7.00, 8.00, 7.60, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000016', 'cccccccc-cccc-cccc-cccc-000000000016', 8.00, 9.00, 8.60, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000017', 'cccccccc-cccc-cccc-cccc-000000000017', 5.50, 5.00, 5.20, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000018', 'cccccccc-cccc-cccc-cccc-000000000018', 6.50, 6.00, 6.20, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000019', 'cccccccc-cccc-cccc-cccc-000000000019', 9.80, 10.00, 9.92, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000020', 'cccccccc-cccc-cccc-cccc-000000000020', 6.50, 7.00, 6.80, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000021', 'cccccccc-cccc-cccc-cccc-000000000021', 9.00, 9.50, 9.30, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000022', 'cccccccc-cccc-cccc-cccc-000000000022', 8.50, 9.00, 8.80, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000023', 'cccccccc-cccc-cccc-cccc-000000000023', 7.00, 7.50, 7.30, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000024', 'cccccccc-cccc-cccc-cccc-000000000024', 5.50, 6.00, 5.80, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000025', 'cccccccc-cccc-cccc-cccc-000000000025', 8.50, 8.00, 8.20, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000026', 'cccccccc-cccc-cccc-cccc-000000000026', 4.50, 4.00, 4.20, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000027', 'cccccccc-cccc-cccc-cccc-000000000027', 7.50, 8.00, 7.80, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000028', 'cccccccc-cccc-cccc-cccc-000000000028', 9.00, 8.50, 8.70, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000029', 'cccccccc-cccc-cccc-cccc-000000000029', 7.00, 6.50, 6.70, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000030', 'cccccccc-cccc-cccc-cccc-000000000030', 8.00, 8.50, 8.30, '44444444-4444-4444-4444-444444444442'),
('dddddddd-dddd-dddd-dddd-000000000031', 'cccccccc-cccc-cccc-cccc-000000000031', 7.50, 8.00, 7.80, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000032', 'cccccccc-cccc-cccc-cccc-000000000032', 8.50, 9.00, 8.80, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000033', 'cccccccc-cccc-cccc-cccc-000000000033', 8.00, 8.50, 8.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000034', 'cccccccc-cccc-cccc-cccc-000000000034', 6.00, 6.50, 6.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000035', 'cccccccc-cccc-cccc-cccc-000000000035', 8.00, 7.50, 7.70, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000036', 'cccccccc-cccc-cccc-cccc-000000000036', 9.00, 9.50, 9.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000037', 'cccccccc-cccc-cccc-cccc-000000000037', 7.50, 7.00, 7.20, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000038', 'cccccccc-cccc-cccc-cccc-000000000038', 5.00, 5.50, 5.30, '44444444-4444-4444-4444-444444444441'),
('dddddddd-dddd-dddd-dddd-000000000039', 'cccccccc-cccc-cccc-cccc-000000000039', 9.00, 9.50, 9.30, '44444444-4444-4444-4444-444444444447'),
('dddddddd-dddd-dddd-dddd-000000000040', 'cccccccc-cccc-cccc-cccc-000000000040', 8.50, 9.00, 8.80, '44444444-4444-4444-4444-444444444447'),
('dddddddd-dddd-dddd-dddd-000000000041', 'cccccccc-cccc-cccc-cccc-000000000041', 7.50, 8.00, 7.80, '44444444-4444-4444-4444-444444444447'),
('dddddddd-dddd-dddd-dddd-000000000042', 'cccccccc-cccc-cccc-cccc-000000000042', 6.50, 7.00, 6.80, '44444444-4444-4444-4444-444444444447'),
('dddddddd-dddd-dddd-dddd-000000000043', 'cccccccc-cccc-cccc-cccc-000000000043', 8.00, 8.50, 8.30, '44444444-4444-4444-4444-444444444447'),
('dddddddd-dddd-dddd-dddd-000000000044', 'cccccccc-cccc-cccc-cccc-000000000044', 7.00, 6.50, 6.70, '44444444-4444-4444-4444-444444444447'),
('dddddddd-dddd-dddd-dddd-000000000045', 'cccccccc-cccc-cccc-cccc-000000000045', 10.00, 9.50, 9.70, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000046', 'cccccccc-cccc-cccc-cccc-000000000046', 9.00, 9.00, 9.00, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000047', 'cccccccc-cccc-cccc-cccc-000000000047', 8.00, 8.50, 8.30, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000048', 'cccccccc-cccc-cccc-cccc-000000000048', 6.00, 6.50, 6.30, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000049', 'cccccccc-cccc-cccc-cccc-000000000049', 7.50, 7.00, 7.20, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000050', 'cccccccc-cccc-cccc-cccc-000000000050', 9.00, NULL, NULL, '44444444-4444-4444-4444-444444444443'),
('dddddddd-dddd-dddd-dddd-000000000051', 'cccccccc-cccc-cccc-cccc-000000000051', 8.50, NULL, NULL, '44444444-4444-4444-4444-444444444443'),
('dddddddd-dddd-dddd-dddd-000000000052', 'cccccccc-cccc-cccc-cccc-000000000052', 7.50, NULL, NULL, '44444444-4444-4444-4444-444444444443'),
('dddddddd-dddd-dddd-dddd-000000000053', 'cccccccc-cccc-cccc-cccc-000000000053', 6.50, NULL, NULL, '44444444-4444-4444-4444-444444444443'),
('dddddddd-dddd-dddd-dddd-000000000054', 'cccccccc-cccc-cccc-cccc-000000000054', 8.00, NULL, NULL, '44444444-4444-4444-4444-444444444443'),
('dddddddd-dddd-dddd-dddd-000000000055', 'cccccccc-cccc-cccc-cccc-000000000055', 9.50, NULL, NULL, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000056', 'cccccccc-cccc-cccc-cccc-000000000056', 9.00, NULL, NULL, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000057', 'cccccccc-cccc-cccc-cccc-000000000057', 8.00, NULL, NULL, '44444444-4444-4444-4444-444444444446'),
('dddddddd-dddd-dddd-dddd-000000000058', 'cccccccc-cccc-cccc-cccc-000000000058', 8.50, NULL, NULL, '44444444-4444-4444-4444-444444444446')
ON CONFLICT (id) DO NOTHING;

-- 9. COMPREHENSIVE FORENSIC AUDIT LOG ENTRIES
INSERT INTO audit_logs (id, timestamp, acting_user_id, acting_username, event_type, target_resource, result, details) VALUES
('eeeeeeee-eeee-eeee-eeee-000000000001', '2026-11-01 08:00:00+07', '11111111-1111-1111-1111-111111111111', 'admin_user', 'SYSTEM_INITIALIZED', 'system:database', 'SUCCESS', '{"action": "Initial database seed completed", "ip": "127.0.0.1"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000002', '2026-11-01 08:30:15+07', '11111111-1111-1111-1111-111111111111', 'admin_user', 'ROLE_ASSIGNED', 'user_roles:gv.nguyenvanan', 'SUCCESS', '{"role": "lecturer", "assigned_by": "admin_user", "ip": "10.0.1.10"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000003', '2026-11-02 09:12:00+07', '44444444-4444-4444-4444-444444444441', 'lecturer1', 'LOGIN_SUCCESS', 'auth:session', 'SUCCESS', '{"username": "lecturer1", "ip": "172.16.0.45", "user_agent": "Mozilla/5.0"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000004', '2026-11-02 09:15:20+07', '44444444-4444-4444-4444-444444444441', 'lecturer1', 'GRADE_CREATED', 'grades:dddddddd-dddd-dddd-dddd-ddddddddddd1', 'SUCCESS', '{"course_code": "503001", "student_code": "522H0001", "midterm": 8.5, "final": 9.0}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000005', '2026-11-02 09:20:44+07', '44444444-4444-4444-4444-444444444441', 'lecturer1', 'GRADE_CREATED', 'grades:dddddddd-dddd-dddd-dddd-ddddddddddd2', 'SUCCESS', '{"course_code": "503001", "student_code": "523H0094", "midterm": 9.5, "final": 9.5}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000006', '2026-11-02 09:25:10+07', '44444444-4444-4444-4444-444444444441', 'lecturer1', 'GRADE_CREATED', 'grades:dddddddd-dddd-dddd-dddd-000000000004', 'SUCCESS', '{"course_code": "503001", "student_code": "523H0097", "midterm": 9.0, "final": 9.2}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000007', '2026-11-03 14:02:11+07', '55555555-5555-5555-5555-555555555551', 'student1', 'LOGIN_SUCCESS', 'auth:session', 'SUCCESS', '{"username": "student1", "ip": "115.78.10.22", "user_agent": "Chrome/124.0"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000008', '2026-11-03 14:05:30+07', '55555555-5555-5555-5555-555555555551', 'student1', 'ACCESS_DENIED_IDOR', 'grades:dddddddd-dddd-dddd-dddd-000000000003', 'REJECTED', '{"reason": "Tenant boundary violation: Student 522H0001 attempted to access grades of Student 523H0094", "ip": "115.78.10.22"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000009', '2026-11-04 10:11:05+07', NULL, 'unknown_attacker', 'LOGIN_FAILED', 'auth:login', 'FAILED', '{"username": "admin_user", "reason": "Invalid password attempt", "ip": "203.113.152.1"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000010', '2026-11-04 10:11:15+07', NULL, 'unknown_attacker', 'LOGIN_FAILED', 'auth:login', 'FAILED', '{"username": "admin_user", "reason": "Brute-force velocity threshold reached", "ip": "203.113.152.1"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000011', '2026-11-04 11:00:00+07', '11111111-1111-1111-1111-111111111111', 'admin_user', 'ACCOUNT_DISABLED', 'users:55555555-5555-5555-5555-555555555553', 'SUCCESS', '{"target_user": "disabled_student", "reason": "Academic suspension / Security hold"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000012', '2026-11-05 15:30:00+07', '33333333-3333-3333-3333-333333333333', 'registrar_user', 'ENROLLMENT_CREATED', 'enrollments:cccccccc-cccc-cccc-cccc-ccccccccccc1', 'SUCCESS', '{"student_code": "522H0001", "course_code": "503001", "semester": "2026-2027-HK1"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000013', '2026-11-06 08:45:12+07', '44444444-4444-4444-4444-444444444442', 'lecturer2', 'GRADE_MODIFIED', 'grades:dddddddd-dddd-dddd-dddd-000000000019', 'SUCCESS', '{"course_code": "503002", "student_code": "522H0001", "old_final": 8.0, "new_final": 8.5, "reason": "Post-exam appeal review"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000014', '2026-11-07 16:20:00+07', '22222222-2222-2222-2222-222222222222', 'auditor_user', 'AUDIT_INSPECTION', 'audit_logs:range_export', 'SUCCESS', '{"action": "Exported forensic audit logs for compliance review", "records_viewed": 14}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000015', '2026-11-08 09:00:22+07', '55555555-5555-5555-5555-555555555554', '523h0094', 'LOGIN_SUCCESS', 'auth:session', 'SUCCESS', '{"username": "523h0094", "ip": "14.161.22.8", "user_agent": "Firefox/125.0"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000016', '2026-11-08 09:05:00+07', '55555555-5555-5555-5555-555555555554', '523h0094', 'PROFILE_UPDATED', 'students:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'SUCCESS', '{"updated_fields": ["phone", "address"], "ip": "14.161.22.8"}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000017', '2026-11-09 13:40:00+07', '44444444-4444-4444-4444-444444444446', 'gv.phamthidzung', 'GRADE_CREATED', 'grades:dddddddd-dddd-dddd-dddd-000000000039', 'SUCCESS', '{"course_code": "503005", "student_code": "523H0094", "midterm": 10.0, "final": 9.5}'::jsonb),
('eeeeeeee-eeee-eeee-eeee-000000000018', '2026-11-10 10:00:00+07', '11111111-1111-1111-1111-111111111111', 'admin_user', 'ACCESS_DENIED_GRADE', 'grades:all', 'REJECTED', '{"reason": "SoD Policy Violation: Administrator role cannot access academic evaluation grades", "ip": "10.0.1.10"}'::jsonb)
ON CONFLICT (id) DO NOTHING;
