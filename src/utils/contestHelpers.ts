import {
  ContestAnswerReviewMode,
  ContestAssignTarget,
  ContestExamType,
  ContestItem,
  ContestSubmissionRecord,
  Question,
  Subject,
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
  {
    id: 'from_file',
    label: 'Tạo đề từ File (DOCX / PDF / Ảnh)',
    shortLabel: 'Đề từ File',
    description: 'Tải lên file Word (.docx), PDF, TXT hoặc ảnh đề của cô để AI tự động tách câu hỏi & đáp án',
  },
];

export function getExamTypeShortLabel(type?: ContestExamType): string {
  const found = EXAM_TYPE_OPTIONS.find((o) => o.id === type);
  return found ? found.shortLabel : 'Kiểm tra lớp';
}

export const ANSWER_REVIEW_MODE_OPTIONS: {
  id: ContestAnswerReviewMode;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'hints_only',
    label: 'Ẩn đáp án — chỉ hiện gợi ý ở câu sai (Khuyên dùng)',
    shortLabel: 'Ẩn đáp án · Hiện gợi ý',
    description: 'Báo điểm và câu đúng/sai, chỉ đưa gợi ý tư duy ở câu sai để con tự suy nghĩ làm lại',
  },
  {
    id: 'score_only',
    label: 'Chỉ báo điểm & số câu đúng/sai (Bảo mật đề)',
    shortLabel: 'Chỉ báo điểm · Giữ kín đề',
    description: 'Giữ kín hoàn toàn đáp án và lời giải để chống lộ đề giữa các bạn trong lớp',
  },
  {
    id: 'full_after_submit',
    label: 'Hiện đầy đủ đáp án & lời giải ngay sau khi nộp',
    shortLabel: 'Hiện đáp án ngay',
    description: 'Phù hợp cho bài ôn luyện tự do khi muốn con xem lời giải chi tiết ngay lập tức',
  },
];

export function getAnswerReviewModeShortLabel(mode?: ContestAnswerReviewMode): string {
  const resolved = mode || 'hints_only';
  const found = ANSWER_REVIEW_MODE_OPTIONS.find((o) => o.id === resolved);
  return found ? found.shortLabel : 'Ẩn đáp án · Hiện gợi ý';
}

export function getSubjectDisplayName(subject?: Subject): string {
  if (subject === 'vietnamese') return 'Tiếng Việt 4';
  if (subject === 'english') return 'Tiếng Anh 4';
  return 'Toán 4';
}

export function isContestDeadlinePassed(endDate?: string): boolean {
  if (!endDate) return false;
  const todayStr = new Date().toISOString().slice(0, 10);
  return endDate < todayStr;
}

export function getDeadlineBadgeInfo(endDate?: string): {
  label: string;
  urgent: boolean;
  expired: boolean;
} {
  if (!endDate) return { label: 'Đang mở', urgent: false, expired: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(due.getTime())) return { label: endDate, urgent: false, expired: false };

  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return { label: 'Đã quá hạn', urgent: false, expired: true };
  if (diffDays === 0) return { label: 'Hết hạn hôm nay', urgent: true, expired: false };
  if (diffDays === 1) return { label: 'Còn 1 ngày', urgent: true, expired: false };
  if (diffDays <= 2) return { label: `Còn ${diffDays} ngày`, urgent: true, expired: false };
  return { label: `Còn ${diffDays} ngày`, urgent: false, expired: false };
}

/**
 * Returns a privacy-safe target label for unauthenticated login boards (never leaks individual student names).
 */
export function buildPublicTargetLabel(contest: Pick<ContestItem, 'assignTargetType' | 'classId' | 'className'>): string {
  if (contest.assignTargetType === 'individual') return 'Bài giao riêng (Đăng nhập để xem)';
  if (contest.assignTargetType === 'student_group') return 'Nhóm học sinh được chọn';
  if (contest.assignTargetType === 'class' || (contest.classId && contest.classId !== 'all')) {
    return contest.className || 'Theo lớp';
  }
  return 'Toàn trường';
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
    const raw = (contest.className || '').trim();
    if (!raw) return 'Theo lớp';
    return /^lớp\b/i.test(raw) ? raw : `Lớp ${raw}`;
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
  if (contest.isTemplate) return false;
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

  if (examType === 'from_file') {
    return {
      matchedLessons: [],
      scopeLabel: 'Tạo đề trực tiếp từ file tài liệu của cô (DOCX / PDF / Ảnh)',
    };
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

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Returns a fresh copy of contest questions with optional shuffling of question order
 * and MCQ option order (A/B/C/D). Question IDs and answers remain unchanged so grading stays exact.
 */
export function prepareShuffledContestQuestions(
  questions: Question[],
  shuffleQuestions = true,
  shuffleOptions = true
): Question[] {
  const cloned = questions.map((q) => {
    if (shuffleOptions && q.type === 'mcq' && Array.isArray(q.options) && q.options.length > 1) {
      return {
        ...q,
        options: fisherYatesShuffle(q.options),
      };
    }
    return { ...q };
  });
  return shuffleQuestions && cloned.length > 1 ? fisherYatesShuffle(cloned) : cloned;
}

export interface StudentContestSummary {
  userId: string;
  studentName: string;
  className: string;
  attemptCount: number;
  firstSubmission: ContestSubmissionRecord;
  bestSubmission: ContestSubmissionRecord;
  latestSubmission: ContestSubmissionRecord;
  allAttempts: ContestSubmissionRecord[];
}

/**
 * Groups contest submissions by student, computing total attempts, first-attempt score,
 * best score, and full chronological attempt list for teacher review & export.
 */
export function summarizeStudentContestSubmissions(
  submissions: ContestSubmissionRecord[],
  contestId: string
): StudentContestSummary[] {
  const filtered = submissions.filter((s) => s.contestId === contestId);
  const byUser = new Map<string, ContestSubmissionRecord[]>();

  for (const sub of filtered) {
    const key = sub.userId || sub.studentName;
    const list = byUser.get(key) || [];
    list.push(sub);
    byUser.set(key, list);
  }

  const summaries: StudentContestSummary[] = [];
  byUser.forEach((list, userId) => {
    const chronological = [...list].sort((a, b) =>
      (a.submittedAt || '').localeCompare(b.submittedAt || '')
    );
    const firstSubmission = chronological[0];
    const latestSubmission = chronological[chronological.length - 1];
    const bestSubmission = chronological.reduce((best, curr) => {
      const bestRatio = best.score / Math.max(1, best.total);
      const currRatio = curr.score / Math.max(1, curr.total);
      if (currRatio > bestRatio) return curr;
      if (currRatio === bestRatio && (curr.timeSpentSeconds || 0) < (best.timeSpentSeconds || 0)) {
        return curr;
      }
      return best;
    }, chronological[0]);

    summaries.push({
      userId,
      studentName: latestSubmission.studentName || firstSubmission.studentName,
      className: latestSubmission.className || firstSubmission.className || '',
      attemptCount: chronological.length,
      firstSubmission,
      bestSubmission,
      latestSubmission,
      allAttempts: chronological,
    });
  });

  summaries.sort((a, b) => {
    const ratioB = b.bestSubmission.score / Math.max(1, b.bestSubmission.total);
    const ratioA = a.bestSubmission.score / Math.max(1, a.bestSubmission.total);
    if (ratioB !== ratioA) return ratioB - ratioA;
    return (a.bestSubmission.timeSpentSeconds || 0) - (b.bestSubmission.timeSpentSeconds || 0);
  });

  return summaries;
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
