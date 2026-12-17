import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Flame,
  GitCompareArrows,
  RefreshCw,
  School,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import {
  AttemptRecord,
  Classroom,
  ContestItem,
  ContestSubmissionRecord,
  LessonProgressRecord,
  Subject,
  UserAccount,
} from '../types';
import { ALL_ENGLISH_LESSONS, ALL_MATH_LESSONS, ALL_VIETNAMESE_LESSONS } from '../data/curriculum';
import { getStudentEncouragement } from '../utils/contestHelpers';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: UserAccount | null;
  /** Render inline inside Teacher / Admin workspace without modal overlay */
  embedded?: boolean;
  defaultView?: 'students' | 'classes' | 'compare';
}

type TimeRangeKey = 'week' | 'month' | 'semester' | 'year';

interface RankedStudent {
  userId: string;
  name: string;
  school: string;
  classId: string;
  className: string;
  scoreSum: number;
  stars: number;
  attemptsCount: number;
  correctCount: number;
  accuracy: number;
  contestsCount: number;
  avgContestPct: number | null;
}

interface ClassRankingRow {
  classId: string;
  className: string;
  teacherName: string;
  studentCount: number;
  activeStudents: number;
  totalPoints: number;
  avgPointsPerStudent: number;
  totalStars: number;
  totalContestsDone: number;
}

interface LessonComparisonRow {
  userId: string;
  studentName: string;
  classId: string;
  className: string;
  uniqueCorrectCount: number;
  totalQuestions: number;
  attemptCount: number;
  correctAttempts: number;
  accuracy: number;
  pointsEarned: number;
  starsEarned: number;
  updatedAt: string;
}

function getRangeCutoff(range: TimeRangeKey): number {
  const now = new Date();
  if (range === 'week') {
    const day = now.getDay();
    const diffToMon = day === 0 ? 6 : day - 1;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
    return monday.getTime();
  }
  if (range === 'month') {
    return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  }
  if (range === 'semester') {
    const d = new Date(now);
    d.setMonth(d.getMonth() - 5);
    return d.getTime();
  }
  return new Date(now.getFullYear(), 0, 1).getTime();
}

function parseTimestampMs(raw?: string): number | null {
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : ms;
}

function formatTimeVN(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}p ${String(s).padStart(2, '0')}s`;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  currentUser = null,
  embedded = false,
  defaultView = 'students',
}) => {
  const [boardView, setBoardView] = useState<'students' | 'classes' | 'compare'>(defaultView);
  useEffect(() => {
    setBoardView(defaultView);
  }, [defaultView]);
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('week');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');

  // Comparison tab state
  const [compareMode, setCompareMode] = useState<'lesson' | 'contest'>('lesson');
  const [compareSubject, setCompareSubject] = useState<Subject>('math');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(ALL_MATH_LESSONS[0]?.id || '');
  const [selectedContestId, setSelectedContestId] = useState<string>('');

  const [students, setStudents] = useState<UserAccount[]>([]);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [contests, setContests] = useState<ContestItem[]>([]);
  const [attempts, setAttempts] = useState<(AttemptRecord & { createdAt?: string })[]>([]);
  const [submissions, setSubmissions] = useState<ContestSubmissionRecord[]>([]);
  const [lessonProgressList, setLessonProgressList] = useState<LessonProgressRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const visible = embedded || isOpen;

  useEffect(() => {
    if (!visible) return;
    if (currentUser?.role === 'student' && currentUser.classId) {
      setSelectedClassFilter(currentUser.classId);
    } else {
      setSelectedClassFilter('all');
    }
    fetchData();
  }, [visible]);

  const subjectLessons = useMemo(() => {
    if (compareSubject === 'math') return ALL_MATH_LESSONS;
    if (compareSubject === 'vietnamese') return ALL_VIETNAMESE_LESSONS;
    return ALL_ENGLISH_LESSONS;
  }, [compareSubject]);

  useEffect(() => {
    if (subjectLessons.length > 0 && !subjectLessons.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(subjectLessons[0].id);
    }
  }, [subjectLessons, selectedLessonId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersSnap, classSnap, attemptsSnap, subsSnap, contestsSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'classes')),
        getDocs(collection(db, 'attempts')),
        getDocs(collection(db, 'contest_submissions')),
        getDocs(collection(db, 'contests')),
      ]);

      const stList: UserAccount[] = [];
      usersSnap.forEach((docSnap) => {
        const u = { ...(docSnap.data() as UserAccount), uid: docSnap.id };
        if (u.role === 'student' && !u.disabled) {
          stList.push(u);
        }
      });
      setStudents(stList);

      const clList: Classroom[] = [];
      classSnap.forEach((docSnap) => {
        clList.push({ id: docSnap.id, ...(docSnap.data() as Omit<Classroom, 'id'>) });
      });
      setClasses(clList);

      const attList: (AttemptRecord & { createdAt?: string })[] = [];
      attemptsSnap.forEach((docSnap) => {
        attList.push({
          ...(docSnap.data() as AttemptRecord & { createdAt?: string }),
          id: docSnap.id,
        });
      });
      setAttempts(attList);

      const subList: ContestSubmissionRecord[] = [];
      subsSnap.forEach((docSnap) => {
        subList.push({ id: docSnap.id, ...(docSnap.data() as Omit<ContestSubmissionRecord, 'id'>) });
      });
      setSubmissions(subList);

      const contestList: ContestItem[] = [];
      contestsSnap.forEach((docSnap) => {
        const item = { id: docSnap.id, ...(docSnap.data() as Omit<ContestItem, 'id'>) };
        if (!item.isTemplate) contestList.push(item);
      });
      contestList.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setContests(contestList);
      if (contestList.length > 0 && !selectedContestId) {
        setSelectedContestId(contestList[0].id);
      }

      // Optional lesson_progress collection (graceful fallback if personal Firebase rules don't enable it yet)
      try {
        const lpSnap = await getDocs(collection(db, 'lesson_progress'));
        const lpList: LessonProgressRecord[] = [];
        lpSnap.forEach((docSnap) => {
          lpList.push({ id: docSnap.id, ...(docSnap.data() as Omit<LessonProgressRecord, 'id'>) });
        });
        setLessonProgressList(lpList);
      } catch {
        setLessonProgressList([]);
      }
    } catch {
      // Keep clean empty state on failure
    } finally {
      setLoading(false);
    }
  };

  // For teachers, allow quick visibility of their own classes first
  const visibleClasses = useMemo(() => {
    if (currentUser?.role === 'teacher') {
      const own = classes.filter((c) => c.teacherId === currentUser.uid);
      return own.length > 0 ? own : classes;
    }
    return classes;
  }, [classes, currentUser]);

  // Compute time-filtered student rankings across attempts + contest_submissions + persisted competitionPoints
  const allRankedStudents = useMemo<RankedStudent[]>(() => {
    const cutoff = getRangeCutoff(timeRange);

    const statsMap = new Map<
      string,
      {
        points: number;
        attemptsCount: number;
        correctCount: number;
        contestsCount: number;
        contestPctSum: number;
        periodStars: number;
      }
    >();

    const ensure = (uid: string) => {
      let cur = statsMap.get(uid);
      if (!cur) {
        cur = {
          points: 0,
          attemptsCount: 0,
          correctCount: 0,
          contestsCount: 0,
          contestPctSum: 0,
          periodStars: 0,
        };
        statsMap.set(uid, cur);
      }
      return cur;
    };

    attempts.forEach((att) => {
      const uid = att.userId;
      if (!uid) return;
      const ts = parseTimestampMs(att.timestamp || att.createdAt);
      if (ts !== null && ts < cutoff) return;

      const cur = ensure(uid);
      cur.attemptsCount += 1;
      if (att.isCorrect) {
        cur.correctCount += 1;
      }
      if (typeof att.pointsEarned === 'number' && att.pointsEarned > 0) {
        cur.points += att.pointsEarned;
      } else {
        cur.points += (att.isCorrect ? 10 : 2) + (att.starsEarned || 0) * 2;
      }
      cur.periodStars += att.starsEarned || 0;
    });

    submissions.forEach((sub) => {
      const uid = sub.userId;
      if (!uid) return;
      const ts = parseTimestampMs(sub.submittedAt);
      if (ts !== null && ts < cutoff) return;

      const cur = ensure(uid);
      cur.contestsCount += 1;
      const total = Math.max(1, sub.total || 1);
      const pct = Math.round(((sub.score || 0) / total) * 100);
      cur.contestPctSum += pct;
      cur.points += Math.round((sub.score || 0) * 12) + 15 + (sub.starsEarned || 0) * 2;
      cur.periodStars += sub.starsEarned || 0;
    });

    const list: RankedStudent[] = students.map((st) => {
      const s = statsMap.get(st.uid) || {
        points: 0,
        attemptsCount: 0,
        correctCount: 0,
        contestsCount: 0,
        contestPctSum: 0,
        periodStars: 0,
      };
      const accuracy =
        s.attemptsCount > 0 ? Math.round((s.correctCount / s.attemptsCount) * 100) : 0;
      const avgContestPct =
        s.contestsCount > 0 ? Math.round(s.contestPctSum / s.contestsCount) : null;

      // In year/semester view, ensure persisted competitionPoints on users/{uid} is respected as floor
      const persistedPoints = st.competitionPoints || 0;
      const totalScore =
        timeRange === 'week' || timeRange === 'month'
          ? s.points
          : Math.max(s.points, persistedPoints + (st.stars || 0) * 2);

      return {
        userId: st.uid,
        name: st.name || 'Học sinh',
        school: st.schoolName || 'Trường Tiểu học',
        classId: st.classId || '',
        className: st.className || 'Chưa xếp lớp',
        scoreSum: totalScore,
        stars:
          timeRange === 'week' || timeRange === 'month'
            ? s.periodStars
            : Math.max(s.periodStars, st.stars || 0),
        attemptsCount: s.attemptsCount,
        correctCount: s.correctCount,
        accuracy,
        contestsCount: s.contestsCount,
        avgContestPct,
      };
    });

    list.sort((a, b) => {
      if (b.scoreSum !== a.scoreSum) return b.scoreSum - a.scoreSum;
      if (b.stars !== a.stars) return b.stars - a.stars;
      return a.name.localeCompare(b.name, 'vi');
    });

    return list;
  }, [students, attempts, submissions, timeRange]);

  const scopedRankings = useMemo(() => {
    if (selectedClassFilter === 'all') return allRankedStudents;
    return allRankedStudents.filter((st) => st.classId === selectedClassFilter);
  }, [allRankedStudents, selectedClassFilter]);

  const classRankings = useMemo<ClassRankingRow[]>(() => {
    const rows: ClassRankingRow[] = classes.map((cl) => {
      const members = allRankedStudents.filter((st) => st.classId === cl.id);
      const totalPoints = members.reduce((acc, m) => acc + m.scoreSum, 0);
      const totalStars = members.reduce((acc, m) => acc + m.stars, 0);
      const totalContestsDone = members.reduce((acc, m) => acc + m.contestsCount, 0);
      const activeStudents = members.filter(
        (m) => m.attemptsCount > 0 || m.contestsCount > 0 || m.scoreSum > 0
      ).length;
      const avgPointsPerStudent =
        members.length > 0 ? Math.round(totalPoints / members.length) : 0;

      return {
        classId: cl.id,
        className: cl.name,
        teacherName: cl.teacherName,
        studentCount: members.length,
        activeStudents,
        totalPoints,
        avgPointsPerStudent,
        totalStars,
        totalContestsDone,
      };
    });

    rows.sort((a, b) => {
      if (b.avgPointsPerStudent !== a.avgPointsPerStudent) {
        return b.avgPointsPerStudent - a.avgPointsPerStudent;
      }
      return b.totalPoints - a.totalPoints;
    });
    return rows;
  }, [classes, allRankedStudents]);

  // Same-lesson comparison across all students (merges `lesson_progress` and `attempts`)
  const lessonComparison = useMemo<{
    lessonTitle: string;
    totalQuestions: number;
    rows: LessonComparisonRow[];
  }>(() => {
    const lesson = subjectLessons.find((l) => l.id === selectedLessonId);
    if (!lesson) return { lessonTitle: '', totalQuestions: 0, rows: [] };

    const lessonQuestionIds = new Set(lesson.questions.map((q) => q.id));
    const studentMap = new Map<string, UserAccount>();
    students.forEach((st) => studentMap.set(st.uid, st));

    const agg = new Map<
      string,
      {
        uniqueCorrect: Set<string>;
        attemptCount: number;
        correctAttempts: number;
        pointsEarned: number;
        starsEarned: number;
        updatedAt: string;
      }
    >();

    const ensure = (uid: string) => {
      let cur = agg.get(uid);
      if (!cur) {
        cur = {
          uniqueCorrect: new Set<string>(),
          attemptCount: 0,
          correctAttempts: 0,
          pointsEarned: 0,
          starsEarned: 0,
          updatedAt: '',
        };
        agg.set(uid, cur);
      }
      return cur;
    };

    // Merge from attempts matching lessonId OR questionId belonging to this lesson
    attempts.forEach((att) => {
      if (!att.userId || !studentMap.has(att.userId)) return;
      if (att.source && att.source !== 'practice') return;
      const matchesLesson =
        att.lessonId === lesson.id ||
        lessonQuestionIds.has(att.questionId) ||
        (att.subject === lesson.subject && att.lessonTitle === lesson.title);
      if (!matchesLesson) return;

      const cur = ensure(att.userId);
      cur.attemptCount += 1;
      if (att.isCorrect) {
        cur.correctAttempts += 1;
        cur.uniqueCorrect.add(att.questionId);
      }
      cur.pointsEarned +=
        typeof att.pointsEarned === 'number'
          ? att.pointsEarned
          : (att.isCorrect ? 10 : 2) + (att.starsEarned || 0) * 2;
      cur.starsEarned += att.starsEarned || 0;
      const ts = att.timestamp || att.createdAt || '';
      if (ts > cur.updatedAt) cur.updatedAt = ts;
    });

    // Also merge from lesson_progress docs if present
    lessonProgressList.forEach((lp) => {
      if (lp.lessonId !== lesson.id || !studentMap.has(lp.userId)) return;
      const cur = ensure(lp.userId);
      (lp.completedQuestionIds || []).forEach((qid) => cur.uniqueCorrect.add(qid));
      if (lp.attemptCount > cur.attemptCount) cur.attemptCount = lp.attemptCount;
      if (lp.correctCount > cur.correctAttempts) cur.correctAttempts = lp.correctCount;
      if (lp.pointsEarned > cur.pointsEarned) cur.pointsEarned = lp.pointsEarned;
      if (lp.starsEarned > cur.starsEarned) cur.starsEarned = lp.starsEarned;
      if ((lp.updatedAt || '') > cur.updatedAt) cur.updatedAt = lp.updatedAt;
    });

    const totalQuestions = Math.max(lesson.questions.length, 1);
    const rows: LessonComparisonRow[] = [];

    agg.forEach((val, uid) => {
      const st = studentMap.get(uid);
      if (!st) return;
      if (selectedClassFilter !== 'all' && st.classId !== selectedClassFilter) return;
      const accuracy =
        val.attemptCount > 0 ? Math.round((val.correctAttempts / val.attemptCount) * 100) : 0;
      rows.push({
        userId: uid,
        studentName: st.name,
        classId: st.classId || '',
        className: st.className || 'Chưa xếp lớp',
        uniqueCorrectCount: val.uniqueCorrect.size,
        totalQuestions: Math.max(totalQuestions, val.uniqueCorrect.size),
        attemptCount: val.attemptCount,
        correctAttempts: val.correctAttempts,
        accuracy,
        pointsEarned: val.pointsEarned,
        starsEarned: val.starsEarned,
        updatedAt: val.updatedAt,
      });
    });

    rows.sort((a, b) => {
      if (b.uniqueCorrectCount !== a.uniqueCorrectCount) {
        return b.uniqueCorrectCount - a.uniqueCorrectCount;
      }
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return b.pointsEarned - a.pointsEarned;
    });

    return { lessonTitle: lesson.title, totalQuestions, rows };
  }, [subjectLessons, selectedLessonId, students, attempts, lessonProgressList, selectedClassFilter]);

  // Lessons that have at least 1 student attempt in Firestore (quick badges for teachers!)
  const activeLessonIdsMap = useMemo(() => {
    const counts = new Map<string, Set<string>>();
    const allLessons = [...ALL_MATH_LESSONS, ...ALL_VIETNAMESE_LESSONS, ...ALL_ENGLISH_LESSONS];
    const qToLesson = new Map<string, string>();
    allLessons.forEach((l) => l.questions.forEach((q) => qToLesson.set(q.id, l.id)));

    attempts.forEach((att) => {
      if (!att.userId || (att.source && att.source !== 'practice')) return;
      const lid = att.lessonId || qToLesson.get(att.questionId);
      if (!lid) return;
      if (!counts.has(lid)) counts.set(lid, new Set());
      counts.get(lid)!.add(att.userId);
    });
    lessonProgressList.forEach((lp) => {
      if (!counts.has(lp.lessonId)) counts.set(lp.lessonId, new Set());
      counts.get(lp.lessonId)!.add(lp.userId);
    });
    return counts;
  }, [attempts, lessonProgressList]);

  // Same-contest comparison across students
  const contestComparison = useMemo(() => {
    const contest = contests.find((c) => c.id === selectedContestId);
    if (!contest) return { contest: null, rows: [] as ContestSubmissionRecord[] };
    const filtered = submissions
      .filter((s) => s.contestId === contest.id)
      .filter((s) => selectedClassFilter === 'all' || s.classId === selectedClassFilter)
      .sort((a, b) => {
        const pctA = a.score / Math.max(1, a.total);
        const pctB = b.score / Math.max(1, b.total);
        if (pctB !== pctA) return pctB - pctA;
        return (a.timeSpentSeconds || 9999) - (b.timeSpentSeconds || 9999);
      });
    return { contest, rows: filtered };
  }, [contests, selectedContestId, submissions, selectedClassFilter]);

  const overviewStats = useMemo(() => {
    const totalAttempts = scopedRankings.reduce((acc, s) => acc + s.attemptsCount, 0);
    const totalCorrect = scopedRankings.reduce((acc, s) => acc + s.correctCount, 0);
    const totalContests = scopedRankings.reduce((acc, s) => acc + s.contestsCount, 0);
    const avgAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    return {
      studentCount: scopedRankings.length,
      totalAttempts,
      totalContests,
      avgAccuracy,
    };
  }, [scopedRankings]);

  const myRankingInfo = useMemo(() => {
    if (!currentUser || currentUser.role !== 'student') return null;
    const idx = scopedRankings.findIndex((st) => st.userId === currentUser.uid);
    if (idx === -1) return null;
    const me = scopedRankings[idx];
    const rank = idx + 1;
    const encouragement = getStudentEncouragement({
      rank,
      accuracy: me.accuracy,
      totalAttempts: me.attemptsCount,
      contestsDone: me.contestsCount,
      stars: me.stars,
    });
    return { me, rank, encouragement };
  }, [currentUser, scopedRankings]);

  const timeRangeLabel =
    timeRange === 'week'
      ? 'Tuần này'
      : timeRange === 'month'
        ? 'Tháng này'
        : timeRange === 'semester'
          ? 'Học kỳ'
          : 'Cả năm học';

  if (!visible) return null;

  const content = (
    <div
      className={
        embedded
          ? 'bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col'
          : 'bg-white border border-slate-200 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl'
      }
    >
      {/* Header */}
      <div
        className={
          embedded
            ? 'px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white'
            : 'bg-linear-to-r from-amber-500 via-orange-500 to-rose-600 px-6 py-5 text-white flex items-center justify-between gap-3'
        }
      >
        <div className="flex items-center gap-3">
          <div
            className={
              embedded
                ? 'w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0'
                : 'w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0'
            }
          >
            <Trophy
              className={
                embedded
                  ? 'w-5 h-5 text-amber-600'
                  : 'w-6 h-6 text-amber-200 fill-amber-300'
              }
            />
          </div>
          <div>
            <h2
              className={
                embedded ? 'text-lg font-bold text-slate-900' : 'text-lg font-bold text-white'
              }
            >
              Bảng Thi Đua, Xếp Hạng &amp; So Sánh Bài Làm
            </h2>
            <p className={embedded ? 'text-xs text-slate-500' : 'text-xs text-amber-100'}>
              Dữ liệu đồng bộ trực tiếp từ Firestore · Theo dõi điểm thi đua và đối chiếu học sinh cùng làm 1 bài tập
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className={
              embedded
                ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50'
                : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-white/20 hover:bg-white/30 rounded-xl cursor-pointer disabled:opacity-50'
            }
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          {!embedded && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Filters & View Switch Bar */}
      <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-slate-200/70 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setBoardView('students')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              boardView === 'students'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Xếp hạng Học sinh</span>
          </button>
          <button
            type="button"
            onClick={() => setBoardView('classes')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              boardView === 'classes'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <School className="w-3.5 h-3.5" />
            <span>Thi đua các Lớp ({classes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setBoardView('compare')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              boardView === 'compare'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            <span>So sánh cùng làm bài tập</span>
          </button>
        </div>

        {/* Class & Time Range Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {boardView !== 'classes' && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedClassFilter}
                onChange={(e) => setSelectedClassFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
              >
                <option value="all">Toàn trường (Mọi lớp)</option>
                {visibleClasses.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name} ({cl.classCode})
                  </option>
                ))}
              </select>
            </div>
          )}

          {boardView !== 'compare' && (
            <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl">
              <Calendar className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5 hidden sm:block" />
              {(
                [
                  { id: 'week', label: 'Tuần này' },
                  { id: 'month', label: 'Tháng này' },
                  { id: 'semester', label: 'Cả kỳ' },
                  { id: 'year', label: 'Cả năm' },
                ] as { id: TimeRangeKey; label: string }[]
              ).map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTimeRange(tr.id)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    timeRange === tr.id
                      ? 'bg-white text-amber-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tr.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className={embedded ? 'p-6 space-y-5' : 'flex-1 overflow-y-auto p-6 space-y-5'}>
        {loading ? (
          <div className="text-center py-12 text-sm text-slate-500">
            Đang tổng hợp dữ liệu thi đua từ cơ sở dữ liệu Firestore...
          </div>
        ) : boardView === 'compare' ? (
          /* TAB 3: SIDE-BY-SIDE COMPARISON FOR SAME LESSON OR CONTEST */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompareMode('lesson')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl border cursor-pointer transition-colors ${
                    compareMode === 'lesson'
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  So sánh theo Bài học SGK
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode('contest')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl border cursor-pointer transition-colors ${
                    compareMode === 'contest'
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  So sánh theo Kỳ thi lớp ({contests.length})
                </button>
              </div>

              {compareMode === 'lesson' ? (
                <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
                  <select
                    value={compareSubject}
                    onChange={(e) => setCompareSubject(e.target.value as Subject)}
                    className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                  >
                    <option value="math">Toán lớp 4</option>
                    <option value="vietnamese">Tiếng Việt 4</option>
                    <option value="english">Tiếng Anh 4</option>
                  </select>
                  <select
                    value={selectedLessonId}
                    onChange={(e) => setSelectedLessonId(e.target.value)}
                    className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none max-w-md w-full sm:w-auto"
                  >
                    {subjectLessons.map((l) => {
                      const cnt = activeLessonIdsMap.get(l.id)?.size || 0;
                      return (
                        <option key={l.id} value={l.id}>
                          Tuần {l.weekEnd ? `${l.week}–${l.weekEnd}` : l.week} · {l.title}
                          {cnt > 0 ? ` (${cnt} HS đã làm)` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              ) : (
                <div className="flex-1 flex justify-end">
                  <select
                    value={selectedContestId}
                    onChange={(e) => setSelectedContestId(e.target.value)}
                    className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none max-w-md w-full sm:w-auto"
                  >
                    {contests.length === 0 ? (
                      <option value="">Chưa có kỳ thi nào</option>
                    ) : (
                      contests.map((c) => {
                        const subCnt = submissions.filter((s) => s.contestId === c.id).length;
                        return (
                          <option key={c.id} value={c.id}>
                            {c.title} ({subCnt} lượt nộp)
                          </option>
                        );
                      })
                    )}
                  </select>
                </div>
              )}
            </div>

            {compareMode === 'lesson' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-sky-600" />
                      <span>Đối chiếu kết quả: {lessonComparison.lessonTitle}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Xếp hạng các học sinh cùng làm bài học này theo số câu hoàn thành đúng, độ chính xác và điểm thi đua đã lưu.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {lessonComparison.rows.length} học sinh đã làm bài này
                  </span>
                </div>

                {lessonComparison.rows.length === 0 ? (
                  <div className="text-center py-10 px-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                    <p className="text-sm font-semibold text-slate-700">
                      Chưa có học sinh nào nộp câu trả lời cho bài học này trong phạm vi lọc.
                    </p>
                    <p className="text-xs text-slate-500">
                      Khi các học sinh làm bài tập ở bài học này, kết quả sẽ tự động lưu vào Firestore và hiển thị so sánh trực tiếp tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                          <th className="py-3 px-4">Hạng</th>
                          <th className="py-3 px-4">Học sinh</th>
                          <th className="py-3 px-4">Lớp</th>
                          <th className="py-3 px-4 text-right">Câu hoàn thành</th>
                          <th className="py-3 px-4 text-right">Độ chính xác</th>
                          <th className="py-3 px-4 text-right">Điểm thi đua</th>
                          <th className="py-3 px-4 text-right">Sao vàng</th>
                          <th className="py-3 px-4 text-right">Cập nhật</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {lessonComparison.rows.map((row, idx) => {
                          const isMe = currentUser?.uid === row.userId;
                          return (
                            <tr
                              key={row.userId}
                              className={isMe ? 'bg-sky-50/70 font-semibold' : 'hover:bg-slate-50'}
                            >
                              <td className="py-3 px-4 font-bold tabular-nums text-slate-700">
                                {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                              </td>
                              <td className="py-3 px-4 font-bold text-slate-900">
                                {row.studentName}
                                {isMe && <span className="ml-1.5 text-sky-700">(Bạn)</span>}
                              </td>
                              <td className="py-3 px-4 text-slate-600">{row.className}</td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-sky-800 font-bold">
                                {row.uniqueCorrectCount}/{row.totalQuestions}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums">
                                <span
                                  className={
                                    row.accuracy >= 80
                                      ? 'text-emerald-700 font-bold'
                                      : row.accuracy >= 50
                                        ? 'text-amber-700 font-bold'
                                        : 'text-rose-700 font-bold'
                                  }
                                >
                                  {row.accuracy}%
                                </span>{' '}
                                <span className="text-slate-400">
                                  ({row.correctAttempts}/{row.attemptCount})
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                                {row.pointsEarned} đ
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-amber-700">
                                {row.starsEarned} ⭐
                              </td>
                              <td className="py-3 px-4 text-right text-slate-500 tabular-nums">
                                {formatTimeVN(row.updatedAt)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* Contest comparison table */
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Bảng đối chiếu kết quả kỳ thi: {contestComparison.contest?.title || 'Chưa chọn kỳ thi'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      So sánh điểm số, tỷ lệ đúng và thời gian hoàn thành của tất cả học sinh cùng làm đề thi này.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {contestComparison.rows.length} bài đã nộp
                  </span>
                </div>

                {contestComparison.rows.length === 0 ? (
                  <div className="text-center py-10 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-500">
                    Chưa có học sinh nào nộp bài cho kỳ thi này.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                          <th className="py-3 px-4">Hạng</th>
                          <th className="py-3 px-4">Học sinh</th>
                          <th className="py-3 px-4">Lớp</th>
                          <th className="py-3 px-4 text-right">Điểm (/10)</th>
                          <th className="py-3 px-4 text-right">Số câu đúng</th>
                          <th className="py-3 px-4 text-right">Thời gian</th>
                          <th className="py-3 px-4 text-right">Sao thưởng</th>
                          <th className="py-3 px-4 text-right">Nộp lúc</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {contestComparison.rows.map((sub, idx) => {
                          const score10 = ((sub.score / Math.max(1, sub.total)) * 10).toFixed(1);
                          const isMe = currentUser?.uid === sub.userId;
                          return (
                            <tr
                              key={sub.id}
                              className={isMe ? 'bg-sky-50/70 font-semibold' : 'hover:bg-slate-50'}
                            >
                              <td className="py-3 px-4 font-bold tabular-nums text-slate-700">
                                {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                              </td>
                              <td className="py-3 px-4 font-bold text-slate-900">
                                {sub.studentName}
                                {isMe && <span className="ml-1.5 text-sky-700">(Bạn)</span>}
                              </td>
                              <td className="py-3 px-4 text-slate-600">{sub.className || '—'}</td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-extrabold text-sky-800">
                                {score10}/10
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                                {sub.score}/{sub.total}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                                {formatDuration(sub.timeSpentSeconds)}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-amber-700">
                                +{sub.starsEarned || 0} ⭐
                              </td>
                              <td className="py-3 px-4 text-right text-slate-500 tabular-nums">
                                {formatTimeVN(sub.submittedAt)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Personal Encouragement Banner for Students */}
            {myRankingInfo && boardView === 'students' && (
              <div className="bg-linear-to-r from-sky-600 via-indigo-600 to-violet-600 rounded-2xl p-5 text-white shadow-md space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-100">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>
                        Góc khích lệ dành riêng cho {myRankingInfo.me.name} · {timeRangeLabel}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      {myRankingInfo.encouragement.title}
                    </h3>
                    <p className="text-xs text-sky-100 leading-relaxed max-w-xl">
                      {myRankingInfo.encouragement.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="px-4 py-2 bg-white/15 rounded-xl text-center">
                      <span className="text-[11px] block text-sky-100">Thứ hạng</span>
                      <span className="text-xl font-extrabold font-mono tabular-nums">
                        #{myRankingInfo.rank}
                      </span>
                    </div>
                    <div className="px-4 py-2 bg-white/15 rounded-xl text-center">
                      <span className="text-[11px] block text-sky-100">Điểm thi đua</span>
                      <span className="text-xl font-extrabold font-mono tabular-nums">
                        {myRankingInfo.me.scoreSum}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-sky-100 pt-1">
                  {myRankingInfo.encouragement.badges.map((b, i) => (
                    <span key={i} className="inline-flex items-center gap-1 font-semibold">
                      <span>{b.icon}</span>
                      <span>{b.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Summary KPIs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-sky-600" />
                  <span>Học sinh tham gia</span>
                </div>
                <div className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                  {overviewStats.studentCount}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tỷ lệ làm đúng</span>
                </div>
                <div className="text-xl font-extrabold text-emerald-700 font-mono tabular-nums mt-1">
                  {overviewStats.avgAccuracy}%
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  <span>Lượt luyện ({timeRangeLabel})</span>
                </div>
                <div className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                  {overviewStats.totalAttempts}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Bài thi lớp đã nộp</span>
                </div>
                <div className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                  {overviewStats.totalContests}
                </div>
              </div>
            </div>

            {boardView === 'students' ? (
              scopedRankings.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                  Chưa có học sinh nào trong phạm vi lọc này. Thầy cô hãy tạo tài khoản học sinh hoặc chọn &ldquo;Toàn trường&rdquo;.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Top 3 Podium Highlight */}
                  {scopedRankings.length >= 1 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {scopedRankings.slice(0, 3).map((st, idx) => {
                        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
                        const titleLabel =
                          idx === 0 ? 'Quán quân' : idx === 1 ? 'Á quân 1' : 'Á quân 2';
                        const style =
                          idx === 0
                            ? 'bg-amber-50/70 border-amber-300'
                            : idx === 1
                              ? 'bg-slate-50 border-slate-300'
                              : 'bg-orange-50/60 border-orange-200';
                        return (
                          <div
                            key={st.userId}
                            className={`p-4 rounded-2xl border ${style} text-center space-y-1`}
                          >
                            <div className="text-2xl">{medal}</div>
                            <div className="text-xs font-semibold text-slate-500">
                              {titleLabel} · {timeRangeLabel}
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900 truncate">
                              {st.name}
                            </h4>
                            <p className="text-xs text-slate-500 truncate">
                              {st.className} · {st.school}
                            </p>
                            <div className="pt-1.5 flex items-center justify-center gap-3 text-xs font-bold font-mono tabular-nums">
                              <span className="text-sky-700">{st.scoreSum} điểm</span>
                              <span className="text-amber-700">{st.stars} ⭐</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Detailed Ranked List */}
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                          <th className="py-3 px-4">Hạng</th>
                          <th className="py-3 px-4">Học sinh</th>
                          <th className="py-3 px-4">Lớp / Trường</th>
                          <th className="py-3 px-4 text-right">Luyện tập</th>
                          <th className="py-3 px-4 text-right">Kỳ thi</th>
                          <th className="py-3 px-4 text-right">Điểm thi đua</th>
                          <th className="py-3 px-4 text-right">Sao vàng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {scopedRankings.map((st, idx) => {
                          const rank = idx + 1;
                          const isMe = currentUser?.uid === st.userId;
                          return (
                            <tr
                              key={st.userId}
                              className={isMe ? 'bg-sky-50/70' : 'hover:bg-slate-50'}
                            >
                              <td className="py-3 px-4 font-bold tabular-nums text-slate-700">
                                {rank <= 3
                                  ? rank === 1
                                    ? '🥇 #1'
                                    : rank === 2
                                      ? '🥈 #2'
                                      : '🥉 #3'
                                  : `#${rank}`}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900">
                                  {st.name}
                                  {isMe && (
                                    <span className="ml-1.5 text-sky-700 font-bold">(Bạn)</span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                <span className="font-semibold text-slate-800">{st.className}</span>
                                <span className="text-slate-400"> · {st.school}</span>
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                                {st.attemptsCount} câu ({st.accuracy}%)
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                                {st.contestsCount} kỳ
                                {st.avgContestPct !== null ? ` (${st.avgContestPct}%)` : ''}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-extrabold text-slate-900">
                                {st.scoreSum} đ
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-amber-700">
                                <span className="inline-flex items-center gap-1 justify-end">
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                  {st.stars}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            ) : (
              /* Inter-Class Competition Ranking */
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">
                    Xếp hạng thi đua giữa các Lớp ({timeRangeLabel})
                  </h4>
                  <span className="text-xs text-slate-500">
                    Xếp hạng theo Điểm thi đua trung bình / học sinh
                  </span>
                </div>

                {classRankings.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                    Chưa có lớp học nào được tạo để xếp hạng thi đua.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {classRankings.map((cl, idx) => {
                      const rank = idx + 1;
                      return (
                        <div
                          key={cl.classId}
                          className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                            rank === 1
                              ? 'bg-amber-50/70 border-amber-300'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                                rank === 1
                                  ? 'bg-amber-500 text-white'
                                  : rank === 2
                                    ? 'bg-slate-400 text-white'
                                    : rank === 3
                                      ? 'bg-orange-500 text-white'
                                      : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {rank <= 3 ? (rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉') : `#${rank}`}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h5 className="text-sm font-extrabold text-slate-900">
                                  {cl.className}
                                </h5>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedClassFilter(cl.classId);
                                    setBoardView('students');
                                  }}
                                  className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                                >
                                  Xem bảng HS lớp này →
                                </button>
                              </div>
                              <p className="text-xs text-slate-500">
                                GV: {cl.teacherName} · Sĩ số: <strong>{cl.studentCount}</strong> HS
                                (tích cực: <strong>{cl.activeStudents}</strong>) · Đã nộp{' '}
                                <strong>{cl.totalContestsDone}</strong> bài thi
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 text-right font-mono tabular-nums">
                            <div>
                              <span className="text-[11px] font-sans text-slate-400 font-medium block">
                                TB / Học sinh
                              </span>
                              <span className="text-sm font-extrabold text-sky-800">
                                {cl.avgPointsPerStudent} điểm
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] font-sans text-slate-400 font-medium block">
                                Tổng điểm lớp
                              </span>
                              <span className="text-sm font-bold text-slate-800">
                                {cl.totalPoints}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-amber-700">
                              {cl.totalStars} ⭐
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      {content}
    </div>
  );
};
