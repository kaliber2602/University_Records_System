import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Grade } from '../../types';
import { TrendingUp, BookOpen, Award, CheckCircle } from 'lucide-react';

interface StudentPerformanceChartProps {
  grades: Grade[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-surface border border-borderDefault shadow-soft rounded-btn p-3 text-xs">
        <p className="font-bold text-dark">{data.courseName || label}</p>
        <p className="text-[11px] text-neutral-500 font-mono mb-2">
          {data.courseCode} &bull; {data.semester}
        </p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-neutral-500">Điểm giữa kỳ:</span>
            <span className="font-semibold text-emerald-700">
              {data.midterm !== null && data.midterm !== undefined ? data.midterm.toFixed(2) : 'Chưa có'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-neutral-500">Điểm cuối kỳ:</span>
            <span className="font-semibold text-neutral-700">
              {data.final !== null && data.final !== undefined ? data.final.toFixed(2) : 'Chưa có'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 pt-1 border-t border-borderDefault">
            <span className="font-medium text-dark">Tổng kết:</span>
            <span className="font-bold text-brand">
              {data.total !== null && data.total !== undefined ? data.total.toFixed(2) : 'Đang cập nhật'}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export const StudentPerformanceChart: React.FC<StudentPerformanceChartProps> = ({ grades }) => {
  const { chartData, stats } = useMemo(() => {
    // Filter items with at least midterm or total score
    const validGrades = grades.filter(
      (g) =>
        (g.midterm_score !== null && g.midterm_score !== undefined) ||
        (g.total_score !== null && g.total_score !== undefined)
    );

    // Format chart points
    const points = validGrades.map((g) => {
      const code = g.course_code || 'N/A';
      const name = g.course_name || code;
      const shortName = name.length > 18 ? name.slice(0, 16) + '...' : name;
      return {
        label: `${code}`,
        courseCode: code,
        courseName: name,
        shortName,
        semester: g.semester || '',
        midterm: g.midterm_score !== null && g.midterm_score !== undefined ? Number(g.midterm_score) : null,
        final: g.final_score !== null && g.final_score !== undefined ? Number(g.final_score) : null,
        total: g.total_score !== null && g.total_score !== undefined ? Number(g.total_score) : null,
      };
    });

    const totalScores = validGrades
      .map((g) => (g.total_score !== null && g.total_score !== undefined ? Number(g.total_score) : null))
      .filter((s): s is number => s !== null && !isNaN(s));

    const avgTotal =
      totalScores.length > 0
        ? (totalScores.reduce((a, b) => a + b, 0) / totalScores.length).toFixed(2)
        : '0.00';

    const maxTotal = totalScores.length > 0 ? Math.max(...totalScores).toFixed(2) : '0.00';

    return {
      chartData: points,
      stats: {
        gradedCourses: validGrades.length,
        avgTotal,
        maxTotal,
      },
    };
  }, [grades]);

  if (chartData.length === 0) {
    return (
      <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
        <div className="flex items-center justify-between pb-3 border-b border-borderDefault">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand" />
            <h4 className="font-heading text-sm font-bold text-dark">Diễn biến kết quả học tập</h4>
          </div>
        </div>
        <div className="py-8 text-center text-xs text-neutral-400">
          Chưa có dữ liệu điểm số nào được ghi nhận để hiển thị biểu đồ xu hướng.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-borderDefault gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand" />
            <h4 className="font-heading text-sm font-bold text-dark">
              Xu hướng kết quả học tập (Academic Performance Trend)
            </h4>
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">
            So sánh điểm giữa kỳ và điểm tổng kết qua từng môn học đã đăng ký.
          </p>
        </div>

        {/* Quick KPI badges */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-subtle border border-borderDefault text-xs">
            <BookOpen className="w-3.5 h-3.5 text-neutral-500" />
            <span className="text-neutral-500">Môn có điểm:</span>
            <span className="font-bold text-dark">{stats.gradedCourses}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-subtle border border-borderDefault text-xs">
            <Award className="w-3.5 h-3.5 text-brand" />
            <span className="text-neutral-500">ĐTB tích lũy:</span>
            <span className="font-bold text-brand">{stats.avgTotal}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-status-successBg text-status-successText text-xs font-semibold">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Cao nhất: {stats.maxTotal}</span>
          </div>
        </div>
      </div>

      {/* Line Chart */}
      <div className="pt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="label"
              stroke="#9CA3AF"
              tick={{ fontSize: 11, fill: '#6B7280' }}
              tickLine={false}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <YAxis
              domain={[0, 10]}
              ticks={[0, 2, 4, 6, 8, 10]}
              stroke="#9CA3AF"
              tick={{ fontSize: 11, fill: '#6B7280' }}
              tickLine={false}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ paddingBottom: '12px', fontSize: '11px' }}
            />
            <Line
              type="monotone"
              name="Điểm giữa kỳ (40%)"
              dataKey="midterm"
              stroke="#2D7A68"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={{ r: 4, fill: '#2D7A68' }}
              activeDot={{ r: 6, fill: '#2D7A68' }}
              connectNulls
            />
            <Line
              type="monotone"
              name="Điểm tổng kết (100%)"
              dataKey="total"
              stroke="#174C40"
              strokeWidth={2.5}
              dot={{ r: 5, fill: '#174C40' }}
              activeDot={{ r: 7, fill: '#174C40', stroke: '#FFFFFF', strokeWidth: 2 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
