import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GitCompareArrows,
  Printer,
  RefreshCw,
  School,
  Shield,
  Star,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { AttemptRecord, Classroom, ContestItem, ContestSubmissionRecord, UserAccount } from '../types';

export type StaffSection =
  | 'overview'
  | 'admin_system'
  | 'classes'
  | 'contests'
  | 'leaderboard'
  | 'curriculum';

interface StaffOverviewDashboardProps {
  currentUser: UserAccount;
  onNavigate: (section: StaffSection, subHint?: 'classes' | 'students' | 'contests' | 'compare') => void;
}

export const StaffOverviewDashboard: React.FC<StaffOverviewDashboardProps> = ({
  currentUser,
  onNavigate,
}) => {
  const isAdmin = currentUser.role === 'admin';
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [contests, setContests] = useState<ContestItem[]>([]);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [submissions, setSubmissions] = useState<ContestSubmissionRecord[]>([]);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const [uSnap, clSnap, cSnap, aSnap, sSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'classes')),
        getDocs(collection(db, 'contests')),
        getDocs(collection(db, 'attempts')),
        getDocs(collection(db, 'contest_submissions')),
      ]);

      const uList: UserAccount[] = [];
      uSnap.forEach((d) => uList.push({ ...(d.data() as UserAccount), uid: d.id }));
      setUsers(uList);

      const clList: Classroom[] = [];
      clSnap.forEach((d) => clList.push({ id: d.id, ...(d.data() as Omit<Classroom, 'id'>) }));
      setClasses(clList);

      const cList: ContestItem[] = [];
      cSnap.forEach((d) => {
        const item = { id: d.id, ...(d.data() as Omit<ContestItem, 'id'>) };
        if (!item.isTemplate) cList.push(item);
      });
      setContests(cList);

      const aList: AttemptRecord[] = [];
      aSnap.forEach((d) => aList.push({ ...(d.data() as AttemptRecord), id: d.id }));
      setAttempts(aList);

      const sList: ContestSubmissionRecord[] = [];
      sSnap.forEach((d) =>
        sList.push({ id: d.id, ...(d.data() as Omit<ContestSubmissionRecord, 'id'>) })
      );
      setSubmissions(sList);
    } catch {
      // keep clean empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, [currentUser.uid]);

  const metrics = useMemo(() => {
    const teachers = users.filter((u) => u.role === 'teacher');
    const pendingTeachers = teachers.filter((t) => t.pendingApproval);
    const allStudents = users.filter((u) => u.role === 'student' && !u.disabled);

    const myClasses = isAdmin
      ? classes
      : classes.filter((cl) => cl.teacherId === currentUser.uid);
    const myClassIds = new Set(myClasses.map((c) => c.id));

    const myStudents = isAdmin
      ? allStudents
      : allStudents.filter(
          (st) =>
            (st.classId && myClassIds.has(st.classId)) || st.createdBy === currentUser.uid
        );
    const myStudentIds = new Set(myStudents.map((s) => s.uid));

    const myContests = isAdmin
      ? contests
      : contests.filter((c) => c.teacherId === currentUser.uid);

    const scopedAttempts = isAdmin
      ? attempts
      : attempts.filter((a) => a.userId && myStudentIds.has(a.userId));

    const scopedSubmissions = isAdmin
      ? submissions
      : submissions.filter(
          (s) =>
            myStudentIds.has(s.userId) ||
            myContests.some((c) => c.id === s.contestId)
        );

    // Compute quick top students in scope
    const pointsMap = new Map<string, { pts: number; stars: number; attempts: number }>();
    scopedAttempts.forEach((a) => {
      if (!a.userId) return;
      const cur = pointsMap.get(a.userId) || { pts: 0, stars: 0, attempts: 0 };
      cur.attempts += 1;
      cur.pts +=
        typeof a.pointsEarned === 'number'
          ? a.pointsEarned
          : (a.isCorrect ? 10 : 2) + (a.starsEarned || 0) * 2;
      cur.stars += a.starsEarned || 0;
      pointsMap.set(a.userId, cur);
    });
    scopedSubmissions.forEach((s) => {
      const cur = pointsMap.get(s.userId) || { pts: 0, stars: 0, attempts: 0 };
      cur.pts += Math.round((s.score || 0) * 12) + 15 + (s.starsEarned || 0) * 2;
      cur.stars += s.starsEarned || 0;
      pointsMap.set(s.userId, cur);
    });

    const topStudents = myStudents
      .map((st) => {
        const agg = pointsMap.get(st.uid) || { pts: 0, stars: 0, attempts: 0 };
        return {
          ...st,
          totalPoints: Math.max(agg.pts, st.competitionPoints || 0),
          totalStars: Math.max(agg.stars, st.stars || 0),
          attemptsCount: agg.attempts,
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints || b.totalStars - a.totalStars)
      .slice(0, 6);

    const recentSubmissions = [...scopedSubmissions]
      .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''))
      .slice(0, 6);

    return {
      teacherCount: teachers.length,
      pendingTeacherCount: pendingTeachers.length,
      classCount: myClasses.length,
      studentCount: myStudents.length,
      contestCount: myContests.length,
      attemptsCount: scopedAttempts.length,
      submissionsCount: scopedSubmissions.length,
      topStudents,
      recentSubmissions,
      myClasses,
    };
  }, [users, classes, contests, attempts, submissions, isAdmin, currentUser.uid]);

  return (
    <div className="space-y-6">
      {/* Identity & Role Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className={isAdmin ? 'text-indigo-700 font-bold' : 'text-sky-700 font-bold'}>
              {isAdmin ? 'Không gian Quản trị viên (Admin)' : 'Không gian làm việc Giáo viên'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentUser.schoolName || 'Hệ thống Học Tốt 4'}</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            Xin chào, {currentUser.name}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {isAdmin
              ? 'Quản trị toàn bộ tài khoản Giáo viên, khóa/mở đăng ký, giám sát lớp học, kỳ thi và dữ liệu thi đua trên toàn hệ thống.'
              : 'Quản lý lớp học, cấp tài khoản học sinh, giao kỳ thi theo đúng phân phối chương trình và so sánh kết quả làm bài trực tiếp từ cơ sở dữ liệu.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadSummary}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Đồng bộ dữ liệu</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contests', 'contests')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer whitespace-nowrap"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Tạo kỳ thi / Giao bài</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className={`grid grid-cols-2 ${isAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-4`}>
        {isAdmin && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Tài khoản Giáo viên</span>
              <Shield className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-2">
              {loading ? '—' : metrics.teacherCount}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {metrics.pendingTeacherCount > 0 ? (
                <span className="text-amber-700 font-semibold">
                  {metrics.pendingTeacherCount} tài khoản chờ duyệt
                </span>
              ) : (
                'Không có hồ sơ chờ duyệt'
              )}
            </p>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{isAdmin ? 'Tổng Lớp học' : 'Lớp phụ trách'}</span>
            <School className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-2">
            {loading ? '—' : metrics.classCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Quản lý danh sách &amp; mã lớp</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{isAdmin ? 'Tổng Học sinh' : 'Học sinh của tôi'}</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-2">
            {loading ? '—' : metrics.studentCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Tài khoản đang hoạt động</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Kỳ thi &amp; Đề đã giao</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-2">
            {loading ? '—' : metrics.contestCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {metrics.submissionsCount} lượt bài thi đã nộp
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Lượt làm bài lưu DB</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-2">
            {loading ? '—' : metrics.attemptsCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Tự động cộng điểm thi đua</p>
        </div>
      </div>

      {/* Role-Specific Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin ? (
          <button
            type="button"
            onClick={() => onNavigate('admin_system')}
            className="text-left bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl p-5 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <UserCheck className="w-5 h-5 text-indigo-600" />
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Quản trị Giáo viên &amp; Khóa ĐK</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cấp mới, phê duyệt, khóa/mở tài khoản Giáo viên và cấu hình chính sách đăng ký.
            </p>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('classes', 'students')}
            className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-5 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <UserPlus className="w-5 h-5 text-sky-600" />
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Tạo tài khoản &amp; Xếp lớp HS</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tạo tài khoản học sinh đơn lẻ hoặc hàng loạt (MK mặc định Abcd@1234) và xếp vào lớp.
            </p>
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('contests', 'contests')}
          className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-5 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <ClipboardList className="w-5 h-5 text-emerald-600" />
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Tạo kỳ thi &amp; Giao bài từ File / SGK</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Soạn đề theo chuyên đề, giữa kỳ, cuối kỳ hoặc tải trực tiếp file Word (.docx), PDF, Ảnh của cô để giao cho lớp.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('leaderboard', 'compare')}
          className="text-left bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <GitCompareArrows className="w-5 h-5 text-amber-600" />
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">So sánh học sinh cùng làm bài</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Đối chiếu kết quả của nhiều học sinh cùng làm 1 bài học SGK hoặc 1 kỳ thi, xếp hạng tuần/tháng/lớp.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('curriculum')}
          className="text-left bg-white border border-slate-200 hover:border-slate-400 rounded-2xl p-5 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <Printer className="w-5 h-5 text-slate-700" />
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Kho bài giảng PPCT &amp; In phiếu A4</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Xem trước 73 bài Toán (175 tiết/35 tuần), Tiếng Việt, Tiếng Anh, quét phiếu bài tập và xuất bản in A4.
          </p>
        </button>
      </div>

      {/* Two-Column Live Data Overview: Top Competition Students & Recent Contest Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Students in Scope */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Học sinh dẫn đầu thi đua {isAdmin ? '(Toàn hệ thống)' : '(Lớp phụ trách)'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              Xem bảng đầy đủ →
            </button>
          </div>
          <div className="p-4">
            {metrics.topStudents.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 space-y-2">
                <p>Chưa có học sinh nào trong danh sách quản lý.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('classes', 'students')}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
                >
                  + Tạo tài khoản học sinh đầu tiên
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-100">
                    <th className="py-2 font-semibold">Học sinh</th>
                    <th className="py-2 font-semibold">Lớp</th>
                    <th className="py-2 font-semibold text-right">Điểm thi đua</th>
                    <th className="py-2 font-semibold text-right">Sao</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.topStudents.map((st, idx) => (
                    <tr key={st.uid} className="hover:bg-slate-50">
                      <td className="py-2.5 font-bold text-slate-900">
                        <span className="text-slate-400 mr-2 font-mono">#{idx + 1}</span>
                        {st.name}
                      </td>
                      <td className="py-2.5 text-slate-600">{st.className || 'Chưa xếp lớp'}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-bold text-sky-800">
                        {st.totalPoints} đ
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-bold text-amber-700">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          {st.totalStars}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Exam Submissions */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-900">Bài thi học sinh vừa nộp gần đây</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leaderboard', 'compare')}
              className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              So sánh bài làm →
            </button>
          </div>
          <div className="p-4">
            {metrics.recentSubmissions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 space-y-2">
                <p>Chưa có học sinh nào nộp bài thi trực tuyến.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('contests', 'contests')}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
                >
                  Tạo &amp; Giao kỳ thi ngay
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-100">
                    <th className="py-2 font-semibold">Học sinh</th>
                    <th className="py-2 font-semibold">Kỳ thi</th>
                    <th className="py-2 font-semibold text-right">Kết quả</th>
                    <th className="py-2 font-semibold text-right">Điểm/10</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.recentSubmissions.map((sub) => {
                    const s10 = ((sub.score / Math.max(1, sub.total)) * 10).toFixed(1);
                    return (
                      <tr key={sub.id} className="hover:bg-slate-50">
                        <td className="py-2.5 font-bold text-slate-900">
                          {sub.studentName}
                          {sub.className && (
                            <span className="block text-[11px] font-normal text-slate-500">
                              {sub.className}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 text-slate-700 max-w-[180px] truncate">
                          {sub.contestTitle || 'Kỳ thi lớp'}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {sub.score}/{sub.total}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums font-bold text-emerald-700">
                          {s10}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
