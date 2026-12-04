export interface Role {
  id: number;
  name: string;
  description?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  is_active: boolean;
  roles: Role[];
  created_at?: string;
}

export interface Student {
  id: string;
  user_id: string;
  student_code: string;
  full_name: string;
  phone?: string | null;
  address?: string | null;
}

export interface Course {
  id: string;
  course_code: string;
  course_name: string;
  credits: number;
  lecturers?: Array<{ id: string; username: string }>;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  semester: string;
  status: string;
  student_code?: string | null;
  student_name?: string | null;
  course_code?: string | null;
  course_name?: string | null;
  credits?: number | null;
}

export interface Grade {
  id: string;
  enrollment_id: string;
  midterm_score?: number | null;
  final_score?: number | null;
  total_score?: number | null;
  letter_grade?: string | null;
  evaluation?: string | null;
  gpa_scale_4?: number | null;
  updated_at: string;
  course_code?: string | null;
  course_name?: string | null;
  credits?: number | null;
  semester?: string | null;
  student_code?: string | null;
  student_name?: string | null;
  updated_by_id?: string | null;
  updated_by_name?: string | null;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  acting_user_id?: string | null;
  acting_username: string;
  event_type: string;
  target_resource: string;
  result: 'SUCCESS' | 'REJECTED' | 'FAILED';
  details?: Record<string, any> | null;
}

export interface AuditLogStats {
  total_events: number;
  privileged_rejections: number;
  authentication_events: number;
  tamper_proof_status: string;
}

export interface SemesterItem {
  code: string;
  academic_year: string;
  term: string;
  is_current: boolean;
}

export interface SemestersResponse {
  current_semester: string;
  academic_year: string;
  semester_name: string;
  available_semesters: SemesterItem[];
}
