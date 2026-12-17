import { AttemptRecord, Question, Subject, UserAccount, WeekLesson } from '../types';

export interface LastLessonMemory {
  activeSubject?: Subject;
  mathLessonId?: string;
  vietnameseLessonId?: string;
  englishLessonId?: string;
  lastLessonId?: string;
  updatedAt?: string;
}

function getStorageKey(uid: string): string {
  return `hoctot4_last_lesson_${uid}`;
}

export function loadLocalLastLesson(uid: string): LastLessonMemory | null {
  if (typeof window === 'undefined' || !uid) return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid));
    if (!raw) return null;
    return JSON.parse(raw) as LastLessonMemory;
  } catch {
    return null;
  }
}

export function saveLocalLastLesson(uid: string, subject: Subject, lessonId: string): LastLessonMemory {
  const existing = loadLocalLastLesson(uid) || {};
  const next: LastLessonMemory = {
    ...existing,
    activeSubject: subject,
    lastLessonId: lessonId,
    updatedAt: new Date().toISOString(),
    ...(subject === 'math'
      ? { mathLessonId: lessonId }
      : subject === 'vietnamese'
        ? { vietnameseLessonId: lessonId }
        : { englishLessonId: lessonId }),
  };
  if (typeof window !== 'undefined' && uid) {
    try {
      window.localStorage.setItem(getStorageKey(uid), JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

function findLessonByQuestionId(lessons: WeekLesson[], questionId?: string): WeekLesson | null {
  if (!questionId) return null;
  for (const lesson of lessons) {
    if (lesson.questions.some((q) => q.id === questionId)) {
      return lesson;
    }
  }
  return null;
}

function isValidLessonId(lessons: WeekLesson[], id?: string): id is string {
  return Boolean(id && lessons.some((l) => l.id === id));
}

function inferFurthestLessonFromCompleted(
  lessons: WeekLesson[],
  completedSet: Set<string>
): WeekLesson | null {
  let furthestIdx = -1;
  for (let i = 0; i < lessons.length; i += 1) {
    if (lessons[i].questions.some((q) => completedSet.has(q.id))) {
      furthestIdx = i;
    }
  }
  if (furthestIdx === -1) return null;

  const furthest = lessons[furthestIdx];
  const allDone =
    furthest.questions.length > 0 && furthest.questions.every((q) => completedSet.has(q.id));
  // If the student finished 100% of that lesson, advance straight to the next lesson!
  if (allDone && furthestIdx + 1 < lessons.length) {
    return lessons[furthestIdx + 1];
  }
  return furthest;
}

export interface ResolvedResumeState {
  activeSubject: Subject;
  mathLessonId: string;
  vietnameseLessonId: string;
  englishLessonId: string;
  resumedLessonTitle: string | null;
  wasResumed: boolean;
}

/**
 * Resolves the exact subject and most recent lesson for a student on login,
 * combining local memory, Firestore user profile fields, practice attempt history,
 * and completed question IDs so existing students jump directly to where they left off.
 */
export function resolveStudentResumeState(params: {
  user: UserAccount;
  localMemory: LastLessonMemory | null;
  attempts: AttemptRecord[];
  completedIds: string[];
  allMath: WeekLesson[];
  allVietnamese: WeekLesson[];
  allEnglish: WeekLesson[];
}): ResolvedResumeState {
  const { user, localMemory, attempts, completedIds, allMath, allVietnamese, allEnglish } = params;
  const completedSet = new Set(completedIds);

  const lessonsBySubject: Record<Subject, WeekLesson[]> = {
    math: allMath,
    vietnamese: allVietnamese,
    english: allEnglish,
  };

  // Practice attempts sorted newest first
  const practiceAttempts = [...attempts]
    .filter((a) => !a.source || a.source === 'practice')
    .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));

  const resolveAttemptLesson = (att: AttemptRecord): { subject: Subject; lessonId: string } | null => {
    const sub: Subject =
      att.subject === 'vietnamese' || att.subject === 'english' ? att.subject : 'math';
    const list = lessonsBySubject[sub];
    if (isValidLessonId(list, att.lessonId)) {
      return { subject: sub, lessonId: att.lessonId };
    }
    const byQ = findLessonByQuestionId(list, att.questionId);
    if (byQ) {
      return { subject: sub, lessonId: byQ.id };
    }
    // Cross-check all subjects just in case subject metadata differed
    for (const s of ['math', 'vietnamese', 'english'] as Subject[]) {
      if (isValidLessonId(lessonsBySubject[s], att.lessonId)) {
        return { subject: s, lessonId: att.lessonId! };
      }
      const match = findLessonByQuestionId(lessonsBySubject[s], att.questionId);
      if (match) {
        return { subject: s, lessonId: match.id };
      }
    }
    return null;
  };

  // Find newest practice attempt per subject + overall newest attempt
  const latestAttemptBySubject: Partial<Record<Subject, { lessonId: string; timestamp: string }>> = {};
  let newestOverallAttempt: { subject: Subject; lessonId: string; timestamp: string } | null = null;

  for (const att of practiceAttempts) {
    const resolved = resolveAttemptLesson(att);
    if (!resolved) continue;
    if (!newestOverallAttempt) {
      newestOverallAttempt = {
        subject: resolved.subject,
        lessonId: resolved.lessonId,
        timestamp: att.timestamp || '',
      };
    }
    if (!latestAttemptBySubject[resolved.subject]) {
      latestAttemptBySubject[resolved.subject] = {
        lessonId: resolved.lessonId,
        timestamp: att.timestamp || '',
      };
    }
  }

  // Helper to resolve best lesson ID for a single subject
  const pickSubjectLesson = (subject: Subject): { lessonId: string; hasHistory: boolean } => {
    const list = lessonsBySubject[subject];
    const defaultId = list[0]?.id || '';

    const localId =
      subject === 'math'
        ? localMemory?.mathLessonId
        : subject === 'vietnamese'
          ? localMemory?.vietnameseLessonId
          : localMemory?.englishLessonId;
    const cloudId =
      subject === 'math'
        ? user.lastMathLessonId
        : subject === 'vietnamese'
          ? user.lastVietnameseLessonId
          : user.lastEnglishLessonId;

    const localTs = localMemory?.updatedAt || '';
    const cloudTs = user.lastLessonUpdatedAt || '';
    const attInfo = latestAttemptBySubject[subject];

    // Collect timestamped candidates and pick the newest valid one
    const candidates: { lessonId: string; ts: string }[] = [];
    if (isValidLessonId(list, localId)) candidates.push({ lessonId: localId, ts: localTs });
    if (isValidLessonId(list, cloudId)) candidates.push({ lessonId: cloudId, ts: cloudTs });
    if (attInfo && isValidLessonId(list, attInfo.lessonId)) {
      candidates.push({ lessonId: attInfo.lessonId, ts: attInfo.timestamp });
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => b.ts.localeCompare(a.ts));
      return { lessonId: candidates[0].lessonId, hasHistory: true };
    }

    // Fallback for existing students who have completedQuestionIds but no recent attempts in limit(300)
    const inferred = inferFurthestLessonFromCompleted(list, completedSet);
    if (inferred) {
      return { lessonId: inferred.id, hasHistory: true };
    }

    return { lessonId: defaultId, hasHistory: false };
  };

  const mathPicked = pickSubjectLesson('math');
  const vnPicked = pickSubjectLesson('vietnamese');
  const engPicked = pickSubjectLesson('english');

  // Decide which subject tab to open on login
  const subjectCandidates: { subject: Subject; ts: string }[] = [];
  if (localMemory?.activeSubject && localMemory.updatedAt) {
    subjectCandidates.push({ subject: localMemory.activeSubject, ts: localMemory.updatedAt });
  }
  if (user.lastActiveSubject && user.lastLessonUpdatedAt) {
    subjectCandidates.push({ subject: user.lastActiveSubject, ts: user.lastLessonUpdatedAt });
  }
  if (newestOverallAttempt) {
    subjectCandidates.push({
      subject: newestOverallAttempt.subject,
      ts: newestOverallAttempt.timestamp,
    });
  }

  let activeSubject: Subject = 'math';
  if (subjectCandidates.length > 0) {
    subjectCandidates.sort((a, b) => b.ts.localeCompare(a.ts));
    activeSubject = subjectCandidates[0].subject;
  } else if (mathPicked.hasHistory) {
    activeSubject = 'math';
  } else if (vnPicked.hasHistory) {
    activeSubject = 'vietnamese';
  } else if (engPicked.hasHistory) {
    activeSubject = 'english';
  }

  const activeLessonId =
    activeSubject === 'math'
      ? mathPicked.lessonId
      : activeSubject === 'vietnamese'
        ? vnPicked.lessonId
        : engPicked.lessonId;

  const activeList = lessonsBySubject[activeSubject];
  const activeLesson = activeList.find((l) => l.id === activeLessonId) || activeList[0] || null;
  const activeHasHistory =
    activeSubject === 'math'
      ? mathPicked.hasHistory
      : activeSubject === 'vietnamese'
        ? vnPicked.hasHistory
        : engPicked.hasHistory;

  const isFirstLesson = activeLesson && activeList[0] && activeLesson.id === activeList[0].id;

  return {
    activeSubject,
    mathLessonId: mathPicked.lessonId,
    vietnameseLessonId: vnPicked.lessonId,
    englishLessonId: engPicked.lessonId,
    resumedLessonTitle: activeLesson ? activeLesson.title : null,
    wasResumed: Boolean(activeHasHistory && !isFirstLesson),
  };
}

/**
 * Finds the index of the first unfinished question in a lesson so the student
 * resumes directly at their next question instead of Question 1.
 */
export function findFirstUncompletedQuestionIndex(
  questions: Question[],
  completedIds: string[]
): number {
  if (questions.length === 0 || completedIds.length === 0) return 0;
  const doneSet = new Set(completedIds);
  const firstUnfinished = questions.findIndex((q) => !doneSet.has(q.id));
  return firstUnfinished >= 0 ? firstUnfinished : 0;
}
