import React from 'react';

export type LetterGradeType = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'F' | '-';

export interface GradeEvaluation {
  letter: LetterGradeType;
  label: string;
  gpa4: number | null;
  isPassed: boolean;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}

/**
 * Evaluates total and final score according to academic constraints:
 * 1. Constraint: Missing/Unassigned score -> Pending ('-')
 * 2. Constraint: Điểm liệt kết thúc học phần (< 1.0) -> Auto 'F' (0.0 GPA)
 * 3. Constraint: Vietnamese Credit Standard (Thang điểm chữ tín chỉ):
 *    - >= 9.0 -> A+ (4.0 GPA, Xuất sắc)
 *    - >= 8.5 -> A  (3.7 GPA, Giỏi)
 *    - >= 8.0 -> B+ (3.5 GPA, Khá giỏi)
 *    - >= 7.0 -> B  (3.0 GPA, Khá)
 *    - >= 6.5 -> C+ (2.5 GPA, Trung bình khá)
 *    - >= 5.5 -> C  (2.0 GPA, Trung bình)
 *    - >= 5.0 -> D+ (1.5 GPA, Trung bình yếu)
 *    - >= 4.0 -> D  (1.0 GPA, Đạt)
 *    - < 4.0  -> F  (0.0 GPA, Không đạt / Học lại)
 */
export function evaluateGrade(
  total?: number | null,
  final?: number | null,
  isGraded: boolean = true
): GradeEvaluation {
  if (total === null || total === undefined || !isGraded) {
    return {
      letter: '-',
      label: 'Chưa có điểm',
      gpa4: null,
      isPassed: false,
      colorClass: 'text-neutral-400',
      bgClass: 'bg-subtle',
      borderClass: 'border-borderDefault',
    };
  }

  const tot = Number(total);
  const fin = final !== null && final !== undefined ? Number(final) : null;

  // Constraint: Điểm liệt (< 1.0)
  if (fin !== null && fin < 1.0) {
    return {
      letter: 'F',
      label: 'Không đạt (Điểm liệt)',
      gpa4: 0.0,
      isPassed: false,
      colorClass: 'text-red-700',
      bgClass: 'bg-red-50',
      borderClass: 'border-red-200',
    };
  }

  if (tot >= 9.0) {
    return {
      letter: 'A+',
      label: 'Xuất sắc',
      gpa4: 4.0,
      isPassed: true,
      colorClass: 'text-brand font-bold',
      bgClass: 'bg-brand/10',
      borderClass: 'border-brand/30',
    };
  }
  if (tot >= 8.5) {
    return {
      letter: 'A',
      label: 'Giỏi',
      gpa4: 3.7,
      isPassed: true,
      colorClass: 'text-brand font-bold',
      bgClass: 'bg-brand/10',
      borderClass: 'border-brand/20',
    };
  }
  if (tot >= 8.0) {
    return {
      letter: 'B+',
      label: 'Khá giỏi',
      gpa4: 3.5,
      isPassed: true,
      colorClass: 'text-blue-700 font-bold',
      bgClass: 'bg-blue-50',
      borderClass: 'border-blue-200',
    };
  }
  if (tot >= 7.0) {
    return {
      letter: 'B',
      label: 'Khá',
      gpa4: 3.0,
      isPassed: true,
      colorClass: 'text-blue-700 font-bold',
      bgClass: 'bg-blue-50',
      borderClass: 'border-blue-200',
    };
  }
  if (tot >= 6.5) {
    return {
      letter: 'C+',
      label: 'Trung bình khá',
      gpa4: 2.5,
      isPassed: true,
      colorClass: 'text-amber-800 font-semibold',
      bgClass: 'bg-amber-50',
      borderClass: 'border-amber-200',
    };
  }
  if (tot >= 5.5) {
    return {
      letter: 'C',
      label: 'Trung bình',
      gpa4: 2.0,
      isPassed: true,
      colorClass: 'text-amber-800 font-semibold',
      bgClass: 'bg-amber-50',
      borderClass: 'border-amber-200',
    };
  }
  if (tot >= 5.0) {
    return {
      letter: 'D+',
      label: 'Trung bình yếu',
      gpa4: 1.5,
      isPassed: true,
      colorClass: 'text-orange-800 font-semibold',
      bgClass: 'bg-orange-50',
      borderClass: 'border-orange-200',
    };
  }
  if (tot >= 4.0) {
    return {
      letter: 'D',
      label: 'Đạt',
      gpa4: 1.0,
      isPassed: true,
      colorClass: 'text-orange-800 font-semibold',
      bgClass: 'bg-orange-50',
      borderClass: 'border-orange-200',
    };
  }
  return {
    letter: 'F',
    label: 'Không đạt (Học lại)',
    gpa4: 0.0,
    isPassed: false,
    colorClass: 'text-red-700 font-bold',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
  };
}

/**
 * Computes Option B total score with constraint boundary [0.0, 10.0]:
 * Total = 0.4 * Midterm + 0.6 * Final
 */
export function calculateTotalScore(
  midterm?: number | null,
  final?: number | null
): number {
  const m = midterm !== null && midterm !== undefined ? Math.max(0, Math.min(10, Number(midterm))) : 0;
  const f = final !== null && final !== undefined ? Math.max(0, Math.min(10, Number(final))) : 0;
  return parseFloat((m * 0.4 + f * 0.6).toFixed(2));
}

/**
 * Editorial Letter Grade Badge Component
 */
export const LetterGradeBadge: React.FC<{
  total?: number | null;
  final?: number | null;
  letterGrade?: string | null;
  evaluation?: string | null;
  showEvaluation?: boolean;
  size?: 'sm' | 'md';
}> = ({
  total,
  final,
  letterGrade,
  evaluation: explicitEval,
  showEvaluation = false,
  size = 'md',
}) => {
  const isGraded = total !== null && total !== undefined;
  const evalData = evaluateGrade(total, final, isGraded);
  const displayLetter = letterGrade || evalData.letter;
  const displayEval = explicitEval || evalData.label;

  const tooltip = displayLetter === '-'
    ? 'Chưa cập nhật điểm'
    : `Điểm chữ: ${displayLetter} • Đánh giá: ${displayEval}${evalData.gpa4 !== null ? ` (GPA 4.0: ${evalData.gpa4.toFixed(1)})` : ''}`;

  const sizeClasses = size === 'sm'
    ? 'px-2 py-0.5 text-[11px]'
    : 'px-2.5 py-1 text-xs';

  return (
    <div
      title={tooltip}
      className={`inline-flex items-center justify-center gap-1.5 rounded-btn border transition-all select-none ${evalData.bgClass} ${evalData.colorClass} ${evalData.borderClass} ${sizeClasses}`}
    >
      <span className="font-mono font-bold tracking-tight">{displayLetter}</span>
      {showEvaluation && displayLetter !== '-' && (
        <span className="text-[10px] opacity-75 font-normal hidden sm:inline">
          {displayEval}
        </span>
      )}
    </div>
  );
};
