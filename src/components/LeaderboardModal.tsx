import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  Flame,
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
import { AttemptRecord, Classroom, ContestSubmissionRecord, UserAccount } from '../types';
import { getStudentEncouragement } from '../utils/contestHelpers';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: UserAccount | null;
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

function getRangeCutoff(range: TimeRangeKey): number {
  const now = new Date();
  if (range === 'week') {
    // Start of current week (Monday 00:00) or last 7 days
    const day = now.getDay(); // 0 = Sun, 1 = Mon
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

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  currentUser = null,
}) => {
  const [boardView, setBoardView] = useState<'students' | 'classes'>('students');
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('week');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');

  const [students, setStudents] = useState<UserAccount[]>([]);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [attempts, setAttempts] = useState<(AttemptRecord & { userId?: string; createdAt?: string })[]>([]);
  const [submissions, setSubmissions] = useState<ContestSubmissionRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    // Default students to their own class if they belong to one, or 'all'
    if (currentUser?.role === 'student' && currentUser.classId) {
      setSelectedClassFilter(currentUser.classId);
    } else {
      setSelectedClassFilter('all');
    }
    fetchData();
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersSnap, classSnap, attemptsSnap, subsSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'classes')),
        getDocs(collection(db, 'attempts')),
        getDocs(collection(db, 'contest_submissions')),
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

      const attList: (AttemptRecord & { userId?: string; createdAt?: string })[] = [];
      attemptsSnap.forEach((docSnap) => {
        attList.push({
          ...(docSnap.data() as AttemptRecord & { userId?: string; createdAt?: string }),
          id: docSnap.id,
        });
      });
      setAttempts(attList);

      const subList: ContestSubmissionRecord[] = [];
      subsSnap.forEach((docSnap) => {
        subList.push({ id: docSnap.id, ...(docSnap.data() as Omit<ContestSubmissionRecord, 'id'>) });
      });
      setSubmissions(subList);
    } catch {
      // Keep clean empty state on failure
    } finally {
      setLoading(false);
    }
  };

  // Compute time-filtered student rankings across attempts + contest_submissions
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
        cur.points += 10;
      } else {
        cur.points += 2; // encouragement participation point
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
      cur.points += Math.round((sub.score || 0) * 12) + 15; // bonus for completing teacher exam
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

      // In year/semester view include accumulated stars boost; in week/month prioritize period activity
      const totalScore =
        timeRange === 'week' || timeRange === 'month'
          ? s.points + s.periodStars * 2
          : s.points + (st.stars || 0) * 3;

      return {
        userId: st.uid,
        name: st.name || 'Học sinh',
        school: st.schoolName || 'Trường Tiểu học',
        classId: st.classId || '',
        className: st.className || 'Chưa xếp lớp',
        scoreSum: totalScore,
        stars: timeRange === 'week' || timeRange === 'month' ? s.periodStars || st.stars || 0 : st.stars || 0,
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

  // Filtered by selected class
  const scopedRankings = useMemo(() => {
    if (selectedClassFilter === 'all') return allRankedStudents;
    return allRankedStudents.filter((st) => st.classId === selectedClassFilter);
  }, [allRankedStudents, selectedClassFilter]);

  // Inter-class competition rankings
  const classRankings = useMemo<ClassRankingRow[]>(() => {
    const rows: ClassRankingRow[] = classes.map((cl) => {
      const members = allRankedStudents.filter((st) => st.classId === cl.id);
      const totalPoints = members.reduce((acc, m) => acc + m.scoreSum, 0);
      const totalStars = members.reduce((acc, m) => acc + m.stars, 0);
      const totalContestsDone = members.reduce((acc, m) => acc + m.contestsCount, 0);
      const activeStudents = members.filter(
        (m) => m.attemptsCount > 0 || m.contestsCount > 0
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

  // Overview summary stats for the active scope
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

  // Personal rank & encouragement for logged-in student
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

  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-linear-to-r from-amber-500 via-orange-500 to-rose-600 px-6 py-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-amber-200 fill-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Bảng Thống Kê, Khích Lệ &amp; Xếp Hạng Thi Đua</h2>
              <p className="text-xs text-amber-100">
                Vinh danh học sinh chăm chỉ theo Tuần, Tháng, Lớp học và Toàn trường
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {/* View Toggle: Student Rankings vs Class Rankings */}
          <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setBoardView('students')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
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
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                boardView === 'classes'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <School className="w-3.5 h-3.5" />
              <span>Thi đua giữa các Lớp ({classes.length})</span>
            </button>
          </div>

          {/* Time Range & Class Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {boardView === 'students' && (
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <select
                  value={selectedClassFilter}
                  onChange={(e) => setSelectedClassFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                >
                  <option value="all">Toàn trường (Mọi lớp)</option>
                  {classes.map((cl) => (
                    <option key={cl.id} value={cl.id}>
                      {cl.name} ({cl.classCode})
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    timeRange === tr.id
                      ? 'bg-white text-amber-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tr.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="text-center py-12 text-sm text-slate-500">
              Đang tổng hợp thống kê thi đua {timeRangeLabel.toLowerCase()}...
            </div>
          ) : (
            <>
              {/* Personal Encouragement Banner for Students */}
              {myRankingInfo && boardView === 'students' && (
                <div className="bg-linear-to-r from-sky-600 via-indigo-600 to-violet-600 rounded-2xl p-5 text-white shadow-md space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/20 text-[11px] font-bold">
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
                        <span className="text-[10px] uppercase block text-sky-100">Thứ hạng</span>
                        <span className="text-xl font-extrabold font-math">
                          #{myRankingInfo.rank}
                        </span>
                      </div>
                      <div className="px-4 py-2 bg-white/15 rounded-xl text-center">
                        <span className="text-[10px] uppercase block text-sky-100">Điểm thi đua</span>
                        <span className="text-xl font-extrabold font-math">
                          {myRankingInfo.me.scoreSum}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {myRankingInfo.encouragement.badges.map((b, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-white/20 text-white border border-white/25"
                      >
                        <span>{b.icon}</span>
                        <span>{b.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary KPIs Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                  <div className="text-[11px] font-semibold text-sky-700 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>Học sinh tham gia</span>
                  </div>
                  <div className="text-xl font-extrabold text-sky-950 font-math mt-1">
                    {overviewStats.studentCount}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                    <Target className="w-3.5 h-3.5" />
                    <span>Tỷ lệ làm đúng</span>
                  </div>
                  <div className="text-xl font-extrabold text-emerald-950 font-math mt-1">
                    {overviewStats.avgAccuracy}%
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="text-[11px] font-semibold text-amber-800 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Lượt luyện tập ({timeRangeLabel})</span>
                  </div>
                  <div className="text-xl font-extrabold text-amber-950 font-math mt-1">
                    {overviewStats.totalAttempts}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
                  <div className="text-[11px] font-semibold text-indigo-700 flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Bài thi đã nộp</span>
                  </div>
                  <div className="text-xl font-extrabold text-indigo-950 font-math mt-1">
                    {overviewStats.totalContests}
                  </div>
                </div>
              </div>

              {boardView === 'students' ? (
                scopedRankings.length === 0 ? (
                  <div className="text-center py-10 text-sm text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                    Chưa có học sinh nào trong phạm vi lọc này. Thầy cô hãy tạo tài khoản học sinh hoặc chọn "Toàn trường" nhé!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Top 3 Podium Highlight */}
                    {scopedRankings.length >= 1 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {scopedRankings.slice(0, 3).map((st, idx) => {
                          const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
                          const titleLabel =
                            idx === 0
                              ? 'Quán quân'
                              : idx === 1
                                ? 'Á quân 1'
                                : 'Á quân 2';
                          const style =
                            idx === 0
                              ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-200'
                              : idx === 1
                                ? 'bg-slate-50 border-slate-300'
                                : 'bg-orange-50/70 border-orange-200';
                          return (
                            <div
                              key={st.userId}
                              className={`p-4 rounded-2xl border ${style} text-center space-y-1.5`}
                            >
                              <div className="text-2xl">{medal}</div>
                              <span className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-white/80 text-slate-700 border border-slate-200">
                                {titleLabel} · {timeRangeLabel}
                              </span>
                              <h4 className="text-sm font-extrabold text-slate-900 truncate">
                                {st.name}
                              </h4>
                              <p className="text-[11px] text-slate-500 truncate">
                                {st.className} · {st.school}
                              </p>
                              <div className="pt-1.5 flex items-center justify-center gap-3 text-xs font-bold font-math">
                                <span className="text-sky-700">{st.scoreSum} điểm</span>
                                <span className="text-amber-700">{st.stars} ⭐</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Detailed Ranked List */}
                    <div className="space-y-2.5">
                      {scopedRankings.map((st, idx) => {
                        const rank = idx + 1;
                        const isMe = currentUser?.uid === st.userId;
                        const badgeInfo = getStudentEncouragement({
                          rank,
                          accuracy: st.accuracy,
                          totalAttempts: st.attemptsCount,
                          contestsDone: st.contestsCount,
                          stars: st.stars,
                        });
                        const mainBadge = badgeInfo.badges[0];

                        return (
                          <div
                            key={st.userId}
                            className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                              isMe
                                ? 'bg-sky-50 border-sky-400 ring-1 ring-sky-200'
                                : rank === 1
                                  ? 'bg-amber-50/70 border-amber-300'
                                  : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                                  rank === 1
                                    ? 'bg-amber-500 text-white shadow-xs'
                                    : rank === 2
                                      ? 'bg-slate-400 text-white'
                                      : rank === 3
                                        ? 'bg-orange-500 text-white'
                                        : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {rank <= 3 ? (rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉') : `#${rank}`}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-sm font-bold text-slate-900 truncate">
                                    {st.name}
                                    {isMe && (
                                      <span className="ml-1 text-[11px] font-bold text-sky-700">
                                        (Bạn)
                                      </span>
                                    )}
                                  </h4>
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                                    {st.className}
                                  </span>
                                  {mainBadge && (
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${mainBadge.colorClass}`}
                                    >
                                      {mainBadge.icon} {mainBadge.label}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {st.school} · Luyện: <strong>{st.attemptsCount}</strong> câu (đúng{' '}
                                  <strong>{st.accuracy}%</strong>) · Đã thi:{' '}
                                  <strong>{st.contestsCount}</strong> kỳ
                                  {st.avgContestPct !== null ? ` (TB ${st.avgContestPct}%)` : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-right shrink-0">
                              <div>
                                <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                                  Điểm thi đua
                                </span>
                                <span className="text-sm font-extrabold text-slate-900 font-math">
                                  {st.scoreSum} điểm
                                </span>
                              </div>
                              <div className="px-2.5 py-1.5 bg-amber-100 text-amber-900 rounded-xl text-xs font-bold font-math flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                                <span>{st.stars}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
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
                                ? 'bg-amber-50/80 border-amber-300'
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
                                    className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer"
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

                            <div className="flex items-center gap-4 text-right">
                              <div>
                                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                                  TB / Học sinh
                                </span>
                                <span className="text-sm font-extrabold text-sky-800 font-math">
                                  {cl.avgPointsPerStudent} điểm
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                                  Tổng điểm lớp
                                </span>
                                <span className="text-sm font-bold text-slate-800 font-math">
                                  {cl.totalPoints}
                                </span>
                              </div>
                              <div className="px-2.5 py-1.5 bg-amber-100 text-amber-900 rounded-xl text-xs font-bold font-math">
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
    </div>
  );
};
