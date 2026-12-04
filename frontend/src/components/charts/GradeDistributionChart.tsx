import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BarChart3, Users, Award, CheckCircle2 } from 'lucide-react';

interface ScoreItem {
  midterm?: number | null;
  final?: number | null;
  total?: number | null;
}

interface GradeDistributionChartProps {
  grades: ScoreItem[];
  courseName?: string;
  courseCode?: string;
  timeline?: string;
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
        <p className="font-semibold text-dark">Thang điểm: {label}</p>
        <p className="text-brand font-medium mt-1">
          Số sinh viên: <span className="font-bold">{data.count}</span> ({data.percentage}%)
        </p>
        <p className="text-[11px] text-neutral-500 mt-0.5">Xếp loại: {data.rating}</p>
      </div>
    );
  }
  return null;
};

export const GradeDistributionChart: React.FC<GradeDistributionChartProps> = ({
  grades,
  courseName,
  courseCode,
  timeline,
}) => {
  const { chartData, stats } = useMemo(() => {
    // Valid total scores
    const validScores = grades
      .map((g) => (g.total !== null && g.total !== undefined ? Number(g.total) : null))
      .filter((s): s is number => s !== null && !isNaN(s));

    const totalStudents = validScores.length;

    // 10 score bins: [0-1], (1-2], ..., (9-10]
    const bins = [
      { range: '0 - 1', min: 0, max: 1.0, rating: 'Kém' },
      { range: '1 - 2', min: 1.0, max: 2.0, rating: 'Kém' },
      { range: '2 - 3', min: 2.0, max: 3.0, rating: 'Yếu' },
      { range: '3 - 4', min: 3.0, max: 4.0, rating: 'Yếu' },
      { range: '4 - 5', min: 4.0, max: 5.0, rating: 'Cần thi lại' },
      { range: '5 - 6', min: 5.0, max: 6.0, rating: 'Trung bình' },
      { range: '6 - 7', min: 6.0, max: 7.0, rating: 'Trung bình khá' },
      { range: '7 - 8', min: 7.0, max: 8.0, rating: 'Khá' },
      { range: '8 - 9', min: 8.0, max: 9.0, rating: 'Giỏi' },
      { range: '9 - 10', min: 9.0, max: 10.0, rating: 'Xuất sắc' },
    ];

    const distribution = bins.map((bin, index) => {
      let count = 0;
      validScores.forEach((score) => {
        if (index === 0) {
          if (score >= bin.min && score <= bin.max) count++;
        } else {
          if (score > bin.min && score <= bin.max) count++;
        }
      });
      const percentage = totalStudents > 0 ? ((count / totalStudents) * 100).toFixed(1) : '0';
      return {
        range: bin.range,
        count,
        percentage,
        rating: bin.rating,
      };
    });

    // Statistical summary
    const avgScore =
      totalStudents > 0
        ? (validScores.reduce((a, b) => a + b, 0) / totalStudents).toFixed(2)
        : '0.00';
    const passedCount = validScores.filter((s) => s >= 5.0).length;
    const passRate =
      totalStudents > 0 ? ((passedCount / totalStudents) * 100).toFixed(1) : '0.0';
    const maxScore = totalStudents > 0 ? Math.max(...validScores).toFixed(2) : '0.00';

    return {
      chartData: distribution,
      stats: {
        totalStudents,
        avgScore,
        passRate,
        maxScore,
      },
    };
  }, [grades]);

  if (stats.totalStudents === 0) {
    return (
      <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
        <div className="flex items-center justify-between pb-3 border-b border-borderDefault">
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand" />
            <h4 className="font-heading text-sm font-bold text-dark">
              Phổ điểm môn học: {courseName || 'Khóa học'} ({courseCode || 'N/A'})
            </h4>
            {timeline && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand/10 text-brand font-semibold border border-brand/20">
                {timeline}
              </span>
            )}
          </div>
        </div>
        <div className="py-8 text-center text-xs text-neutral-400">
          Chưa có sinh viên nào có điểm tổng kết trong danh sách môn học này{timeline ? ` (${timeline})` : ''}.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-borderDefault gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand" />
            <h4 className="font-heading text-sm font-bold text-dark">
              Phổ điểm môn học (Grade Distribution): {courseName || 'Khóa học'} ({courseCode || 'N/A'})
            </h4>
            {timeline && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand/10 text-brand font-semibold border border-brand/20">
                {timeline}
              </span>
            )}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">
            Đường phân phối tần suất điểm tổng kết của toàn bộ sinh viên đã ghi nhận điểm.
          </p>
        </div>

        {/* Quick KPI badges */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-subtle border border-borderDefault text-xs">
            <Users className="w-3.5 h-3.5 text-neutral-500" />
            <span className="text-neutral-500">Sĩ số:</span>
            <span className="font-bold text-dark">{stats.totalStudents}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-subtle border border-borderDefault text-xs">
            <Award className="w-3.5 h-3.5 text-brand" />
            <span className="text-neutral-500">ĐTB:</span>
            <span className="font-bold text-brand">{stats.avgScore}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn bg-status-successBg text-status-successText text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Đạt: {stats.passRate}%</span>
          </div>
        </div>
      </div>

      {/* Chart container */}
      <div className="pt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#174C40" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#174C40" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="range"
              stroke="#9CA3AF"
              tick={{ fontSize: 11, fill: '#6B7280' }}
              tickLine={false}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <YAxis
              allowDecimals={false}
              stroke="#9CA3AF"
              tick={{ fontSize: 11, fill: '#6B7280' }}
              tickLine={false}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#174C40"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#gradeGradient)"
              activeDot={{ r: 5, fill: '#2D7A68', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
