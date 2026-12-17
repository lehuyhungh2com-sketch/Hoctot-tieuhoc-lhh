import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDocs,
  increment,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  ActivitySource,
  AttemptRecord,
  LessonProgressRecord,
  Subject,
  UserAccount,
} from '../types';
import { getTodayIso } from './storage';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

/**
 * Computes updated consecutive active streak days based on lastActiveDate.
 */
export function computeNextStreak(
  currentStreak: number | undefined,
  lastActiveDate: string | undefined
): { streakDays: number; lastActiveDate: string } {
  const today = getTodayIso();
  const baseStreak = typeof currentStreak === 'number' && currentStreak >= 1 ? currentStreak : 1;
  if (!lastActiveDate) {
    return { streakDays: baseStreak, lastActiveDate: today };
  }
  if (lastActiveDate === today) {
    return { streakDays: baseStreak, lastActiveDate: today };
  }
  const prev = new Date(lastActiveDate);
  const curr = new Date(today);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { streakDays: baseStreak + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

/**
 * Syncs a student's single practice attempt to Firestore:
 * 1) Writes rich attempt record to `attempts` (with lessonId, lessonTitle, classId, className, pointsEarned)
 * 2) Updates `users/{uid}` competition stats (stars, competitionPoints, totalAttempts, correctAttempts, completedQuestionIds, streakDays)
 * 3) Upserts `lesson_progress/{uid}__{lessonId}` for fast side-by-side lesson comparisons
 */
export async function syncStudentPracticeAttempt(params: {
  user: UserAccount;
  record: AttemptRecord;
  lessonId?: string;
  lessonTitle?: string;
  totalQuestionsInLesson?: number;
  updatedCompletedInLesson?: string[];
}): Promise<{ ok: boolean; errorMessage?: string }> {
  const { user, record, lessonId, lessonTitle, totalQuestionsInLesson, updatedCompletedInLesson } =
    params;

  // Only persist competition stats for student accounts so teacher/admin previews stay clean
  if (user.role !== 'student' || !user.uid) {
    return { ok: true };
  }

  const pointsEarned = (record.isCorrect ? 10 : 2) + (record.starsEarned || 0) * 2;
  const { streakDays, lastActiveDate } = computeNextStreak(user.streakDays, user.lastActiveDate);

  const attemptPayload: Omit<AttemptRecord, 'id'> = {
    questionId: record.questionId,
    subject: record.subject,
    topic: record.topic,
    prompt: record.prompt.slice(0, 500),
    studentAnswer: String(record.studentAnswer || '').slice(0, 300),
    expectedAnswer: String(record.expectedAnswer || '').slice(0, 300),
    isCorrect: record.isCorrect,
    starsEarned: record.starsEarned || 0,
    pointsEarned,
    usedHint: Boolean(record.usedHint),
    timestamp: record.timestamp,
    userId: user.uid,
    studentName: user.name,
    classId: user.classId || '',
    className: user.className || '',
    schoolName: user.schoolName || '',
    lessonId: lessonId || '',
    lessonTitle: lessonTitle || record.topic || '',
    source: 'practice',
  };

  let lastError: string | undefined;

  // 1. Add attempt record
  try {
    await addDoc(collection(db, 'attempts'), attemptPayload);
  } catch (err) {
    const info = logFirestoreError(err, OperationType.CREATE, 'attempts');
    lastError = info.error;
  }

  // 2. Update persistent user competition counters
  try {
    const userUpdate: Record<string, unknown> = {
      competitionPoints: increment(pointsEarned),
      totalAttempts: increment(1),
      streakDays,
      lastActiveDate,
    };
    if (lessonId) {
      userUpdate.lastActiveSubject = record.subject;
      userUpdate.lastLessonId = lessonId;
      userUpdate.lastLessonUpdatedAt = record.timestamp || new Date().toISOString();
      if (record.subject === 'math') userUpdate.lastMathLessonId = lessonId;
      else if (record.subject === 'vietnamese') userUpdate.lastVietnameseLessonId = lessonId;
      else if (record.subject === 'english') userUpdate.lastEnglishLessonId = lessonId;
    }
    if (record.starsEarned > 0) {
      userUpdate.stars = increment(record.starsEarned);
    }
    if (record.isCorrect) {
      userUpdate.correctAttempts = increment(1);
      userUpdate.completedQuestionIds = arrayUnion(record.questionId);
    }
    await updateDoc(doc(db, 'users', user.uid), userUpdate);
  } catch (err) {
    const info = logFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    lastError = lastError || info.error;
  }

  // 3. Upsert per-lesson progress summary (best-effort if custom rules don't include lesson_progress yet)
  if (lessonId) {
    const progressDocId = `${user.uid}__${lessonId}`;
    try {
      const completedList = updatedCompletedInLesson || (record.isCorrect ? [record.questionId] : []);
      const progressPayload: Record<string, unknown> = {
        userId: user.uid,
        studentName: user.name,
        classId: user.classId || '',
        className: user.className || '',
        schoolName: user.schoolName || '',
        subject: record.subject,
        lessonId,
        lessonTitle: lessonTitle || record.topic || lessonId,
        totalQuestions: Math.max(1, totalQuestionsInLesson || completedList.length || 1),
        completedQuestionIds: record.isCorrect ? arrayUnion(record.questionId) : completedList,
        correctCount: increment(record.isCorrect ? 1 : 0),
        attemptCount: increment(1),
        starsEarned: increment(record.starsEarned || 0),
        pointsEarned: increment(pointsEarned),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'lesson_progress', progressDocId), progressPayload, { merge: true });
    } catch {
      // Silently tolerate if personal Firebase project hasn't added lesson_progress rule yet;
      // comparison view seamlessly merges `lesson_progress` with `attempts`.
    }
  }

  return lastError ? { ok: false, errorMessage: lastError } : { ok: true };
}

/**
 * Syncs student activity rewards from Mock Exam (35 min) or Quiz Arena (60s) to Firestore.
 */
export async function syncStudentActivityResult(params: {
  user: UserAccount;
  source: Exclude<ActivitySource, 'practice' | 'contest'>;
  subject: Subject;
  title: string;
  lessonId: string;
  score: number;
  total: number;
  starsEarned: number;
}): Promise<{ ok: boolean; pointsEarned: number; errorMessage?: string }> {
  const { user, source, subject, title, lessonId, score, total, starsEarned } = params;
  const safeTotal = Math.max(1, total);
  const pointsEarned =
    source === 'mock_exam'
      ? Math.round(score * 10) + starsEarned * 2 + 15
      : Math.round(score * 8) + starsEarned * 2 + 10;

  if (user.role !== 'student' || !user.uid) {
    return { ok: true, pointsEarned: 0 };
  }

  const { streakDays, lastActiveDate } = computeNextStreak(user.streakDays, user.lastActiveDate);
  let lastError: string | undefined;

  try {
    await addDoc(collection(db, 'attempts'), {
      questionId: `${source}-${lessonId}-${Date.now()}`,
      subject,
      topic: title,
      prompt: `${source === 'mock_exam' ? 'Phòng thi thử 35 phút' : 'Đấu trường 60 giây'}: ${title}`,
      studentAnswer: `${score}/${safeTotal} câu đúng`,
      expectedAnswer: `${safeTotal}/${safeTotal}`,
      isCorrect: score / safeTotal >= 0.5,
      score,
      total: safeTotal,
      starsEarned,
      pointsEarned,
      usedHint: false,
      timestamp: new Date().toISOString(),
      userId: user.uid,
      studentName: user.name,
      classId: user.classId || '',
      className: user.className || '',
      schoolName: user.schoolName || '',
      lessonId,
      lessonTitle: title,
      source,
    });
  } catch (err) {
    const info = logFirestoreError(err, OperationType.CREATE, 'attempts');
    lastError = info.error;
  }

  try {
    const userUpdate: Record<string, unknown> = {
      stars: increment(starsEarned),
      competitionPoints: increment(pointsEarned),
      streakDays,
      lastActiveDate,
    };
    if (source === 'mock_exam') {
      userUpdate.mockExamsCount = increment(1);
    } else {
      userUpdate.arenaGamesCount = increment(1);
    }
    await updateDoc(doc(db, 'users', user.uid), userUpdate);
  } catch (err) {
    const info = logFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    lastError = lastError || info.error;
  }

  return lastError ? { ok: false, pointsEarned, errorMessage: lastError } : { ok: true, pointsEarned };
}

/**
 * Loads a student's historical attempts from Firestore so progress syncs across devices.
 */
export async function fetchStudentCloudProgress(uid: string): Promise<{
  attempts: AttemptRecord[];
  completedIds: string[];
}> {
  try {
    const q = query(collection(db, 'attempts'), where('userId', '==', uid), limit(300));
    const snap = await getDocs(q);
    const list: AttemptRecord[] = [];
    const doneSet = new Set<string>();
    snap.forEach((d) => {
      const data = d.data() as AttemptRecord;
      list.push({ ...data, id: d.id });
      if (data.isCorrect && data.questionId && (!data.source || data.source === 'practice')) {
        doneSet.add(data.questionId);
      }
    });
    list.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
    return { attempts: list, completedIds: Array.from(doneSet) };
  } catch {
    return { attempts: [], completedIds: [] };
  }
}

/**
 * Lightweight background update storing the student's most recently selected lesson
 * so returning on any device opens straight to that lesson.
 */
export async function persistStudentLastLessonSelection(
  uid: string,
  subject: Subject,
  lessonId: string
): Promise<void> {
  if (!uid || !lessonId) return;
  try {
    const payload: Record<string, unknown> = {
      lastActiveSubject: subject,
      lastLessonId: lessonId,
      lastLessonUpdatedAt: new Date().toISOString(),
    };
    if (subject === 'math') payload.lastMathLessonId = lessonId;
    else if (subject === 'vietnamese') payload.lastVietnameseLessonId = lessonId;
    else if (subject === 'english') payload.lastEnglishLessonId = lessonId;
    await updateDoc(doc(db, 'users', uid), payload);
  } catch {
    // Non-blocking: localStorage still remembers the lesson immediately
  }
}
