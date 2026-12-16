// src/utils/schoolCalendar.ts
import { Subject } from '../types';

export type ExamType = 'mid_hk1' | 'final_hk1' | 'mid_hk2' | 'final_hk2';

export interface ExamMilestone {
  id: ExamType;
  title: string;
  shortTitle: string;
  semester: 'hk1' | 'hk2';
  week: number;
  durationMinutes: number; // 35 minutes
  questionCount: number;  // 10-12 questions
  description: string;
  scopeText: string;
  badgeColor: string;
}

export const EXAM_MILESTONES: ExamMilestone[] = [
  {
    id: 'mid_hk1',
    title: 'Đề kiểm tra Đánh giá Giữa Học kỳ I',
    shortTitle: 'Giữa Kỳ 1 (Tuần 9)',
    semester: 'hk1',
    week: 9,
    durationMinutes: 35,
    questionCount: 12,
    description: 'Kiểm tra kiến thức từ Tuần 1 đến Tuần 9 (Toán: lớp triệu, đo góc, yến tạ tấn; Tiếng Việt: Danh từ, Động từ, kể chuyện; Tiếng Anh: Unit 1 – 5).',
    scopeText: 'Toán: Bài 1 – 21 | Tiếng Việt: Tuần 1 – 9 (Kết nối tri thức) | Tiếng Anh: Unit 1 – 5',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  {
    id: 'final_hk1',
    title: 'Đề kiểm tra Đánh giá Cuối Học kỳ I',
    shortTitle: 'Cuối Kỳ 1 (Tuần 18)',
    semester: 'hk1',
    week: 18,
    durationMinutes: 35,
    questionCount: 12,
    description: 'Kiểm tra toàn diện kiến thức Học kỳ 1 (Toán: tổng hiệu, hình học; Tiếng Việt: Danh – Động – Tính từ, nhân hóa, dấu câu; Tiếng Anh: Unit 1 – 10).',
    scopeText: 'Toán: Bài 1 – 37 | Tiếng Việt: Toàn bộ Tuần 1 – 18 (Tập 1) | Tiếng Anh: Unit 1 – 10',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300'
  },
  {
    id: 'mid_hk2',
    title: 'Đề kiểm tra Đánh giá Giữa Học kỳ II',
    shortTitle: 'Giữa Kỳ 2 (Tuần 26)',
    semester: 'hk2',
    week: 26,
    durationMinutes: 35,
    questionCount: 12,
    description: 'Kiểm tra kiến thức từ Tuần 19 đến Tuần 26 (Toán: phân số; Tiếng Việt: Chủ ngữ, Vị ngữ, Trạng ngữ, tả cây cối; Tiếng Anh: Unit 11 – 15).',
    scopeText: 'Toán: Tuần 19 – 26 | Tiếng Việt: Tuần 19 – 26 (Tập 2) | Tiếng Anh: Unit 11 – 15',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300'
  },
  {
    id: 'final_hk2',
    title: 'Đề kiểm tra Đánh giá Cuối Năm học (Cuối Học kỳ II)',
    shortTitle: 'Cuối Kỳ 2 (Tuần 35)',
    semester: 'hk2',
    week: 35,
    durationMinutes: 35,
    questionCount: 12,
    description: 'Đề thi tổng hợp toàn diện cả năm lớp 4 (Toán: phân số, tỉ số, diện tích; Tiếng Việt: Thành phần câu, dấu câu, miêu tả con vật; Tiếng Anh: Unit 11 – 20).',
    scopeText: 'Toán: Tuần 19 – 35 | Tiếng Việt: Toàn bộ Tuần 19 – 35 (Tập 2) | Tiếng Anh: Unit 11 – 20',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  }
];

/**
 * Academic Calendar Calculation Rules:
 * - Week 1 starts in the week containing September 5th.
 * - If September 5th is Friday (5) or Saturday (6), Week 1 starts the following Monday.
 * - Tết Nguyên Đán holiday week is excluded from academic weeks (shifts forward).
 * - For school year 2026-2027:
 *   + 05/09/2026 is Saturday -> Week 1 begins on Monday 07/09/2026.
 *   + Semester 2 Week 19 begins on Monday 11/01/2027.
 */
export function getSchoolYearDates(year = 2026) {
  // Determine Week 1 Monday
  const sep5 = new Date(year, 8, 5); // Month 8 is September (0-indexed)
  const dayOfWeek = sep5.getDay(); // 0 is Sunday, 5 is Friday, 6 is Saturday
  let week1Monday = new Date(year, 8, 5);

  if (dayOfWeek === 6) { // Saturday
    week1Monday.setDate(sep5.getDate() + 2); // Monday 7/9
  } else if (dayOfWeek === 5) { // Friday
    week1Monday.setDate(sep5.getDate() + 3); // Monday 8/9
  } else if (dayOfWeek === 0) { // Sunday
    week1Monday.setDate(sep5.getDate() + 1); // Monday 6/9
  } else {
    // If Mon(1), Tue(2), Wed(3), Thu(4): Monday of that week
    week1Monday.setDate(sep5.getDate() - (dayOfWeek - 1));
  }

  // Week 19 Monday (Semester 2 Start)
  // For 2026: 11/01/2027
  const sem2Monday = new Date(year + 1, 0, 11);

  return {
    schoolYear: `${year} - ${year + 1}`,
    week1Monday,
    sem2Monday,
  };
}

/**
 * Calculates current academic week based on a given date.
 */
export function getCurrentAcademicWeek(targetDate: Date = new Date(), schoolYear = 2026) {
  const { week1Monday, sem2Monday } = getSchoolYearDates(schoolYear);
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;

  // Before school starts
  if (targetDate < week1Monday) {
    return {
      week: 1,
      semester: 'hk1' as const,
      isBeforeYear: true,
      label: 'Tuần 1 (Chuẩn bị khai giảng)'
    };
  }

  // If in Semester 2 (on or after sem2Monday)
  if (targetDate >= sem2Monday) {
    const diffWeeks = Math.floor((targetDate.getTime() - sem2Monday.getTime()) / msPerWeek);
    // Note: Tết holiday week shifts
    const week = Math.min(Math.max(19 + diffWeeks, 19), 35);
    return {
      week,
      semester: 'hk2' as const,
      isBeforeYear: false,
      label: `Tuần ${week} (Học kỳ II)`
    };
  }

  // In Semester 1
  const diffWeeks = Math.floor((targetDate.getTime() - week1Monday.getTime()) / msPerWeek);
  const week = Math.min(Math.max(1 + diffWeeks, 1), 18);
  return {
    week,
    semester: 'hk1' as const,
    isBeforeYear: false,
    label: `Tuần ${week} (Học kỳ I)`
  };
}
