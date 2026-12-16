import {
  ContestAssignTarget,
  ContestExamType,
  ContestItem,
  Question,
  UserAccount,
  WeekLesson,
} from '../types';

export const EXAM_TYPE_OPTIONS: {
  id: ContestExamType;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'lesson_range',
    label: 'Từ bài ... đến bài ...',
    shortLabel: 'Theo khoảng bài',
    description: 'Chọn tự do đơn vị kiến thức từ bài học bắt đầu đến bài học kết thúc',
  },
  {
    id: 'topic',
    label: 'Theo chuyên đề',
    shortLabel: 'Chuyên đề',
    description: 'Tổng hợp câu hỏi theo 1 hoặc nhiều chuyên đề kiến thức',
  },
  {
    id: 'midterm_hk1',
    label: 'Giữa Học kì 1',
    shortLabel: 'Giữa HK1',
    description: 'Tổng hợp kiến thức trọng tâm Tuần 1 → Tuần 9',
  },
  {
    id: 'final_hk1',
    label: 'Cuối Học kì 1',
    shortLabel: 'Cuối HK1',
    description: 'Tổng hợp toàn bộ kiến thức Học kì 1 (Tuần 1 → Tuần 18)',
  },
  {
    id: 'midterm_hk2',
    label: 'Giữa Học kì 2',
    shortLabel: 'Giữa HK2',
    description: 'Tổng hợp kiến thức trọng tâm Tuần 19 → Tuần 27',
  },
  {
    id: 'final_hk2',
    label: 'Cuối Học kì 2 / Cả năm',
    shortLabel: 'Cuối HK2',
    description: 'Tổng hợp kiến thức Học kì 2 (Tuần 19 → Tuần 35)',
  },
  {
    id: 'custom_lessons',
    label: 'Tự chọn nhiều bài bất kỳ',
    shortLabel: 'Tự chọn bài',
    description: 'Tích chọn từng bài học cụ thể để ghép đề linh hoạt',
  },
];

export function getExamTypeShortLabel(type?: ContestExamType): string {
  const found = EXAM_TYPE_OPTIONS.find((o) => o.id === type);
  return found ? found.shortLabel : 'Kiểm tra lớp';
}

export function getAssignTargetSummary(contest: ContestItem): string {
  const target: ContestAssignTarget =
    contest.assignTargetType ||
    (contest.assignedStudentIds && contest.assignedStudentIds.length > 0
      ? contest.assignedStudentIds.length === 1
        ? 'individual'
        : 'student_group'
      : contest.classId && contest.classId !== 'all'
        ? 'class'
        : 'all');

  if (target === 'individual') {
    const name = contest.assignedStudentNames?.[0] || '1 học sinh';
    return `Giao riêng: ${name}`;
  }
  if (target === 'student_group') {
    const count = contest.assignedStudentIds?.length || 0;
    const preview = (contest.assignedStudentNames || []).slice(0, 2).join(', ');
    return preview
      ? `Nhóm ${count} HS (${preview}${count > 2 ? '...' : ''})`
      : `Nhóm ${count} học sinh`;
  }
  if (target === 'class') {
    return `Lớp: ${contest.className || 'Theo lớp'}`;
  }
  return 'Toàn trường (Mọi HS)';
}

/**
 * Determine whether a student is allowed to see and take a contest.
 */
export function canStudentAccessContest(
  contest: ContestItem,
  user: UserAccount | null
): boolean {
  if (!user) return false;
  if (user.role === 'admin' || user.role === 'teacher') return true;

  const target: ContestAssignTarget =
    contest.assignTargetType ||
    (contest.assignedStudentIds && contest.assignedStudentIds.length > 0
      ? 'student_group'
      : contest.classId && contest.classId !== 'all'
        ? 'class'
        : 'all');

  if (target === 'individual' || target === 'student_group') {
    return Array.isArray(contest.assignedStudentIds) && contest.assignedStudentIds.includes(user.uid);
  }
  if (target === 'class') {
    return Boolean(user.classId && contest.classId === user.classId);
  }
  return true;
}

/**
 * Filter lessons according to the selected exam mode.
 */
export function getLessonsForExamScope(
  lessons: WeekLesson[],
  examType: ContestExamType,
  options: {
    fromIdx: number;
    toIdx: number;
    selectedTopics: string[];
    selectedLessonIds: string[];
    includeFullYearForFinalHk2?: boolean;
  }
): { matchedLessons: WeekLesson[]; scopeLabel: string } {
  if (lessons.length === 0) return { matchedLessons: [], scopeLabel: '' };

  if (examType === 'lesson_range') {
    const start = Math.max(0, Math.min(options.fromIdx, options.toIdx));
    const end = Math.min(lessons.length - 1, Math.max(options.fromIdx, options.toIdx));
    const slice = lessons.slice(start, end + 1);
    const first = slice[0];
    const last = slice[slice.length - 1];
    const scopeLabel =
      slice.length === 1
        ? `${first.title}`
        : `Từ ${first.title.split('.')[0]} (Tuần ${first.week}) → ${last.title.split('.')[0]} (Tuần ${last.week})`;
    return { matchedLessons: slice, scopeLabel };
  }

  if (examType === 'topic') {
    const matched = lessons.filter((l) => options.selectedTopics.includes(l.topic));
    const scopeLabel =
      options.selectedTopics.length > 0
        ? `Chuyên đề: ${options.selectedTopics.slice(0, 2).join(', ')}${
            options.selectedTopics.length > 2 ? ` (+${options.selectedTopics.length - 2})` : ''
          }`
        : 'Chưa chọn chuyên đề';
    return { matchedLessons: matched, scopeLabel };
  }

  if (examType === 'midterm_hk1') {
    const matched = lessons.filter((l) => l.semester === 'hk1' && l.week <= 9);
    return { matchedLessons: matched, scopeLabel: 'Giữa Học kì 1 (Tuần 1 → Tuần 9)' };
  }

  if (examType === 'final_hk1') {
    const matched = lessons.filter((l) => l.semester === 'hk1');
    return { matchedLessons: matched, scopeLabel: 'Cuối Học kì 1 (Tuần 1 → Tuần 18)' };
  }

  if (examType === 'midterm_hk2') {
    const matched = lessons.filter((l) => l.semester === 'hk2' && l.week <= 27);
    return { matchedLessons: matched, scopeLabel: 'Giữa Học kì 2 (Tuần 19 → Tuần 27)' };
  }

  if (examType === 'final_hk2') {
    if (options.includeFullYearForFinalHk2) {
      return { matchedLessons: lessons, scopeLabel: 'Tổng hợp Cả năm học (Tuần 1 → Tuần 35)' };
    }
    const matched = lessons.filter((l) => l.semester === 'hk2');
    return { matchedLessons: matched, scopeLabel: 'Cuối Học kì 2 (Tuần 19 → Tuần 35)' };
  }

  // custom_lessons
  const matched = lessons.filter((l) => options.selectedLessonIds.includes(l.id));
  const scopeLabel =
    matched.length > 0
      ? `Tự chọn ${matched.length} bài học (${matched
          .slice(0, 2)
          .map((l) => l.title.split('.')[0])
          .join(', ')}${matched.length > 2 ? '...' : ''})`
      : 'Chưa chọn bài học';
  return { matchedLessons: matched, scopeLabel };
}

/**
 * Build a balanced, shuffled list of questions across matched lessons.
 */
export function buildExamQuestionPool(
  matchedLessons: WeekLesson[],
  difficultyFilter: 'all' | 'basic' | 'advanced',
  desiredCount: number
): Question[] {
  const filterByDiff = (qs: Question[]) =>
    difficultyFilter === 'all' ? qs : qs.filter((q) => q.level === difficultyFilter);

  // Shuffle helper (Fisher-Yates)
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Round-robin pick from each lesson so exam covers all selected lessons evenly
  const perLessonBuckets = shuffle(
    matchedLessons
      .map((l) => shuffle(filterByDiff(l.questions)))
      .filter((bucket) => bucket.length > 0)
  );

  const picked: Question[] = [];
  const seenIds = new Set<string>();
  let round = 0;

  while (picked.length < desiredCount && perLessonBuckets.length > 0) {
    let addedInRound = false;
    for (const bucket of perLessonBuckets) {
      if (round < bucket.length && picked.length < desiredCount) {
        const q = bucket[round];
        if (!seenIds.has(q.id)) {
          seenIds.add(q.id);
          picked.push(q);
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return picked;
}

/**
 * Normalize text for fair student answer grading (ignores extra spaces, case, trailing punctuation).
 */
function normalizeAnswerText(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,;!?]+$/g, '')
    .trim();
}

export function checkContestAnswer(question: Question, studentAnswer: string): boolean {
  const cleaned = normalizeAnswerText(studentAnswer);
  if (!cleaned) return false;

  const expectedList = [question.answer, ...(question.acceptableAnswers || [])]
    .filter(Boolean)
    .map(normalizeAnswerText);

  if (expectedList.includes(cleaned)) return true;

  // For numeric math answers, ignore internal thousands spaces/dots (e.g. "100 000" == "100000")
  const compactStudent = cleaned.replace(/[\s.]/g, '');
  if (/^\d+([,/]\d+)?$/.test(compactStudent)) {
    return expectedList.some((exp) => exp.replace(/[\s.]/g, '') === compactStudent);
  }

  return false;
}

export interface StudentBadge {
  icon: string;
  label: string;
  colorClass: string;
}

export function getStudentEncouragement(stats: {
  rank?: number;
  accuracy: number;
  totalAttempts: number;
  contestsDone: number;
  stars: number;
}): { title: string; message: string; badges: StudentBadge[] } {
  const badges: StudentBadge[] = [];

  if (stats.rank === 1) {
    badges.push({
      icon: '👑',
      label: 'Quán quân thi đua',
      colorClass: 'bg-amber-100 text-amber-900 border-amber-300',
    });
  } else if (stats.rank && stats.rank <= 3) {
    badges.push({
      icon: '🏆',
      label: 'Top 3 Xuất sắc',
      colorClass: 'bg-orange-100 text-orange-900 border-orange-300',
    });
  }

  if (stats.accuracy >= 85 && stats.totalAttempts >= 3) {
    badges.push({
      icon: '🎯',
      label: 'Xạ thủ chính xác',
      colorClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    });
  }

  if (stats.totalAttempts >= 15) {
    badges.push({
      icon: '🐝',
      label: 'Ong chăm chỉ',
      colorClass: 'bg-sky-100 text-sky-900 border-sky-300',
    });
  }

  if (stats.contestsDone >= 1) {
    badges.push({
      icon: '📝',
      label: 'Chiến binh phòng thi',
      colorClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    });
  }

  if (stats.stars >= 50) {
    badges.push({
      icon: '⭐',
      label: 'Thợ săn Sao vàng',
      colorClass: 'bg-yellow-100 text-yellow-900 border-yellow-300',
    });
  }

  if (badges.length === 0) {
    badges.push({
      icon: '🌱',
      label: 'Mầm non triển vọng',
      colorClass: 'bg-teal-100 text-teal-900 border-teal-300',
    });
  }

  if (stats.rank === 1) {
    return {
      title: 'Xuất sắc dẫn đầu bảng!',
      message: 'Chúc mừng con đang giữ vị trí Số 1! Hãy giữ vững phong độ và giúp đỡ các bạn cùng tiến nhé!',
      badges,
    };
  }
  if (stats.rank && stats.rank <= 3) {
    return {
      title: 'Tuyệt vời! Con đang trong Top 3!',
      message: 'Cố thêm chút nữa là con chạm tay tới ngôi Quán quân rồi. Tự hào về sự chăm chỉ của con!',
      badges,
    };
  }
  if (stats.accuracy >= 80 && stats.totalAttempts > 0) {
    return {
      title: 'Làm bài rất chắc chắn!',
      message: 'Tỷ lệ làm đúng của con rất cao. Luyện thêm vài câu mỗi ngày để tăng hạng thật nhanh nhé!',
      badges,
    };
  }
  if (stats.totalAttempts > 0) {
    return {
      title: 'Mỗi ngày tiến bộ một chút!',
      message: 'Con đã bắt đầu rất tốt rồi! Chăm chỉ làm bài và hoàn thành kỳ thi của thầy cô để sưu tầm thêm nhiều Sao vàng nhé!',
      badges,
    };
  }
  return {
    title: 'Sẵn sàng chinh phục thử thách!',
    message: 'Hãy làm bài luyện tập hoặc vào thi kỳ thi đầu tiên để ghi tên con lên bảng vinh danh tuần này nhé!',
    badges,
  };
}
