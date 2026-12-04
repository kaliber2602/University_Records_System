import React, { useEffect, useState } from 'react';
import { sileo } from 'sileo';
import api from '../../services/api';
import { Course, Student, Grade } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Pagination } from '../../components/common/Pagination';
import { GradeDistributionChart } from '../../components/charts/GradeDistributionChart';
import { LetterGradeBadge, calculateTotalScore } from '../../utils/grade';
import {
  Save,
  Search,
  Filter,
  X,
} from 'lucide-react';

interface LecturerWorkspaceProps {
  currentTab: string;
}

export const LecturerWorkspace: React.FC<LecturerWorkspaceProps> = ({ currentTab }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [roster, setRoster] = useState<Student[]>([]);
  const [gradesMap, setGradesMap] = useState<Record<string, { midterm: number; final: number; total: number; gradeId?: string }>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'graded' | 'pending'>('all');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/courses/?assigned_only=true');
      setCourses(res.data);
      if (res.data.length > 0) {
        setSelectedCourse(res.data[0]);
        fetchCourseRoster(res.data[0].id);
      } else {
        setSelectedCourse(null);
        setRoster([]);
        setGradesMap({});
      }
    } catch (err) {
      console.error('Failed to fetch assigned courses:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCourseRoster = async (courseId: string) => {
    try {
      const [rosterRes, gradesRes] = await Promise.all([
        api.get(`/courses/${courseId}/roster`),
        api.get(`/grades/?course_id=${courseId}`),
      ]);
      setRoster(rosterRes.data);
      
      const realGrades: Grade[] = gradesRes.data || [];
      const initialMap: Record<string, { midterm: number; final: number; total: number; gradeId?: string }> = {};

      rosterRes.data.forEach((st: Student) => {
        const matchingGrade = realGrades.find(
          (g) => g.student_code === st.student_code
        );
        if (matchingGrade) {
          initialMap[st.id] = {
            gradeId: matchingGrade.id,
            midterm: matchingGrade.midterm_score !== null && matchingGrade.midterm_score !== undefined ? Number(matchingGrade.midterm_score) : 0,
            final: matchingGrade.final_score !== null && matchingGrade.final_score !== undefined ? Number(matchingGrade.final_score) : 0,
            total: matchingGrade.total_score !== null && matchingGrade.total_score !== undefined ? Number(matchingGrade.total_score) : 0,
          };
        } else {
          initialMap[st.id] = {
            midterm: 0,
            final: 0,
            total: 0,
          };
        }
      });
      setGradesMap(initialMap);
    } catch (err) {
      console.error('Failed to fetch roster & grades:', err);
    }
  };

  const handleScoreChange = (studentId: string, field: 'midterm' | 'final', value: string) => {
    let num = parseFloat(value);
    if (isNaN(num)) num = 0;
    // Domain Constraint: Scores must be strictly within [0.0, 10.0]
    if (num < 0) num = 0;
    if (num > 10) num = 10;
    setGradesMap((prev) => {
      const curr = prev[studentId] || { midterm: 0, final: 0, total: 0 };
      const updated = { ...curr, [field]: num };
      // 40% midterm, 60% final (Option B Constraint)
      updated.total = calculateTotalScore(updated.midterm, updated.final);
      return { ...prev, [studentId]: updated };
    });
  };

  const handleSaveGrade = async (studentId: string) => {
    const gradeData = gradesMap[studentId];
    if (!gradeData || !gradeData.gradeId) return;

    try {
      await api.put(`/grades/${gradeData.gradeId}`, {
        midterm_score: gradeData.midterm,
        final_score: gradeData.final,
        total_score: gradeData.total,
      });
      sileo.success({
        title: 'Grade Saved',
        description: 'Grade saved successfully and recorded in Audit Log (T10).'
      });
    } catch (err: any) {
      sileo.error({
        title: 'Save Failed',
        description: err.response?.data?.detail || 'Failed to update grade.'
      });
    }
  };

  const gradedCount = roster.filter((st) => {
    const g = gradesMap[st.id];
    return g && g.total > 0;
  }).length;
  const progressPercent = roster.length > 0 ? Math.round((gradedCount / roster.length) * 100) : 0;

  const filteredRoster = roster.filter((st) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      st.full_name.toLowerCase().includes(q) ||
      st.student_code.toLowerCase().includes(q);

    const grade = gradesMap[st.id];
    const isGraded = grade && grade.total > 0;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'graded' && isGraded) ||
      (statusFilter === 'pending' && !isGraded);

    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-surface rounded-card border border-borderDefault shadow-soft">
        <p className="text-xs text-neutral-400">Loading lecturer workspace...</p>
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
              <h2 className="font-heading text-2xl font-bold text-dark">Lecturer Academic Portal</h2>
              <p className="text-xs text-neutral-500 mt-1">Review assigned course rosters and submit official student grades.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Assigned Courses</span>
              <p className="font-heading text-3xl font-bold text-dark mt-2">{courses.length}</p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Students in Roster</span>
              <p className="font-heading text-3xl font-bold text-dark mt-2">{roster.length}</p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Grading Progress</span>
              <p className="font-heading text-3xl font-bold text-brand mt-2">{progressPercent}%</p>
            </div>
          </div>

          {/* Grade Distribution Line Chart */}
          <div className="space-y-3">
            {courses.length > 1 && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-600">Chọn môn học xem phổ điểm:</span>
                <select
                  value={selectedCourse?.id || ''}
                  onChange={(e) => {
                    const found = courses.find((c) => c.id === e.target.value);
                    if (found) {
                      setSelectedCourse(found);
                      fetchCourseRoster(found.id);
                    }
                  }}
                  className="text-xs bg-surface border border-borderDefault rounded-btn px-3 py-1.5 text-dark font-medium focus:outline-none focus:ring-1 focus:ring-brand"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.course_code} - {c.course_name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <GradeDistributionChart
              grades={Object.values(gradesMap)}
              courseName={selectedCourse?.course_name}
              courseCode={selectedCourse?.course_code}
              timeline="Lớp học phần phụ trách"
            />
          </div>
        </div>
      )}

      {/* COURSES TAB */}
      {currentTab === 'courses' && (
        <div className="space-y-4">
          <h3 className="font-heading text-base font-bold text-dark">My Assigned Teaching Courses</h3>
          {courses.length === 0 ? (
            <div className="p-8 text-center bg-surface border border-borderDefault rounded-card">
              <p className="text-xs text-neutral-400">No teaching courses currently assigned to your account.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    setSelectedCourse(c);
                    fetchCourseRoster(c.id);
                  }}
                  className={`p-5 rounded-card border cursor-pointer transition-all ${
                    selectedCourse?.id === c.id
                      ? 'border-brand bg-brand/5 shadow-soft'
                      : 'border-borderDefault bg-surface hover:bg-subtle'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-brand">{c.course_code}</span>
                    <Badge variant="success">Assigned</Badge>
                  </div>
                  <h4 className="text-sm font-semibold text-dark">{c.course_name}</h4>
                  <p className="text-xs text-neutral-500 mt-1">Credits: {c.credits}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* GRADE MANAGEMENT TAB */}
      {(currentTab === 'grading' || currentTab === 'courses') && (
        <div className="space-y-5">
          <GradeDistributionChart
            grades={Object.values(gradesMap)}
            courseName={selectedCourse?.course_name}
            courseCode={selectedCourse?.course_code}
            timeline="Lớp học phần phụ trách"
          />

          <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
            <div className="p-5 border-b border-borderDefault flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-dark">
                Grade Entry: {selectedCourse?.course_name || 'Software Security'} ({selectedCourse?.course_code || '503001'})
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Formula: Midterm (40%) + Final (60%) = Total Score. Changes are logged in the append-only audit trail.
              </p>
            </div>
            <Badge variant="success">Authorized Modifier</Badge>
          </div>

          {/* Table Search & Filter Toolbar */}
          <div className="p-4 bg-subtle/50 border-b border-borderDefault flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-surface border border-borderDefault rounded-btn px-3 py-1.5 w-full sm:w-72 text-neutral-400 focus-within:ring-1 focus-within:ring-brand focus-within:border-brand">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search student name or code..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-xs text-dark placeholder:text-neutral-400 focus:outline-none w-full"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-neutral-400 hover:text-dark">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Filter className="w-3.5 h-3.5 text-neutral-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="text-xs bg-surface border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Grading Status</option>
                <option value="graded">Graded (Score &gt; 0)</option>
                <option value="pending">Pending (Unassigned)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Student Name</th>
                  <th className="py-3 px-5">Student Code</th>
                  <th className="py-3 px-5">Midterm (40%)</th>
                  <th className="py-3 px-5">Final (60%)</th>
                  <th className="py-3 px-5">Computed Total</th>
                  <th className="py-3 px-5 text-center">Letter Grade</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredRoster
                  .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                  .map((st) => {
                  const currentScores = gradesMap[st.id] || { midterm: 0, final: 0, total: 0 };
                  const isRecordGraded = currentScores.midterm > 0 || currentScores.final > 0 || currentScores.total > 0;
                  return (
                    <tr key={st.id} className="hover:bg-subtle/50 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-dark">{st.full_name}</td>
                      <td className="py-3.5 px-5 font-mono text-neutral-500">{st.student_code}</td>
                      <td className="py-3.5 px-5">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          value={currentScores.midterm}
                          onChange={(e) => handleScoreChange(st.id, 'midterm', e.target.value)}
                          className="w-20 bg-surface border border-borderDefault rounded-btn px-2.5 py-1 text-xs font-semibold text-dark focus:ring-1 focus:ring-brand focus:outline-none"
                        />
                      </td>
                      <td className="py-3.5 px-5">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          value={currentScores.final}
                          onChange={(e) => handleScoreChange(st.id, 'final', e.target.value)}
                          className="w-20 bg-surface border border-borderDefault rounded-btn px-2.5 py-1 text-xs font-semibold text-dark focus:ring-1 focus:ring-brand focus:outline-none"
                        />
                      </td>
                      <td className="py-3.5 px-5 font-bold text-brand">{currentScores.total.toFixed(2)}</td>
                      <td className="py-3.5 px-5 text-center">
                        <LetterGradeBadge
                          total={isRecordGraded ? currentScores.total : null}
                          final={isRecordGraded ? currentScores.final : null}
                          showEvaluation={true}
                          size="sm"
                        />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Button
                          variant="brand"
                          size="sm"
                          icon={<Save className="w-3.5 h-3.5" />}
                          onClick={() => handleSaveGrade(st.id)}
                        >
                          Save
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {filteredRoster.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-neutral-400">
                      No student records match your search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredRoster.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>
      )}
    </div>
  );
};
