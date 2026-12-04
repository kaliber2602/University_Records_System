import React, { useEffect, useState } from 'react';
import { sileo } from 'sileo';
import api from '../../services/api';
import { useSemester } from '../../context/SemesterContext';
import { Student, Grade, Enrollment } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StudentPerformanceChart } from '../../components/charts/StudentPerformanceChart';
import { LetterGradeBadge } from '../../utils/grade';
import {
  GraduationCap,
  Award,
  BookOpen,
  Phone,
  MapPin,
  Edit2,
  TrendingUp,
  Search,
  Filter,
  X,
} from 'lucide-react';

interface StudentWorkspaceProps {
  currentTab: string;
}

export const StudentWorkspace: React.FC<StudentWorkspaceProps> = ({ currentTab }) => {
  const { selectedSemester } = useSemester();
  const [profile, setProfile] = useState<Student | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [gradesPage, setGradesPage] = useState<number>(1);
  const [gradesPageSize, setGradesPageSize] = useState<number>(5);
  const [gradesSearch, setGradesSearch] = useState('');
  const [gradesSemesterFilter, setGradesSemesterFilter] = useState('all');
  const [gradesStatusFilter, setGradesStatusFilter] = useState<'all' | 'graded' | 'pending'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Synchronize with global academic semester selector
  useEffect(() => {
    if (selectedSemester) {
      setGradesSemesterFilter(selectedSemester);
      setGradesPage(1);
    }
  }, [selectedSemester]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [profileRes, gradesRes, enrollmentsRes] = await Promise.all([
        api.get('/students/me/profile'),
        api.get('/grades/my-grades'),
        api.get('/enrollments/my-enrollments'),
      ]);
      setProfile(profileRes.data);
      setPhone(profileRes.data.phone || '');
      setAddress(profileRes.data.address || '');
      setGrades(gradesRes.data);
      setEnrollments(enrollmentsRes.data || []);
    } catch (err) {
      console.error('Failed to fetch student data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await api.put('/students/me/contact', { phone, address });
      setProfile(res.data);
      setIsEditModalOpen(false);
      sileo.success({
        title: 'Contact Updated',
        description: 'Your contact information was updated successfully.'
      });
    } catch (err: any) {
      sileo.error({
        title: 'Update Failed',
        description: err.response?.data?.detail || 'Failed to update contact.'
      });
    } finally {
      setIsSaving(false);
    }
  };



  const gradedCourses = grades.filter((g) => g.total_score !== null && g.total_score !== undefined);
  const totalWeightedScore = gradedCourses.reduce((acc, g) => acc + (Number(g.total_score) * (g.credits || 3)), 0);
  const totalCreditsAttempted = gradedCourses.reduce((acc, g) => acc + (g.credits || 3), 0);
  const computedGpa = totalCreditsAttempted > 0 ? (totalWeightedScore / totalCreditsAttempted).toFixed(2) : 'N/A';
  const completedCredits = gradedCourses
    .filter((g) => Number(g.total_score) >= 4.0)
    .reduce((acc, g) => acc + (g.credits || 3), 0);

  const uniqueSemesters = Array.from(new Set(grades.map((g) => g.semester).filter(Boolean))) as string[];

  const filteredGrades = grades.filter((g) => {
    const q = gradesSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (g.course_name && g.course_name.toLowerCase().includes(q)) ||
      (g.course_code && g.course_code.toLowerCase().includes(q));

    const matchesSemester =
      gradesSemesterFilter === 'all' || g.semester === gradesSemesterFilter;

    const isGraded = g.total_score !== null && g.total_score !== undefined;
    const matchesStatus =
      gradesStatusFilter === 'all' ||
      (gradesStatusFilter === 'graded' && isGraded) ||
      (gradesStatusFilter === 'pending' && !isGraded);

    return matchesSearch && matchesSemester && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-surface rounded-card border border-borderDefault shadow-soft">
        <p className="text-xs text-neutral-400">Loading student workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* VIEW: DASHBOARD */}
      {(currentTab === 'dashboard' || !currentTab) && (
        <div className="space-y-5">
          {/* Welcome Banner */}
          <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft flex items-center justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-dark">
                Welcome back, {profile?.full_name || 'Student'}!
              </h2>
              <p className="text-xs text-neutral-500 mt-1">Your academic journey continues here at TDTU.</p>
            </div>
            <Badge variant="success">Active Enrolled</Badge>
          </div>

          {/* 3 KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <div className="flex items-center justify-between text-neutral-400 mb-2">
                <span className="text-xs font-medium text-neutral-500">My Enrollments</span>
                <BookOpen className="w-4 h-4 text-brand" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-3xl font-bold text-dark">{enrollments.length}</span>
                <span className="text-[11px] text-neutral-400">active courses</span>
              </div>
            </div>

            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <div className="flex items-center justify-between text-neutral-400 mb-2">
                <span className="text-xs font-medium text-neutral-500">Current GPA</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-3xl font-bold text-dark">{computedGpa}</span>
                <span className="text-xs font-semibold text-status-successText bg-status-successBg px-1.5 py-0.5 rounded">
                  Official
                </span>
              </div>
            </div>

            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <div className="flex items-center justify-between text-neutral-400 mb-2">
                <span className="text-xs font-medium text-neutral-500">Completed Credits</span>
                <GraduationCap className="w-4 h-4 text-brand" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-3xl font-bold text-dark">{completedCredits}</span>
                <span className="text-xs text-neutral-400">/ 120 credits</span>
              </div>
            </div>
          </div>

          {/* Performance Trajectory Line Chart */}
          <StudentPerformanceChart grades={grades} />

          {/* Academic Overview & Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-sm font-semibold text-dark">Academic Overview</h3>
                <span className="text-xs text-neutral-400">Current Semester</span>
              </div>
              <div className="h-44 rounded-btn bg-subtle border border-borderDefault flex flex-col items-center justify-center p-4 text-center">
                <Award className="w-8 h-8 text-brand mb-2 opacity-60" />
                <p className="text-xs font-medium text-dark">Academic Standing: Good</p>
                <p className="text-[11px] text-neutral-500 max-w-sm mt-1">
                  Enrolled in {enrollments.length} courses across university faculty records.
                </p>
              </div>
            </div>

            <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
              <h3 className="font-heading text-sm font-semibold text-dark mb-4">Current Enrolled Courses</h3>
              <div className="space-y-3">
                {enrollments.slice(0, 3).map((en) => (
                  <div key={en.id} className="p-3 rounded-btn bg-subtle border border-borderDefault flex items-start gap-3">
                    <div className="w-10 h-10 rounded-btn bg-brand/10 text-brand flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold">TERM</span>
                      <span className="text-xs font-bold leading-none">{en.semester.split('-').pop()}</span>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-dark">{en.course_name || 'Course'}</h4>
                      <p className="text-[10px] text-neutral-500">{en.course_code} &bull; {en.credits} credits</p>
                    </div>
                  </div>
                ))}
                {enrollments.length === 0 && (
                  <p className="text-xs text-neutral-400">No active course registrations found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: MY PROFILE */}
      {currentTab === 'profile' && (
        <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft max-w-3xl">
          <div className="flex items-center justify-between pb-5 border-b border-borderDefault mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-brand/10 text-brand font-bold text-lg flex items-center justify-center border border-brand/20">
                {profile?.full_name?.slice(0, 2).toUpperCase() || 'SV'}
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-dark">{profile?.full_name}</h3>
                <p className="text-xs text-neutral-500 font-mono">Student ID: {profile?.student_code}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={<Edit2 className="w-3.5 h-3.5" />}
              onClick={() => setIsEditModalOpen(true)}
            >
              Edit Contact
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 bg-subtle rounded-btn border border-borderDefault">
              <p className="text-neutral-400 font-medium mb-1">Full Name (Official)</p>
              <p className="text-dark font-semibold">{profile?.full_name}</p>
            </div>
            <div className="p-3.5 bg-subtle rounded-btn border border-borderDefault">
              <p className="text-neutral-400 font-medium mb-1">Student ID Code</p>
              <p className="text-dark font-semibold font-mono">{profile?.student_code}</p>
            </div>
            <div className="p-3.5 bg-subtle rounded-btn border border-borderDefault flex items-start gap-2">
              <Phone className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <div>
                <p className="text-neutral-400 font-medium mb-0.5">Phone Number</p>
                <p className="text-dark font-medium">{profile?.phone || 'Not provided'}</p>
              </div>
            </div>
            <div className="p-3.5 bg-subtle rounded-btn border border-borderDefault flex items-start gap-2">
              <MapPin className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <div>
                <p className="text-neutral-400 font-medium mb-0.5">Residential Address</p>
                <p className="text-dark font-medium">{profile?.address || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: MY GRADES (READ-ONLY) */}
      {currentTab === 'grades' && (
        <div className="space-y-5">
          <StudentPerformanceChart grades={grades} />

          <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
            <div className="p-6 border-b border-borderDefault flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-dark">Academic Grade Transcript</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Official recorded grades for AY 2026 - 2027.</p>
              </div>
              <Badge variant="info">Read-Only View</Badge>
            </div>

          {/* Table Search & Filter Toolbar */}
          <div className="p-4 bg-subtle/50 border-b border-borderDefault flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-surface border border-borderDefault rounded-btn px-3 py-1.5 w-full sm:w-72 text-neutral-400 focus-within:ring-1 focus-within:ring-brand focus-within:border-brand">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search course name or code..."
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
                {uniqueSemesters.map((sem) => (
                  <option key={sem} value={sem}>{sem}</option>
                ))}
              </select>

              <select
                value={gradesStatusFilter}
                onChange={(e) => {
                  setGradesStatusFilter(e.target.value as any);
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
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-5">Semester</th>
                  <th className="py-3 px-5">Midterm (40%)</th>
                  <th className="py-3 px-5">Final (60%)</th>
                  <th className="py-3 px-5">Total Score</th>
                  <th className="py-3 px-5">Letter Grade</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredGrades
                  .slice((gradesPage - 1) * gradesPageSize, gradesPage * gradesPageSize)
                  .map((g) => (
                  <tr key={g.id} className="hover:bg-subtle/50 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-brand text-xs">
                        {g.course_name || 'Course'}
                      </div>
                      <div className="text-[11px] font-mono text-neutral-400">
                        {g.course_code || g.enrollment_id.slice(0, 16)} {g.credits ? `• ${g.credits} credits` : ''}
                      </div>
                    </td>
                    <td className="py-4 px-5 font-mono text-neutral-600 text-xs font-medium">
                      {g.semester || '-'}
                    </td>
                    <td className="py-4 px-5 font-semibold text-dark">
                      {g.midterm_score !== null && g.midterm_score !== undefined ? Number(g.midterm_score).toFixed(2) : '-'}
                    </td>
                    <td className="py-4 px-5 font-semibold text-dark">
                      {g.final_score !== null && g.final_score !== undefined ? Number(g.final_score).toFixed(2) : '-'}
                    </td>
                    <td className="py-4 px-5 font-bold text-brand">
                      {g.total_score !== null && g.total_score !== undefined ? Number(g.total_score).toFixed(2) : '-'}
                    </td>
                    <td className="py-4 px-5">
                      <LetterGradeBadge
                        total={g.total_score}
                        final={g.final_score}
                        letterGrade={g.letter_grade}
                        evaluation={g.evaluation}
                        showEvaluation={true}
                        size="sm"
                      />
                    </td>
                    <td className="py-4 px-5">
                      <Badge variant={g.total_score !== null ? 'success' : 'warning'}>
                        {g.total_score !== null ? 'Graded' : 'Pending'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {filteredGrades.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-neutral-400">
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

      {/* VIEW: ENROLLMENTS */}
      {currentTab === 'enrollments' && (
        <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
          <h3 className="font-heading text-base font-bold text-dark mb-4">Current Enrolled Courses</h3>
          {enrollments.length === 0 ? (
            <div className="p-8 text-center bg-subtle border border-borderDefault rounded-card">
              <p className="text-xs text-neutral-400">No active course registrations found for your account.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrollments.map((en) => (
                <div key={en.id} className="p-4 rounded-card border border-borderDefault bg-subtle/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-brand">{en.course_code}</span>
                    <Badge variant="success">{en.status}</Badge>
                  </div>
                  <h4 className="text-sm font-semibold text-dark">{en.course_name}</h4>
                  <p className="text-xs text-neutral-500 mt-1">
                    Credits: {en.credits} &bull; Semester: {en.semester}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: UPDATE CONTACT */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Contact Information"
        subtitle="You are permitted to update only your phone and residential address."
      >
        <form onSubmit={handleUpdateContact} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 0901234567"
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Residential Address</label>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter current address..."
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm" isLoading={isSaving}>
              Save Contact
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
