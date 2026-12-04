import React, { useEffect, useState } from 'react';
import { sileo } from 'sileo';
import api from '../../services/api';
import { useSemester } from '../../context/SemesterContext';
import { Student, Course, Enrollment, Grade, SemesterItem } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { GradeDistributionChart } from '../../components/charts/GradeDistributionChart';
import { LetterGradeBadge } from '../../utils/grade';
import {
  Plus,
  Trash2,
  Search,
  Filter,
  X,
  Edit2,
  Users,
  GraduationCap,
} from 'lucide-react';

interface RegistrarWorkspaceProps {
  currentTab: string;
}

export const RegistrarWorkspace: React.FC<RegistrarWorkspaceProps> = ({ currentTab }) => {
  const { selectedSemester } = useSemester();
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [availableSemesters, setAvailableSemesters] = useState<SemesterItem[]>([]);
  const [availableLecturers, setAvailableLecturers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [semester, setSemester] = useState('2026-2027-HK1');
  const [studentPage, setStudentPage] = useState(1);
  const [studentPageSize, setStudentPageSize] = useState(5);
  const [studentSearch, setStudentSearch] = useState('');
  const [enrollmentPage, setEnrollmentPage] = useState(1);
  const [enrollmentPageSize, setEnrollmentPageSize] = useState(5);
  const [enrollmentSearch, setEnrollmentSearch] = useState('');
  const [enrollmentSemesterFilter, setEnrollmentSemesterFilter] = useState('all');
  const [enrollmentStatusFilter, setEnrollmentStatusFilter] = useState('all');
  const [gradesPage, setGradesPage] = useState(1);
  const [gradesPageSize, setGradesPageSize] = useState(5);
  const [gradesSearch, setGradesSearch] = useState('');
  const [gradesSemesterFilter, setGradesSemesterFilter] = useState('all');
  const [gradesCourseFilter, setGradesCourseFilter] = useState('all');
  const [gradesStatusFilter, setGradesStatusFilter] = useState('all');
  const [dashboardCourseFilter, setDashboardCourseFilter] = useState('all');
  const [dashboardSemesterFilter, setDashboardSemesterFilter] = useState('all');

  // Course Catalog Management State
  const [coursePage, setCoursePage] = useState(1);
  const [coursePageSize, setCoursePageSize] = useState(5);
  const [courseSearch, setCourseSearch] = useState('');
  const [isCreateCourseModalOpen, setIsCreateCourseModalOpen] = useState(false);
  const [createCourseForm, setCreateCourseForm] = useState({ course_code: '', course_name: '', credits: 3 });
  const [isEditCourseModalOpen, setIsEditCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseForm, setEditCourseForm] = useState({ course_name: '', credits: 3 });
  const [isDeleteCourseModalOpen, setIsDeleteCourseModalOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
  const [isManageLecturersModalOpen, setIsManageLecturersModalOpen] = useState(false);
  const [selectedCourseForLecturers, setSelectedCourseForLecturers] = useState<Course | null>(null);
  const [selectedLecturerToAssign, setSelectedLecturerToAssign] = useState('');
  const [isRosterModalOpen, setIsRosterModalOpen] = useState(false);
  const [selectedCourseForRoster, setSelectedCourseForRoster] = useState<Course | null>(null);
  const [courseRoster, setCourseRoster] = useState<Student[]>([]);
  const [isLoadingRoster, setIsLoadingRoster] = useState(false);

  // Synchronize local workspace filters with the global academic semester selector
  useEffect(() => {
    if (selectedSemester) {
      setEnrollmentSemesterFilter(selectedSemester);
      setGradesSemesterFilter(selectedSemester);
      if (selectedSemester !== 'all') {
        setSemester(selectedSemester);
      }
      setEnrollmentPage(1);
      setGradesPage(1);
    }
  }, [selectedSemester]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Dynamically fetch all real data from backend endpoints (no hardcoded state)
      const [coursesRes, enrollmentsRes, gradesRes, studentsRes, semestersRes, lecturersRes] = await Promise.all([
        api.get('/courses/'),
        api.get('/enrollments/'),
        api.get('/grades/'),
        api.get('/students/'),
        api.get('/courses/semesters'),
        api.get('/courses/lecturers').catch(() => ({ data: [] })),
      ]);
      setCourses(coursesRes.data);
      setEnrollments(enrollmentsRes.data);
      setGrades(gradesRes.data);
      setStudents(studentsRes.data);
      setAvailableLecturers(lecturersRes.data || []);
      if (semestersRes.data?.available_semesters) {
        setAvailableSemesters(semestersRes.data.available_semesters);
        if (semestersRes.data.current_semester) {
          setSemester(semestersRes.data.current_semester);
        }
      }
    } catch (err) {
      console.error('Failed to load registrar data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/courses/', {
        course_code: createCourseForm.course_code.trim().toUpperCase(),
        course_name: createCourseForm.course_name.trim(),
        credits: Number(createCourseForm.credits),
      });
      setCourses((prev) => [...prev, res.data]);
      setIsCreateCourseModalOpen(false);
      setCreateCourseForm({ course_code: '', course_name: '', credits: 3 });
      sileo.success({
        title: 'Course Created',
        description: `Course '${res.data.course_code} - ${res.data.course_name}' has been added.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Failed to Create Course',
        description: err.response?.data?.detail || 'An error occurred while creating course.'
      });
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    try {
      const res = await api.put(`/courses/${editingCourse.id}`, {
        course_name: editCourseForm.course_name.trim(),
        credits: Number(editCourseForm.credits),
      });
      setCourses((prev) => prev.map((c) => (c.id === editingCourse.id ? res.data : c)));
      setIsEditCourseModalOpen(false);
      setEditingCourse(null);
      sileo.success({
        title: 'Course Updated',
        description: `Course '${res.data.course_code}' updated successfully.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Update Failed',
        description: err.response?.data?.detail || 'Failed to update course.'
      });
    }
  };

  const handleDeleteCourse = async () => {
    if (!deletingCourse) return;
    try {
      await api.delete(`/courses/${deletingCourse.id}`);
      setCourses((prev) => prev.filter((c) => c.id !== deletingCourse.id));
      setIsDeleteCourseModalOpen(false);
      setDeletingCourse(null);
      sileo.success({
        title: 'Course Deleted',
        description: `Course '${deletingCourse.course_code}' removed from catalog.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Delete Blocked',
        description: err.response?.data?.detail || 'Cannot delete course with active enrollments.'
      });
    }
  };

  const handleAssignLecturer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForLecturers || !selectedLecturerToAssign) return;
    try {
      const res = await api.post(`/courses/${selectedCourseForLecturers.id}/lecturers`, {
        lecturer_id: selectedLecturerToAssign,
      });
      setCourses((prev) => prev.map((c) => (c.id === selectedCourseForLecturers.id ? res.data : c)));
      setSelectedCourseForLecturers(res.data);
      setSelectedLecturerToAssign('');
      sileo.success({
        title: 'Lecturer Assigned',
        description: 'Instructor assigned to course successfully.'
      });
    } catch (err: any) {
      sileo.error({
        title: 'Assignment Failed',
        description: err.response?.data?.detail || 'Failed to assign lecturer.'
      });
    }
  };

  const handleUnassignLecturer = async (lecturerId: string) => {
    if (!selectedCourseForLecturers) return;
    try {
      const res = await api.delete(`/courses/${selectedCourseForLecturers.id}/lecturers/${lecturerId}`);
      setCourses((prev) => prev.map((c) => (c.id === selectedCourseForLecturers.id ? res.data : c)));
      setSelectedCourseForLecturers(res.data);
      sileo.success({
        title: 'Lecturer Removed',
        description: 'Instructor unassigned from course.'
      });
    } catch (err: any) {
      sileo.error({
        title: 'Action Failed',
        description: err.response?.data?.detail || 'Failed to unassign lecturer.'
      });
    }
  };

  const handleOpenCourseRoster = async (course: Course) => {
    setSelectedCourseForRoster(course);
    setIsRosterModalOpen(true);
    setIsLoadingRoster(true);
    try {
      const res = await api.get(`/courses/${course.id}/roster`);
      setCourseRoster(res.data);
    } catch (err: any) {
      sileo.error({
        title: 'Failed to Load Roster',
        description: err.response?.data?.detail || 'Could not fetch student roster.'
      });
      setCourseRoster([]);
    } finally {
      setIsLoadingRoster(false);
    }
  };

  const handleCreateEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;

    try {
      const res = await api.post('/enrollments/', {
        student_id: selectedStudentId,
        course_id: selectedCourseId,
        semester,
      });
      setEnrollments((prev) => [...prev, res.data]);
      setIsEnrollModalOpen(false);
      sileo.success({
        title: 'Enrollment Created (T12)',
        description: `Enrolled student into ${res.data.course_name || 'course'}.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Enrollment Failed',
        description: err.response?.data?.detail || 'Failed to create enrollment.'
      });
    }
  };

  const handleCancelEnrollment = async (enrollmentId: string) => {
    try {
      await api.delete(`/enrollments/${enrollmentId}`);
      setEnrollments((prev) => prev.filter((e) => e.id !== enrollmentId));
      sileo.success({
        title: 'Enrollment Dropped',
        description: 'Course registration cancelled successfully.'
      });
    } catch (err: any) {
      sileo.error({
        title: 'Action Failed',
        description: err.response?.data?.detail || 'Failed to cancel enrollment.'
      });
    }
  };

  const allSemestersList = React.useMemo(() => {
    const fromApi = availableSemesters.map((s) => s.code);
    const fromGrades = grades.map((g) => g.semester).filter((s): s is string => !!s);
    return Array.from(new Set([...fromApi, ...fromGrades])).sort().reverse();
  }, [availableSemesters, grades]);

  const filteredStudents = students.filter((st) => {
    const q = studentSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      st.full_name.toLowerCase().includes(q) ||
      st.student_code.toLowerCase().includes(q) ||
      (st.phone && st.phone.toLowerCase().includes(q)) ||
      (st.address && st.address.toLowerCase().includes(q))
    );
  });

  const filteredCourses = courses.filter((c) => {
    const q = courseSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      c.course_code.toLowerCase().includes(q) ||
      c.course_name.toLowerCase().includes(q)
    );
  });

  const filteredEnrollments = enrollments.filter((en) => {
    const q = enrollmentSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (en.student_name && en.student_name.toLowerCase().includes(q)) ||
      (en.student_code && en.student_code.toLowerCase().includes(q)) ||
      (en.course_name && en.course_name.toLowerCase().includes(q)) ||
      (en.course_code && en.course_code.toLowerCase().includes(q));

    const matchesSemester =
      enrollmentSemesterFilter === 'all' || en.semester === enrollmentSemesterFilter;

    const matchesStatus =
      enrollmentStatusFilter === 'all' || en.status === enrollmentStatusFilter;

    return matchesSearch && matchesSemester && matchesStatus;
  });

  const filteredGrades = grades.filter((g) => {
    const q = gradesSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (g.student_name && g.student_name.toLowerCase().includes(q)) ||
      (g.student_code && g.student_code.toLowerCase().includes(q)) ||
      (g.course_name && g.course_name.toLowerCase().includes(q)) ||
      (g.course_code && g.course_code.toLowerCase().includes(q));

    const matchesSemester =
      gradesSemesterFilter === 'all' || g.semester === gradesSemesterFilter;

    const matchesCourse =
      gradesCourseFilter === 'all' || g.course_code === gradesCourseFilter;

    const isGraded = g.total_score !== null && g.total_score !== undefined;
    const matchesStatus =
      gradesStatusFilter === 'all' ||
      (gradesStatusFilter === 'graded' && isGraded) ||
      (gradesStatusFilter === 'pending' && !isGraded);

    return matchesSearch && matchesSemester && matchesCourse && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-surface rounded-card border border-borderDefault shadow-soft">
        <p className="text-xs text-neutral-400">Loading registrar records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* DASHBOARD TAB */}
      {(currentTab === 'dashboard' || !currentTab) && (
        <div className="space-y-5">
          <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft flex items-center justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-dark">Office of the Registrar</h2>
              <p className="text-xs text-neutral-500 mt-1">Manage institutional student profiles and course enrollments.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="brand"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setIsEnrollModalOpen(true)}
              >
                New Enrollment
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Total Enrolled Students</span>
              <p className="font-heading text-3xl font-bold text-dark mt-2">{students.length}</p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Course Offerings</span>
              <p className="font-heading text-3xl font-bold text-dark mt-2">{courses.length}</p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Active Enrollments</span>
              <p className="font-heading text-3xl font-bold text-brand mt-2">{enrollments.length}</p>
            </div>
          </div>

          {/* Institutional Grade Analytics & Distribution */}
          <div className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface p-4 rounded-card border border-borderDefault">
              <div>
                <h3 className="font-heading text-sm font-bold text-dark">Thống kê & Phổ điểm môn học</h3>
                <p className="text-xs text-neutral-500">Xem phân phối kết quả đánh giá theo từng môn học và niên khóa / học kỳ cụ thể</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-neutral-500">Môn học:</span>
                  <select
                    value={dashboardCourseFilter}
                    onChange={(e) => setDashboardCourseFilter(e.target.value)}
                    className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark font-medium focus:outline-none focus:ring-1 focus:ring-brand max-w-[200px] truncate"
                  >
                    <option value="all">Toàn bộ môn học (Tất cả)</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.course_code}>
                        {c.course_code} - {c.course_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-neutral-500">Học kỳ:</span>
                  <select
                    value={dashboardSemesterFilter}
                    onChange={(e) => setDashboardSemesterFilter(e.target.value)}
                    className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark font-medium focus:outline-none focus:ring-1 focus:ring-brand"
                  >
                    <option value="all">Toàn bộ niên khóa (Tất cả)</option>
                    {allSemestersList.map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <GradeDistributionChart
              grades={grades
                .filter((g) => {
                  const matchesCourse =
                    dashboardCourseFilter === 'all' || g.course_code === dashboardCourseFilter;
                  const matchesSemester =
                    dashboardSemesterFilter === 'all' || g.semester === dashboardSemesterFilter;
                  return matchesCourse && matchesSemester;
                })
                .map((g) => ({
                  midterm: g.midterm_score,
                  final: g.final_score,
                  total: g.total_score,
                }))}
              courseName={
                courses.find((c) => c.course_code === dashboardCourseFilter)?.course_name ||
                'Toàn bộ khóa học (Institution-Wide)'
              }
              courseCode={dashboardCourseFilter === 'all' ? 'ALL' : dashboardCourseFilter}
              timeline={
                dashboardSemesterFilter === 'all'
                  ? 'Toàn bộ niên khóa'
                  : `Học kỳ: ${dashboardSemesterFilter}`
              }
            />
          </div>
        </div>
      )}

      {/* COURSES CATALOG & MANAGEMENT TAB */}
      {currentTab === 'courses' && (
        <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderDefault flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-sm font-bold text-dark">Course Catalog & Curriculum Management</h3>
                <Badge variant="info">Registrar Scoped</Badge>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Authoritative course catalog, credit definitions, instructor assignments, and class rosters.
              </p>
            </div>
            <Button
              variant="brand"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                setCreateCourseForm({ course_code: '', course_name: '', credits: 3 });
                setIsCreateCourseModalOpen(true);
              }}
            >
              New Course
            </Button>
          </div>

          {/* Search toolbar */}
          <div className="p-4 bg-subtle/50 border-b border-borderDefault flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-surface border border-borderDefault rounded-btn px-3 py-1.5 w-full sm:w-80 text-neutral-400 focus-within:ring-1 focus-within:ring-brand focus-within:border-brand">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search course code, course name..."
                value={courseSearch}
                onChange={(e) => {
                  setCourseSearch(e.target.value);
                  setCoursePage(1);
                }}
                className="text-xs bg-transparent text-dark placeholder:text-neutral-400 focus:outline-none w-full"
              />
              {courseSearch && (
                <button
                  onClick={() => {
                    setCourseSearch('');
                    setCoursePage(1);
                  }}
                  className="hover:text-dark"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Course Code</th>
                  <th className="py-3 px-5">Course Name</th>
                  <th className="py-3 px-5">Credits</th>
                  <th className="py-3 px-5">Assigned Lecturers</th>
                  <th className="py-3 px-5">Enrollment Count</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-neutral-400 font-sans">
                      No courses match your query.
                    </td>
                  </tr>
                ) : (
                  filteredCourses
                    .slice((coursePage - 1) * coursePageSize, coursePage * coursePageSize)
                    .map((course) => {
                      const enrolledCount = enrollments.filter((e) => e.course_id === course.id).length;
                      return (
                        <tr key={course.id} className="hover:bg-subtle/50 transition-colors">
                          <td className="py-3.5 px-5 font-mono font-bold text-dark">
                            <span className="bg-brand/10 text-brand px-2 py-0.5 rounded">
                              {course.course_code}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 font-medium text-dark">{course.course_name}</td>
                          <td className="py-3.5 px-5">
                            <span className="font-semibold text-neutral-700">{course.credits}</span>
                            <span className="text-neutral-400 text-[11px] ml-1">credits</span>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex flex-wrap items-center gap-1">
                              {course.lecturers && course.lecturers.length > 0 ? (
                                course.lecturers.map((lec) => (
                                  <span
                                    key={lec.id}
                                    className="inline-flex items-center gap-1 bg-subtle border border-borderDefault text-neutral-700 px-2 py-0.5 rounded text-[11px]"
                                  >
                                    <GraduationCap className="w-3 h-3 text-brand" />
                                    <span>{lec.username}</span>
                                  </span>
                                ))
                              ) : (
                                <span className="text-neutral-400 italic text-[11px]">Unassigned</span>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCourseForLecturers(course);
                                  setSelectedLecturerToAssign('');
                                  setIsManageLecturersModalOpen(true);
                                }}
                                className="text-[11px] text-brand hover:underline font-semibold ml-1"
                              >
                                {course.lecturers && course.lecturers.length > 0 ? 'Edit' : '+ Assign'}
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 px-5">
                            <button
                              onClick={() => handleOpenCourseRoster(course)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-subtle hover:bg-subtle/80 text-dark font-medium transition-colors border border-borderDefault"
                              title="Click to view student roster"
                            >
                              <Users className="w-3 h-3 text-neutral-500" />
                              <span>{enrolledCount} students</span>
                            </button>
                          </td>
                          <td className="py-3.5 px-5 text-right space-x-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<Edit2 className="w-3 h-3" />}
                              onClick={() => {
                                setEditingCourse(course);
                                setEditCourseForm({ course_name: course.course_name, credits: course.credits });
                                setIsEditCourseModalOpen(true);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<Trash2 className="w-3 h-3 text-red-500" />}
                              onClick={() => {
                                setDeletingCourse(course);
                                setIsDeleteCourseModalOpen(true);
                              }}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={coursePage}
            totalItems={filteredCourses.length}
            pageSize={coursePageSize}
            onPageChange={setCoursePage}
            onPageSizeChange={(newSize) => {
              setCoursePageSize(newSize);
              setCoursePage(1);
            }}
          />
        </div>
      )}

      {/* STUDENTS DIRECTORY TAB */}
      {currentTab === 'students' && (
        <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderDefault flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-dark">Student Directory Records</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Authoritative student records managed by Registrar office.</p>
            </div>
            <Badge variant="info">Registrar Scoped</Badge>
          </div>

          {/* Table Search Toolbar */}
          <div className="p-4 bg-subtle/50 border-b border-borderDefault flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-surface border border-borderDefault rounded-btn px-3 py-1.5 w-full sm:w-80 text-neutral-400 focus-within:ring-1 focus-within:ring-brand focus-within:border-brand">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search student code, name, phone, address..."
                value={studentSearch}
                onChange={(e) => {
                  setStudentSearch(e.target.value);
                  setStudentPage(1);
                }}
                className="bg-transparent text-xs text-dark placeholder:text-neutral-400 focus:outline-none w-full"
              />
              {studentSearch && (
                <button onClick={() => setStudentSearch('')} className="text-neutral-400 hover:text-dark">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Student Code</th>
                  <th className="py-3 px-5">Full Name</th>
                  <th className="py-3 px-5">Phone</th>
                  <th className="py-3 px-5">Address</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredStudents
                  .slice((studentPage - 1) * studentPageSize, studentPage * studentPageSize)
                  .map((st) => (
                  <tr key={st.id} className="hover:bg-subtle/50 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-semibold text-brand">{st.student_code}</td>
                    <td className="py-3.5 px-5 font-semibold text-dark">{st.full_name}</td>
                    <td className="py-3.5 px-5 text-neutral-600">{st.phone || '-'}</td>
                    <td className="py-3.5 px-5 text-neutral-600 truncate max-w-xs">{st.address || '-'}</td>
                    <td className="py-3.5 px-5">
                      <Badge variant="success">Active</Badge>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-neutral-400">
                      No student records match your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={studentPage}
            totalItems={filteredStudents.length}
            pageSize={studentPageSize}
            onPageChange={setStudentPage}
            onPageSizeChange={(newSize) => {
              setStudentPageSize(newSize);
              setStudentPage(1);
            }}
          />
        </div>
      )}

      {/* ENROLLMENT QUEUE TAB */}
      {currentTab === 'enrollments' && (
        <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderDefault flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-dark">Course Enrollment Registry</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Approved course registrations per academic period.</p>
            </div>
            <Button
              variant="brand"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsEnrollModalOpen(true)}
            >
              Add Enrollment
            </Button>
          </div>

          {/* Table Search & Filter Toolbar */}
          <div className="p-4 bg-subtle/50 border-b border-borderDefault flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-surface border border-borderDefault rounded-btn px-3 py-1.5 w-full sm:w-72 text-neutral-400 focus-within:ring-1 focus-within:ring-brand focus-within:border-brand">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search student or course..."
                value={enrollmentSearch}
                onChange={(e) => {
                  setEnrollmentSearch(e.target.value);
                  setEnrollmentPage(1);
                }}
                className="bg-transparent text-xs text-dark placeholder:text-neutral-400 focus:outline-none w-full"
              />
              {enrollmentSearch && (
                <button onClick={() => setEnrollmentSearch('')} className="text-neutral-400 hover:text-dark">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              <Filter className="w-3.5 h-3.5 text-neutral-400" />
              <select
                value={enrollmentSemesterFilter}
                onChange={(e) => {
                  setEnrollmentSemesterFilter(e.target.value);
                  setEnrollmentPage(1);
                }}
                className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Semesters</option>
                {allSemestersList.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>

              <select
                value={enrollmentStatusFilter}
                onChange={(e) => {
                  setEnrollmentStatusFilter(e.target.value);
                  setEnrollmentPage(1);
                }}
                className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Status</option>
                <option value="ENROLLED">ENROLLED</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-5">Semester</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Enrollment ID</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredEnrollments
                  .slice((enrollmentPage - 1) * enrollmentPageSize, enrollmentPage * enrollmentPageSize)
                  .map((en) => (
                  <tr key={en.id} className="hover:bg-subtle/50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-dark">{en.student_name || 'Student'}</div>
                      <div className="text-[11px] font-mono text-neutral-400">{en.student_code || en.student_id.slice(0, 16)}</div>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-brand">{en.course_name || 'Course'}</div>
                      <div className="text-[11px] font-mono text-neutral-400">
                        {en.course_code || en.course_id.slice(0, 16)} {en.credits ? `• ${en.credits} credits` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="bg-subtle px-2 py-0.5 rounded border border-borderDefault font-mono text-[11px] font-semibold text-neutral-700">
                        {en.semester}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <Badge variant="success">{en.status}</Badge>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-neutral-400 text-[11px]">
                      {en.id.slice(0, 16)}...
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Trash2 className="w-3.5 h-3.5 text-red-500" />}
                        onClick={() => handleCancelEnrollment(en.id)}
                      >
                        Drop
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredEnrollments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-neutral-400">
                      No enrollments match your search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={enrollmentPage}
            totalItems={filteredEnrollments.length}
            pageSize={enrollmentPageSize}
            onPageChange={setEnrollmentPage}
            onPageSizeChange={(newSize) => {
              setEnrollmentPageSize(newSize);
              setEnrollmentPage(1);
            }}
          />
        </div>
      )}

      {/* ACADEMIC GRADES TAB (READ-ONLY FOR REGISTRAR) */}
      {currentTab === 'grades' && (
        <div className="space-y-5">
          <GradeDistributionChart
            grades={grades
              .filter((g) => {
                const matchesCourse =
                  gradesCourseFilter === 'all' || g.course_code === gradesCourseFilter;
                const matchesSemester =
                  gradesSemesterFilter === 'all' || g.semester === gradesSemesterFilter;
                return matchesCourse && matchesSemester;
              })
              .map((g) => ({
                midterm: g.midterm_score,
                final: g.final_score,
                total: g.total_score,
              }))}
            courseName={
              courses.find((c) => c.course_code === gradesCourseFilter)?.course_name ||
              'Toàn bộ khóa học (Institution-Wide)'
            }
            courseCode={gradesCourseFilter === 'all' ? 'ALL' : gradesCourseFilter}
            timeline={
              gradesSemesterFilter === 'all'
                ? 'Toàn bộ niên khóa'
                : `Học kỳ: ${gradesSemesterFilter}`
            }
          />

          <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
            <div className="p-5 border-b border-borderDefault flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-dark">Institution-Wide Academic Grades</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Registrar possesses read-only access. Modification controls are strictly excluded.
              </p>
            </div>
            <Badge variant="warning">Read-Only Enforced</Badge>
          </div>

          {/* Table Search & Filter Toolbar */}
          <div className="p-4 bg-subtle/50 border-b border-borderDefault flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-surface border border-borderDefault rounded-btn px-3 py-1.5 w-full sm:w-72 text-neutral-400 focus-within:ring-1 focus-within:ring-brand focus-within:border-brand">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search student or course..."
                value={gradesSearch}
                onChange={(e) => {
                  setGradesSearch(e.target.value);
                  setGradesPage(1);
                }}
                className="bg-transparent text-xs text-dark placeholder:text-neutral-400 focus:outline-none w-full"
              />
              {gradesSearch && (
                <button onClick={() => setGradesSearch('')} className="text-neutral-400 hover:text-dark">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              <Filter className="w-3.5 h-3.5 text-neutral-400" />
              <select
                value={gradesSemesterFilter}
                onChange={(e) => {
                  setGradesSemesterFilter(e.target.value);
                  setGradesPage(1);
                }}
                className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Semesters</option>
                {allSemestersList.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>

              <select
                value={gradesCourseFilter}
                onChange={(e) => {
                  setGradesCourseFilter(e.target.value);
                  setGradesPage(1);
                }}
                className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand max-w-[180px] truncate"
              >
                <option value="all">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.course_code}>
                    {c.course_code} - {c.course_name}
                  </option>
                ))}
              </select>

              <select
                value={gradesStatusFilter}
                onChange={(e) => {
                  setGradesStatusFilter(e.target.value);
                  setGradesPage(1);
                }}
                className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Status</option>
                <option value="graded">Graded</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-5">Semester</th>
                  <th className="py-3 px-5">Midterm (40%)</th>
                  <th className="py-3 px-5">Final (60%)</th>
                  <th className="py-3 px-5">Total</th>
                  <th className="py-3 px-5 text-center">Letter Grade</th>
                  <th className="py-3 px-5">Grade Status & Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredGrades
                  .slice((gradesPage - 1) * gradesPageSize, gradesPage * gradesPageSize)
                  .map((g) => {
                    const isGraded = g.total_score !== null && g.total_score !== undefined;
                    const formattedDate = g.updated_at
                      ? new Date(g.updated_at).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })
                      : '';
                    return (
                      <tr key={g.id} className="hover:bg-subtle/50 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-dark">{g.student_name || 'Student'}</div>
                          <div className="text-[11px] font-mono text-neutral-400">{g.student_code || '-'}</div>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-brand">{g.course_name || 'Course'}</div>
                          <div className="text-[11px] font-mono text-neutral-400">
                            {g.course_code || g.enrollment_id.slice(0, 16)} {g.credits ? `• ${g.credits} cr` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-[11px] text-neutral-600 font-medium">
                          {g.semester || '-'}
                        </td>
                        <td className="py-3.5 px-5 font-semibold">
                          {g.midterm_score !== null && g.midterm_score !== undefined
                            ? Number(g.midterm_score).toFixed(2)
                            : '-'}
                        </td>
                        <td className="py-3.5 px-5 font-semibold">
                          {g.final_score !== null && g.final_score !== undefined
                            ? Number(g.final_score).toFixed(2)
                            : '-'}
                        </td>
                        <td className="py-3.5 px-5 font-bold text-brand">
                          {g.total_score !== null && g.total_score !== undefined
                            ? Number(g.total_score).toFixed(2)
                            : '-'}
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <LetterGradeBadge
                            total={g.total_score}
                            final={g.final_score}
                            letterGrade={g.letter_grade}
                            evaluation={g.evaluation}
                            showEvaluation={true}
                            size="sm"
                          />
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex flex-col items-start gap-0.5">
                            <Badge variant={isGraded ? 'success' : 'warning'}>
                              {isGraded ? 'Graded' : 'Pending'}
                            </Badge>
                            <span className="text-[10px] text-neutral-400 font-mono">
                              By: {g.updated_by_name || 'Lecturer'} {formattedDate ? `• ${formattedDate}` : ''}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                {filteredGrades.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-neutral-400">
                      No grade records match your search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={gradesPage}
            totalItems={filteredGrades.length}
            pageSize={gradesPageSize}
            onPageChange={setGradesPage}
            onPageSizeChange={(newSize) => {
              setGradesPageSize(newSize);
              setGradesPage(1);
            }}
          />
        </div>
      </div>
      )}

      {/* CREATE ENROLLMENT MODAL */}
      <Modal
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        title="Create Student Enrollment"
        subtitle="Enroll a student into an academic course for the current semester."
      >
        <form onSubmit={handleCreateEnrollment} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Select Student</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              required
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            >
              <option value="">-- Choose student --</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.full_name} ({st.student_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Select Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              required
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            >
              <option value="">-- Choose course --</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course_name} ({c.course_code}) - {c.credits} credits
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Academic Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              required
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            >
              {availableSemesters.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.academic_year} • {s.term} ({s.code}) {s.is_current ? '• Active' : ''}
                </option>
              ))}
              {availableSemesters.length === 0 && (
                <option value="2026-2027-HK1">AY 2026 - 2027 • Semester 1 (2026-2027-HK1)</option>
              )}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsEnrollModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Confirm Enrollment
            </Button>
          </div>
        </form>
      </Modal>

      {/* CREATE COURSE MODAL */}
      <Modal
        isOpen={isCreateCourseModalOpen}
        onClose={() => setIsCreateCourseModalOpen(false)}
        title="Create New Academic Course"
        subtitle="Define a new course offering in the university curriculum catalog."
      >
        <form onSubmit={handleCreateCourse} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Course Code *</label>
            <input
              type="text"
              required
              value={createCourseForm.course_code}
              onChange={(e) => setCreateCourseForm({ ...createCourseForm, course_code: e.target.value })}
              placeholder="e.g. CS105"
              className="w-full uppercase font-mono bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Course Title *</label>
            <input
              type="text"
              required
              value={createCourseForm.course_name}
              onChange={(e) => setCreateCourseForm({ ...createCourseForm, course_name: e.target.value })}
              placeholder="e.g. Advanced Operating Systems"
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Academic Credits *</label>
            <input
              type="number"
              required
              min={1}
              max={10}
              value={createCourseForm.credits}
              onChange={(e) => setCreateCourseForm({ ...createCourseForm, credits: Number(e.target.value) })}
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Create Course
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT COURSE MODAL */}
      <Modal
        isOpen={isEditCourseModalOpen}
        onClose={() => setIsEditCourseModalOpen(false)}
        title="Edit Course Information"
        subtitle={`Editing course: ${editingCourse?.course_code}`}
      >
        <form onSubmit={handleUpdateCourse} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Course Title *</label>
            <input
              type="text"
              required
              value={editCourseForm.course_name}
              onChange={(e) => setEditCourseForm({ ...editCourseForm, course_name: e.target.value })}
              placeholder="Course title"
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Academic Credits *</label>
            <input
              type="number"
              required
              min={1}
              max={10}
              value={editCourseForm.credits}
              onChange={(e) => setEditCourseForm({ ...editCourseForm, credits: Number(e.target.value) })}
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE COURSE MODAL */}
      <Modal
        isOpen={isDeleteCourseModalOpen}
        onClose={() => setIsDeleteCourseModalOpen(false)}
        title="Confirm Course Deletion"
        subtitle={`Course: ${deletingCourse?.course_code} - ${deletingCourse?.course_name}`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-neutral-600">
            Are you sure you want to permanently delete this course?
          </p>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-[11px]">
            <strong>Security Rule:</strong> If students have already registered for this course, deletion will be rejected to protect academic transcript integrity.
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsDeleteCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={handleDeleteCourse}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* MANAGE LECTURERS MODAL */}
      <Modal
        isOpen={isManageLecturersModalOpen}
        onClose={() => setIsManageLecturersModalOpen(false)}
        title="Manage Course Lecturers"
        subtitle={`${selectedCourseForLecturers?.course_code} - ${selectedCourseForLecturers?.course_name}`}
      >
        <div className="space-y-5 text-xs">
          {/* Currently Assigned */}
          <div>
            <label className="block font-semibold text-neutral-700 mb-2">Currently Assigned Instructors</label>
            {selectedCourseForLecturers?.lecturers && selectedCourseForLecturers.lecturers.length > 0 ? (
              <div className="space-y-1.5">
                {selectedCourseForLecturers.lecturers.map((lec) => (
                  <div
                    key={lec.id}
                    className="flex items-center justify-between p-2.5 bg-subtle rounded border border-borderDefault"
                  >
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-brand" />
                      <span className="font-semibold text-dark">{lec.username}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnassignLecturer(lec.id)}
                      className="text-xs text-red-600 hover:text-red-700 font-medium hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-400 italic py-2">No instructors currently assigned to this course.</p>
            )}
          </div>

          {/* Assign New Instructor Form */}
          <form onSubmit={handleAssignLecturer} className="pt-3 border-t border-borderDefault space-y-3">
            <label className="block font-semibold text-neutral-700">Assign Available Lecturer</label>
            <div className="flex gap-2">
              <select
                value={selectedLecturerToAssign}
                onChange={(e) => setSelectedLecturerToAssign(e.target.value)}
                className="flex-1 bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
              >
                <option value="">-- Select Lecturer --</option>
                {availableLecturers
                  .filter((l) => !selectedCourseForLecturers?.lecturers?.some((al) => al.id === l.id))
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.username} ({l.email})
                    </option>
                  ))}
              </select>
              <Button type="submit" variant="brand" size="sm" disabled={!selectedLecturerToAssign}>
                Assign
              </Button>
            </div>
          </form>

          <div className="flex justify-end pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsManageLecturersModalOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>

      {/* VIEW COURSE ROSTER MODAL */}
      <Modal
        isOpen={isRosterModalOpen}
        onClose={() => setIsRosterModalOpen(false)}
        title={`Course Roster: ${selectedCourseForRoster?.course_code}`}
        subtitle={`${selectedCourseForRoster?.course_name} • (${courseRoster.length} students enrolled)`}
      >
        <div className="space-y-4 text-xs">
          {isLoadingRoster ? (
            <p className="text-neutral-400 py-6 text-center">Loading enrolled students...</p>
          ) : courseRoster.length === 0 ? (
            <p className="text-neutral-400 py-6 text-center">No students enrolled in this course yet.</p>
          ) : (
            <div className="max-h-72 overflow-y-auto border border-borderDefault rounded-card">
              <table className="w-full text-left text-xs">
                <thead className="bg-subtle text-neutral-500 font-medium sticky top-0 border-b border-borderDefault">
                  <tr>
                    <th className="py-2.5 px-3">Student Code</th>
                    <th className="py-2.5 px-3">Full Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderDefault">
                  {courseRoster.map((st) => (
                    <tr key={st.id} className="hover:bg-subtle/50">
                      <td className="py-2 px-3 font-mono font-bold text-dark">{st.student_code}</td>
                      <td className="py-2 px-3 font-medium text-dark">{st.full_name}</td>
                      <td className="py-2 px-3 text-neutral-500">{st.phone || '—'}</td>
                      <td className="py-2 px-3 text-neutral-500">{st.address || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-borderDefault">
            <Button type="button" variant="brand" size="sm" onClick={() => setIsRosterModalOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
