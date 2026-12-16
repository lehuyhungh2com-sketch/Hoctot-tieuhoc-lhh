// src/utils/examGenerator.ts
import { Question, Subject, WeekLesson } from '../types';
import { EXAM_MILESTONES, ExamMilestone, ExamType } from './schoolCalendar';

export interface ExamPaper {
  id: string;
  code: string;
  title: string;
  subject: Subject;
  examType: ExamType;
  milestone: ExamMilestone;
  generatedAt: string;
  durationMinutes: number; // 35 minutes standard
  questions: Question[];
}

export function generateExamPaper(
  subject: Subject,
  examType: ExamType,
  allLessons: WeekLesson[]
): ExamPaper {
  const milestone = EXAM_MILESTONES.find((m) => m.id === examType) || EXAM_MILESTONES[0];
  const targetCount = milestone.questionCount; // 12 questions

  // Filter lessons based on exam milestone scope
  let candidateLessons = allLessons.filter((l) => l.subject === subject);

  if (examType === 'mid_hk1') {
    candidateLessons = candidateLessons.filter((l) => l.semester === 'hk1' && l.week <= 9);
  } else if (examType === 'final_hk1') {
    candidateLessons = candidateLessons.filter((l) => l.semester === 'hk1');
  } else if (examType === 'mid_hk2') {
    candidateLessons = candidateLessons.filter((l) => l.semester === 'hk2' && l.week <= 26);
  } else if (examType === 'final_hk2') {
    candidateLessons = candidateLessons.filter((l) => l.semester === 'hk2');
  }

  // Gather all candidate questions from those lessons
  const pool: Question[] = [];
  for (const lesson of candidateLessons) {
    pool.push(...lesson.questions);
  }

  // Shuffle pool using Fisher-Yates
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Separate questions by TT 27 parts
  // Part I (Trắc nghiệm): mcq, true_false, matching, fill, reorder
  // Part II (Tự luận): essay_calc, essay_problem, essay_writing
  const tracNghiemPool = shuffled.filter((q) =>
    ['mcq', 'true_false', 'matching', 'fill', 'reorder'].includes(q.type) && q.part !== 'tu_luan'
  );
  const tuLuanPool = shuffled.filter((q) =>
    ['essay_calc', 'essay_problem', 'essay_writing'].includes(q.type) || q.part === 'tu_luan'
  );

  const selectedQuestions: Question[] = [];
  const targetTracNghiem = 7; // 7 questions Trắc nghiệm (~60%)
  const targetTuLuan = targetCount - targetTracNghiem; // 5 questions Tự luận (~40%)

  // Pick Trắc nghiệm questions
  for (let i = 0; i < tracNghiemPool.length && selectedQuestions.length < targetTracNghiem; i++) {
    const q = { ...tracNghiemPool[i] };
    q.part = 'trac_nghiem';
    if (!q.cognitiveLevel) {
      q.cognitiveLevel = q.level === 'basic' ? (i < 4 ? 1 : 2) : 2;
    }
    selectedQuestions.push(q);
  }

  // Pick Tự luận questions
  const pickedTuLuan: Question[] = [];
  for (let i = 0; i < tuLuanPool.length && pickedTuLuan.length < targetTuLuan; i++) {
    const q = { ...tuLuanPool[i] };
    q.part = 'tu_luan';
    if (!q.cognitiveLevel) {
      q.cognitiveLevel = q.level === 'advanced' ? 3 : 2;
    }
    pickedTuLuan.push(q);
  }

  // If candidate pool didn't have enough explicit essay questions, adapt advanced/fill/math problems to Tự luận
  if (pickedTuLuan.length < targetTuLuan) {
    const remainingPool = shuffled.filter((q) => !selectedQuestions.some((sq) => sq.id === q.id));
    for (let i = 0; i < remainingPool.length && pickedTuLuan.length < targetTuLuan; i++) {
      const q = { ...remainingPool[i] };
      q.part = 'tu_luan';
      q.cognitiveLevel = q.level === 'advanced' ? 3 : 2;
      pickedTuLuan.push(q);
    }
  }

  // Fill any remaining spots up to targetCount
  const combined = [...selectedQuestions, ...pickedTuLuan];
  if (combined.length < targetCount) {
    for (let i = 0; i < shuffled.length && combined.length < targetCount; i++) {
      if (!combined.some((q) => q.id === shuffled[i].id)) {
        const q = { ...shuffled[i] };
        q.part = combined.length < targetTracNghiem ? 'trac_nghiem' : 'tu_luan';
        q.cognitiveLevel = q.level === 'advanced' ? 3 : 1;
        combined.push(q);
      }
    }
  }

  // Sort so Phần I (Trắc nghiệm) is first, Phần II (Tự luận) is second
  const finalQuestions = combined.slice(0, targetCount).sort((a, b) => {
    if (a.part === b.part) return 0;
    return a.part === 'trac_nghiem' ? -1 : 1;
  });

  const examCode = `KT${examType.toUpperCase().replace('_', '')}-${Math.floor(100 + Math.random() * 900)}`;
  const subjectName =
    subject === 'math'
      ? 'MÔN TOÁN 4'
      : subject === 'vietnamese'
        ? 'MÔN TIẾNG VIỆT 4'
        : 'MÔN TIẾNG ANH 4';

  return {
    id: `exam-${examType}-${subject}-${Date.now()}`,
    code: examCode,
    title: `${milestone.title.toUpperCase()} - ${subjectName}`,
    subject,
    examType,
    milestone,
    generatedAt: new Date().toISOString(),
    durationMinutes: milestone.durationMinutes,
    questions: finalQuestions,
  };
}
