import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Edit3,
  Flame,
  GraduationCap,
  Languages,
  Loader2,
  PenTool,
  Plus,
  Printer,
  RotateCcw,
  ScanLine,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { ALL_ENGLISH_LESSONS, ALL_MATH_LESSONS, ALL_VIETNAMESE_LESSONS } from './data/curriculum';
import { AppBackupData, AttemptRecord, Difficulty, Question, ScannedWorksheet, Semester, StudentProfile } from './types';
import {
  getLevelInfo,
  loadAttempts,
  loadCompletedIds,
  loadExtraQuestions,
  loadProfile,
  loadWorksheets,
  saveAttempts,
  saveCompletedIds,
  saveExtraQuestions,
  saveProfile,
  saveWorksheets,
} from './utils/storage';
import { generateLocalCurriculumPractice } from './utils/extraPracticeFallback';
import { QuestionCard } from './components/QuestionCard';
import { WorksheetScannerTab } from './components/WorksheetScannerTab';
import { PrintableWorksheetOverlay, PrintJob } from './components/PrintableWorksheet';
import { ParentCornerModal } from './components/ParentCornerModal';
import { DeviceTransferModal } from './components/DeviceTransferModal';
import { MockExamTab } from './components/MockExamTab';
import { QuizArenaModal } from './components/QuizArenaModal';
import { AuthModal } from './components/AuthModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ContestManagerModal } from './components/ContestManagerModal';
import { ContestTakeModal } from './components/ContestTakeModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { LoginScreen } from './components/LoginScreen';
import { ContestItem, UserAccount } from './types';
import { addDoc, collection, doc, getDoc, increment, setDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from './firebase';
import { ADMIN_EMAIL } from './utils/authHelpers';

type ActiveTab = 'math' | 'vietnamese' | 'english' | 'scanner' | 'exam';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(() => loadProfile());
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedIds());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [worksheets, setWorksheets] = useState<ScannedWorksheet[]>(() => loadWorksheets());

  const [extraQuestions, setExtraQuestions] = useState<Record<string, Question[]>>(() => loadExtraQuestions());
  const [generatingPractice, setGeneratingPractice] = useState(false);
  const [practiceBannerMsg, setPracticeBannerMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('math');
  const [semester, setSemester] = useState<Semester>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [practiceViewMode, setPracticeViewMode] = useState<'focus' | 'list'>('focus');
  const [showExpertLabels, setShowExpertLabels] = useState<boolean>(() => {
    return localStorage.getItem('hoctot4_expert_mode') === 'true';
  });

  const [selectedMathWeekId, setSelectedMathWeekId] = useState<string>(ALL_MATH_LESSONS[0].id);
  const [selectedVnWeekId, setSelectedVnWeekId] = useState<string>(ALL_VIETNAMESE_LESSONS[0].id);
  const [selectedEngWeekId, setSelectedEngWeekId] = useState<string>(ALL_ENGLISH_LESSONS[0].id);

  // Quick inline profile edit modal
  const [editingProfileInline, setEditingProfileInline] = useState(false);
  const [inlineName, setInlineName] = useState(profile.studentName);
  const [inlineSchool, setInlineSchool] = useState(profile.schoolName);

  // Parent corner & Print modal & Device transfer & Auth & Leaderboard & Contests
  const [parentOpen, setParentOpen] = useState(false);
  const [printJob, setPrintJob] = useState<PrintJob | null>(null);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [quizArenaOpen, setQuizArenaOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [contestModalOpen, setContestModalOpen] = useState(false);
  const [activeContestToTake, setActiveContestToTake] = useState<ContestItem | null>(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [lessonSearch, setLessonSearch] = useState('');
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setAuthReady(true);
        return;
      }
      try {
        const isOwnerAdmin = fbUser.email?.toLowerCase() === ADMIN_EMAIL;
        const userSnap = await getDoc(doc(db, 'users', fbUser.uid));
        if (userSnap.exists()) {
          const data = userSnap.data() as UserAccount;
          if (!isOwnerAdmin && (data.disabled || data.pendingApproval)) {
            await signOut(auth).catch(() => {});
            setCurrentUser(null);
          } else {
            const loadedUser: UserAccount = {
              ...data,
              uid: fbUser.uid,
              role: isOwnerAdmin ? 'admin' : data.role,
            };
            setCurrentUser(loadedUser);
            setProfile((p) => ({
              ...p,
              studentName: loadedUser.name,
              schoolName: loadedUser.schoolName,
              stars: loadedUser.stars,
              streakDays: loadedUser.streakDays,
            }));
          }
        } else if (isOwnerAdmin) {
          const adminProfile: UserAccount = {
            uid: fbUser.uid,
            name: fbUser.displayName || 'Quản trị viên (Admin)',
            email: ADMIN_EMAIL,
            role: 'admin',
            schoolName: 'Quản trị Học Tốt 4',
            stars: 0,
            streakDays: 1,
          };
          setCurrentUser(adminProfile);
        } else {
          setCurrentUser(null);
        }
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setFocusIdx(0);
  }, [activeTab, practiceViewMode]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveCompletedIds(completedIds);
  }, [completedIds]);

  useEffect(() => {
    saveAttempts(attempts);
  }, [attempts]);

  useEffect(() => {
    saveWorksheets(worksheets);
  }, [worksheets]);

  useEffect(() => {
    saveExtraQuestions(extraQuestions);
  }, [extraQuestions]);

  const levelInfo = useMemo(() => getLevelInfo(profile.stars), [profile.stars]);

  const filteredMathLessons = useMemo(() => {
    return ALL_MATH_LESSONS.filter((l) => semester === 'all' || l.semester === semester);
  }, [semester]);

  const filteredVietnameseLessons = useMemo(() => {
    return ALL_VIETNAMESE_LESSONS.filter((l) => semester === 'all' || l.semester === semester);
  }, [semester]);

  const filteredEnglishLessons = useMemo(() => {
    return ALL_ENGLISH_LESSONS.filter((l) => semester === 'all' || l.semester === semester);
  }, [semester]);

  const activeLessons =
    activeTab === 'math'
      ? filteredMathLessons
      : activeTab === 'vietnamese'
        ? filteredVietnameseLessons
        : filteredEnglishLessons;
  const activeWeekId =
    activeTab === 'math'
      ? selectedMathWeekId
      : activeTab === 'vietnamese'
        ? selectedVnWeekId
        : selectedEngWeekId;

  const searchedLessons = useMemo(() => {
    if (!lessonSearch.trim()) return activeLessons;
    const q = lessonSearch.trim().toLowerCase();
    return activeLessons.filter((l) => {
      const matchTitle = l.title.toLowerCase().includes(q);
      const matchTopic = l.topic.toLowerCase().includes(q);
      const matchTheme = l.theme ? l.theme.toLowerCase().includes(q) : false;
      const matchNum = l.lessonNumber
        ? `bài ${l.lessonNumber}`.includes(q) || String(l.lessonNumber) === q
        : false;
      const matchPage = l.page
        ? `trang ${l.page}`.includes(q) || String(l.page) === q
        : false;
      const matchWeek =
        `tuần ${l.week}`.includes(q) || (l.weekEnd ? `tuần ${l.weekEnd}`.includes(q) : false);
      const matchPpct = l.ppctRange ? l.ppctRange.toLowerCase().includes(q) : false;
      return matchTitle || matchTopic || matchTheme || matchNum || matchPage || matchWeek || matchPpct;
    });
  }, [activeLessons, lessonSearch]);

  const currentLesson =
    activeLessons.find((l) => l.id === activeWeekId) || activeLessons[0] || null;

  const allCurrentLessonQuestions = useMemo(() => {
    if (!currentLesson) return [];
    const base = currentLesson.questions;
    const extras = extraQuestions[currentLesson.id] || [];
    let combined = [...base, ...extras];
    if (combined.length < 15) {
      const generated = generateLocalCurriculumPractice(currentLesson, 'all');
      const existingIds = new Set(combined.map((q) => q.id));
      const newItems = generated.filter((q) => !existingIds.has(q.id));
      combined = [...combined, ...newItems];
    }
    return combined;
  }, [currentLesson, extraQuestions]);

  const visibleQuestions = useMemo(() => {
    if (!currentLesson) return [];
    if (difficultyFilter === 'all') return allCurrentLessonQuestions;
    return allCurrentLessonQuestions.filter((q) => q.level === difficultyFilter);
  }, [currentLesson, allCurrentLessonQuestions, difficultyFilter]);

  const handleGenerateExtraPractice = async (targetDifficulty: 'all' | 'basic' | 'advanced' = 'all') => {
    if (!currentLesson || generatingPractice) return;
    setGeneratingPractice(true);
    setPracticeBannerMsg(null);

    try {
      const res = await fetch('/api/ai/generate-week-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: currentLesson.subject,
          semester: currentLesson.semester,
          week: currentLesson.week,
          title: currentLesson.title,
          topic: currentLesson.topic,
          count: 3,
          difficulty: targetDifficulty,
        }),
      });

      let newQuestions: Question[] = [];
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.questions) && data.questions.length > 0) {
          newQuestions = data.questions;
        }
      }

      if (newQuestions.length === 0) {
        newQuestions = generateLocalCurriculumPractice(currentLesson, targetDifficulty);
      }

      setExtraQuestions((prev) => ({
        ...prev,
        [currentLesson.id]: [...(prev[currentLesson.id] || []), ...newQuestions],
      }));

      setPracticeBannerMsg(
        `Thầy/Cô AI vừa bổ sung thêm ${newQuestions.length} bài tập mới cho ${currentLesson.title}! Con kéo xuống làm ngay nhé!`
      );
    } catch {
      const fallbackQuestions = generateLocalCurriculumPractice(currentLesson, targetDifficulty);
      setExtraQuestions((prev) => ({
        ...prev,
        [currentLesson.id]: [...(prev[currentLesson.id] || []), ...fallbackQuestions],
      }));
      setPracticeBannerMsg(
        `Thầy/Cô AI vừa bổ sung thêm ${fallbackQuestions.length} bài tập luyện tập cho ${currentLesson.title}!`
      );
    } finally {
      setGeneratingPractice(false);
    }
  };

  const handleResetWeekQuestions = () => {
    if (!currentLesson) return;
    setExtraQuestions((prev) => {
      const next = { ...prev };
      delete next[currentLesson.id];
      return next;
    });
    setPracticeBannerMsg('Đã đặt lại về 6 bài tập chuẩn SGK ban đầu của tuần.');
  };

  const handleSelectWeek = (id: string) => {
    if (activeTab === 'math') {
      setSelectedMathWeekId(id);
    } else if (activeTab === 'vietnamese') {
      setSelectedVnWeekId(id);
    } else if (activeTab === 'english') {
      setSelectedEngWeekId(id);
    }
  };

  const handleRecordAttempt = ({
    question,
    studentAnswer,
    isCorrect,
    starsEarned,
    usedHint,
  }: {
    question: Question;
    studentAnswer: string;
    isCorrect: boolean;
    starsEarned: number;
    usedHint: boolean;
  }) => {
    const record: AttemptRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      questionId: question.id,
      subject: question.subject,
      topic: question.topic,
      prompt: question.prompt,
      studentAnswer,
      expectedAnswer: question.answer,
      isCorrect,
      starsEarned,
      usedHint,
      timestamp: new Date().toISOString(),
    };
    setAttempts((prev) => [record, ...prev]);

    addDoc(collection(db, 'attempts'), {
      ...record,
      userId: currentUser?.uid || 'anonymous',
      studentName: currentUser?.name || profile.studentName,
    }).catch(() => {
      // offline fallback
    });

    if (isCorrect) {
      if (!completedIds.includes(question.id)) {
        setCompletedIds((prev) => [...prev, question.id]);
      }
      if (starsEarned > 0) {
        setProfile((prev) => ({
          ...prev,
          stars: prev.stars + starsEarned,
        }));
        if (currentUser?.uid) {
          setDoc(
            doc(db, 'users', currentUser.uid),
            { stars: increment(starsEarned) },
            { merge: true }
          ).catch(() => {});
        }
      }
    }
  };

  const handleUpdateProfile = (next: Partial<StudentProfile>) => {
    setProfile((prev) => ({ ...prev, ...next }));
  };

  const handleSaveInlineProfile = (e: React.FormEvent) => {
    e.preventDefault();
    handleUpdateProfile({
      studentName: inlineName.trim() || profile.studentName,
      schoolName: inlineSchool.trim() || profile.schoolName,
    });
    setEditingProfileInline(false);
  };

  const handleSaveWorksheet = (ws: ScannedWorksheet) => {
    setWorksheets((prev) => [ws, ...prev]);
  };

  const handleRenameWorksheet = (id: string, newTitle: string) => {
    setWorksheets((prev) => prev.map((w) => (w.id === id ? { ...w, title: newTitle } : w)));
  };

  const handleDeleteWorksheet = (id: string) => {
    setWorksheets((prev) => prev.filter((w) => w.id !== id));
  };

  const handleImportBackup = (data: AppBackupData) => {
    setProfile(data.profile);
    setCompletedIds(data.completedQuestionIds);
    setAttempts(data.attempts);
    setWorksheets(data.worksheets);
  };

  const openPrintModal = (title: string, subtitle: string, questions: Question[]) => {
    setPrintJob({
      title,
      subtitle,
      questions,
      includeAnswerKey: true,
    });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
          <p className="text-sm font-semibold">Đang kiểm tra phiên đăng nhập Học Tốt 4...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginScreen
        onLoginSuccess={(u) => {
          setCurrentUser(u);
          setProfile((p) => ({
            ...p,
            studentName: u.name,
            schoolName: u.schoolName,
            stars: u.stars,
            streakDays: u.streakDays,
          }));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Main Interactive Web UI (hidden during @media print) */}
      <div className="no-print flex-1 flex flex-col">
        {/* Top Bar (Clean 3-Zone Contract) */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-[1380px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Wordmark */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-sky-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap font-display">
                Học Tốt 4
              </span>
            </div>

            {/* Zone 2: Primary Navigation Tabs */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('math')}
                className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'math'
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Toán lớp 4
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vietnamese')}
                className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'vietnamese'
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Tiếng Việt lớp 4
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('english')}
                className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'english'
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Tiếng Anh lớp 4
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('scanner')}
                className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'scanner'
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Phiếu bài tập của cô
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('exam')}
                className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  activeTab === 'exam'
                    ? 'border-amber-500 text-amber-700 font-bold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Timer className="w-4 h-4 text-amber-500" />
                <span>Phòng Thi Thử (35 phút)</span>
              </button>
            </nav>

            {/* Zone 3: Actions (Xếp hạng, Kỳ thi lớp, Đấu trường 60s, Tài khoản & Góc Phụ Huynh) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLeaderboardOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                title="Bảng xếp hạng thi đua"
              >
                <Trophy className="w-4 h-4 text-amber-600 fill-amber-500" />
                <span className="hidden sm:inline">Xếp hạng</span>
              </button>

              <button
                type="button"
                onClick={() => setContestModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                title={
                  currentUser.role === 'teacher' || currentUser.role === 'admin'
                    ? 'Quản lý lớp học, tạo tài khoản học sinh và kỳ thi lớp'
                    : 'Kỳ thi và bài tập do giáo viên tạo'
                }
              >
                <Award className="w-4 h-4 text-sky-600" />
                <span className="hidden sm:inline">
                  {currentUser.role === 'teacher' || currentUser.role === 'admin'
                    ? 'Lớp & Học sinh'
                    : 'Kỳ thi lớp'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setQuizArenaOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs md:text-sm font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs animate-pulse"
                title="Đấu trường 60 giây - Thử thách phản xạ"
              >
                <Zap className="w-4 h-4 text-amber-600 fill-amber-500" />
                <span>Đấu trường 60s</span>
              </button>

              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => setAdminPanelOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                  title="Bảng quản trị Admin: Quản lý Giáo viên & Khóa/Mở đăng ký"
                >
                  <Shield className="w-4 h-4 text-amber-300" />
                  <span className="hidden sm:inline">Quản trị Admin</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                title="Thông tin tài khoản & Đổi mật khẩu"
              >
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <span>{currentUser ? currentUser.name.split(' ').slice(-1)[0] : 'Tài khoản'}</span>
              </button>

              <button
                type="button"
                onClick={() => setParentOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Góc Phụ Huynh</span>
              </button>
            </div>
          </div>

          {/* Mobile Tab Strip */}
          <div className="md:hidden border-t border-slate-100 px-2 py-2 grid grid-cols-5 gap-1 bg-slate-50">
            <button
              type="button"
              onClick={() => setActiveTab('math')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-lg truncate cursor-pointer text-center ${
                activeTab === 'math' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Toán 4
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vietnamese')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-lg truncate cursor-pointer text-center ${
                activeTab === 'vietnamese' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              T.Việt 4
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('english')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-lg truncate cursor-pointer text-center ${
                activeTab === 'english' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              T.Anh 4
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-lg truncate cursor-pointer text-center ${
                activeTab === 'scanner' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Phiếu cô
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('exam')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-lg truncate cursor-pointer text-center ${
                activeTab === 'exam' ? 'bg-amber-500 text-white shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              Thi thử
            </button>
          </div>
        </header>

        {/* Student Profile & Progress Status Strip (Below Header) */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Student Identity + Inline Direct Edit */}
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 font-bold text-lg shrink-0 font-display">
                {profile.studentName.trim().split(' ').slice(-1)[0]?.[0] || 'D'}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg md:text-xl font-bold text-slate-900">{profile.studentName}</h1>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineName(profile.studentName);
                      setInlineSchool(profile.schoolName);
                      setEditingProfileInline(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
                    title="Chỉnh sửa tên học sinh và trường"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Sửa hồ sơ</span>
                  </button>
                </div>
                <p className="text-xs md:text-sm text-slate-600 mt-0.5">{profile.schoolName}</p>
              </div>
            </div>

            {/* Key Metrics: Level, Gold Stars, Streak */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5 shrink-0">
              <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Trophy className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Cấp độ</span>
                </div>
                <p className="text-sm md:text-base font-bold text-slate-900 mt-0.5 font-math">
                  Cấp {levelInfo.level} · {levelInfo.title}
                </p>
              </div>

              <div className="px-3.5 py-2.5 bg-amber-50/70 border border-amber-200 rounded-xl">
                <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>Sao vàng</span>
                </div>
                <p className="text-sm md:text-base font-bold text-amber-950 mt-0.5 font-math">
                  {profile.stars} sao
                </p>
              </div>

              <div className="px-3.5 py-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  <span>Chuỗi ngày học</span>
                </div>
                <p className="text-sm md:text-base font-bold text-emerald-950 mt-0.5 font-math">
                  {profile.streakDays} ngày
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace */}
        <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 md:px-6 py-6">
          {activeTab === 'exam' ? (
            <MockExamTab
              allMathLessons={ALL_MATH_LESSONS}
              allVietnameseLessons={ALL_VIETNAMESE_LESSONS}
              allEnglishLessons={ALL_ENGLISH_LESSONS}
              profile={profile}
              onAddStars={(stars) =>
                setProfile((p) => ({ ...p, stars: p.stars + stars }))
              }
              onOpenPrintJob={openPrintModal}
            />
          ) : activeTab === 'scanner' ? (
            <WorksheetScannerTab
              worksheets={worksheets}
              completedIds={completedIds}
              onSaveWorksheet={handleSaveWorksheet}
              onDeleteWorksheet={handleDeleteWorksheet}
              onRecordAttempt={handleRecordAttempt}
              onOpenPrint={openPrintModal}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Semester Filter, Level Filter & Weekly Curriculum List */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4">
                  <div className="flex items-center gap-2.5">
                    {activeTab === 'math' ? (
                      <Calculator className="w-5 h-5 text-sky-600" />
                    ) : activeTab === 'vietnamese' ? (
                      <PenTool className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Languages className="w-5 h-5 text-sky-600" />
                    )}
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        {activeTab === 'math'
                          ? 'Toán lớp 4 (Kết nối tri thức)'
                          : activeTab === 'vietnamese'
                            ? 'Tiếng Việt 4 (Kết nối tri thức)'
                            : 'Tiếng Anh 4 (Global Success)'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activeTab === 'math'
                          ? 'Mục lục Vở thực hành 37 bài (Tập 1: Trang 4 - 106)'
                          : activeTab === 'vietnamese'
                            ? 'Chương trình cả năm · 35 tuần (Tập 1 & Tập 2)'
                            : 'Chương trình cả năm · 20 Units Global Success'}
                      </p>
                    </div>
                  </div>

                  {/* Notice for Math HK1 */}
                  {activeTab === 'math' && (semester === 'all' || semester === 'hk1') && (
                    <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-2.5 text-xs text-sky-900 flex items-start gap-2">
                      <BookOpen className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Khớp 100% Vở thực hành Toán 4</p>
                        <p className="text-[11px] text-sky-700 leading-relaxed">
                          Gồm 37 bài từ <strong>Bài 1 (Trang 4)</strong> đến <strong>Bài 37 (Trang 106)</strong> đúng theo mục lục sách của con.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Notice for Vietnamese Full Year */}
                  {activeTab === 'vietnamese' && (
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-2.5 text-xs text-emerald-900 flex items-start gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Trọn bộ Tiếng Việt 4 cả năm (35 tuần)</p>
                        <p className="text-[11px] text-emerald-800 leading-relaxed">
                          Bám sát SGK <strong>Kết nối tri thức</strong>: Đọc hiểu, Luyện từ &amp; câu, Chính tả và Tập làm văn theo Thông tư 27.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Search box for Lessons */}
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={lessonSearch}
                      onChange={(e) => setLessonSearch(e.target.value)}
                      placeholder={
                        activeTab === 'math'
                          ? 'Tìm bài: ví dụ "Bài 3", "Trang 70", "Góc"...'
                          : activeTab === 'vietnamese'
                            ? 'Tìm bài: ví dụ "Tuần 11", "Nhân hóa", "Trạng ngữ"...'
                            : 'Tìm bài: ví dụ "Unit 1", "School"...'
                      }
                      className="w-full pl-9 pr-7 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all placeholder:text-slate-400"
                    />
                    {lessonSearch && (
                      <button
                        type="button"
                        onClick={() => setLessonSearch('')}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        title="Xóa tìm kiếm"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Semester Filter */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Lọc theo học kỳ</label>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
                      {[
                        { id: 'all' as const, label: 'Cả năm' },
                        {
                          id: 'hk1' as const,
                          label:
                            activeTab === 'math'
                              ? 'HK I (37 bài VTH)'
                              : activeTab === 'vietnamese'
                                ? 'HK I (Tuần 1-18)'
                                : 'HK I (Unit 1-10)',
                        },
                        {
                          id: 'hk2' as const,
                          label:
                            activeTab === 'math'
                              ? 'HK II (Tuần 19-35)'
                              : activeTab === 'vietnamese'
                                ? 'HK II (Tuần 19-35)'
                                : 'HK II (Unit 11-20)',
                        },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSemester(item.id)}
                          className={`py-2 px-1 text-center text-xs font-semibold rounded-lg transition-colors cursor-pointer truncate ${
                            semester === item.id
                              ? 'bg-white text-sky-700 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty Level Filter */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Mức độ bài tập</label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {[
                        { id: 'all' as const, label: 'Tất cả bài tập trong tuần' },
                        { id: 'basic' as const, label: 'Luyện tập cơ bản (Chuẩn SGK)' },
                        { id: 'advanced' as const, label: 'Thử thách nâng cao (Tư duy)' },
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setDifficultyFilter(lvl.id)}
                          className={`text-left px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                            difficultyFilter === lvl.id
                              ? 'bg-sky-50 border-sky-400 text-sky-900'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-sky-300'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Week List */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3 px-1">
                    <span className="text-xs font-bold text-slate-700">
                      Danh sách bài học ({searchedLessons.length} bài)
                    </span>
                    <BookOpen className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
                    {searchedLessons.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">
                        Không tìm thấy bài học nào phù hợp với &ldquo;{lessonSearch}&rdquo;
                      </p>
                    ) : (
                      searchedLessons.map((lesson) => {
                        const isCurrent = currentLesson?.id === lesson.id;
                        const extras = extraQuestions[lesson.id] || [];
                        const allLessonQuestions = [...lesson.questions, ...extras];
                        const doneCount = allLessonQuestions.filter((q) => completedIds.includes(q.id)).length;
                        const totalCount = allLessonQuestions.length;
                        const isAllDone = doneCount === totalCount && totalCount > 0;

                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleSelectWeek(lesson.id)}
                            className={`w-full text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer ${
                              isCurrent
                                ? 'bg-sky-50 border-sky-500 text-sky-950 shadow-xs'
                                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-sky-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {lesson.lessonNumber && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-sky-100 text-sky-800 text-[11px] font-bold">
                                      Bài {lesson.lessonNumber}
                                    </span>
                                  )}
                                  {lesson.periods && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                                      {lesson.periods} tiết
                                    </span>
                                  )}
                                  {lesson.page && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-semibold">
                                      Tr.{lesson.page}
                                    </span>
                                  )}
                                  <span className="text-[11px] text-slate-500 font-semibold">
                                    Tuần {lesson.weekEnd ? `${lesson.week}–${lesson.weekEnd}` : lesson.week}
                                  </span>
                                </div>
                                <span className="text-sm font-bold leading-snug block line-clamp-1">
                                  {lesson.title}
                                </span>
                              </div>
                              <span
                                className={`text-xs font-math font-semibold shrink-0 pt-0.5 ${
                                  isAllDone ? 'text-emerald-700 font-bold' : 'text-slate-500'
                                }`}
                              >
                                {doneCount}/{totalCount}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              {lesson.ppctRange ? `${lesson.ppctRange} · ` : ''}
                              {lesson.theme || lesson.topic}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </aside>

              {/* Right Column: Interactive Exercises for Selected Week */}
              <section className="lg:col-span-8 space-y-5">
                {currentLesson && (
                  <>
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 font-semibold text-slate-700">
                              {currentLesson.semester === 'hk1' ? 'Học kỳ I' : 'Học kỳ II'}
                            </span>
                            {currentLesson.lessonNumber && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="px-2 py-0.5 rounded-md bg-sky-100 font-bold text-sky-800">
                                  Bài {currentLesson.lessonNumber}
                                </span>
                              </>
                            )}
                            {currentLesson.periods && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="px-2 py-0.5 rounded-md bg-emerald-100 font-bold text-emerald-800">
                                  {currentLesson.periods} tiết
                                  {currentLesson.ppctRange ? ` (${currentLesson.ppctRange} PPCT)` : ''}
                                </span>
                              </>
                            )}
                            {currentLesson.page && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="px-2 py-0.5 rounded-md bg-amber-50 font-bold text-amber-800">
                                  Trang {currentLesson.page}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-slate-700">
                              Tuần{' '}
                              {currentLesson.weekEnd
                                ? `${currentLesson.week}–${currentLesson.weekEnd}`
                                : currentLesson.week}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{currentLesson.theme || currentLesson.topic}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-sky-700 font-math">
                              {allCurrentLessonQuestions.length} bài tập
                              {(extraQuestions[currentLesson.id]?.length ?? 0) > 0 &&
                                ` (+${extraQuestions[currentLesson.id]?.length} bài thêm)`}
                            </span>
                          </div>
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900">{currentLesson.title}</h2>
                          <p className="text-sm text-slate-600 mt-1">{currentLesson.summary}</p>
                          {currentLesson.periodDetails && currentLesson.periodDetails.length > 0 && (
                            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                              <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                                Phân phối tiết học theo PPCT ({currentLesson.periods} tiết):
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {currentLesson.periodDetails.map((pd) => (
                                  <span
                                    key={pd.ppct}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                                  >
                                    <strong className="text-sky-700">Tiết {pd.ppct}</strong>
                                    <span className="text-slate-400">(T{pd.week}):</span>
                                    <span>{pd.title}</span>
                                    {pd.page && (
                                      <span className="text-amber-700 font-semibold">· Tr.{pd.page}</span>
                                    )}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleGenerateExtraPractice('all')}
                            disabled={generatingPractice}
                            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                            title="Thầy/Cô AI tạo thêm 3 câu hỏi luyện tập mới theo chương trình SGK tuần này"
                          >
                            {generatingPractice ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Sparkles className="w-4 h-4 text-amber-300" />
                            )}
                            <span>{generatingPractice ? 'Đang soạn thêm...' : '+3 bài luyện thêm (AI)'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openPrintModal(
                                currentLesson.title,
                                `${
                                  currentLesson.subject === 'math'
                                    ? 'Toán lớp 4 (Kết nối tri thức)'
                                    : currentLesson.subject === 'vietnamese'
                                      ? 'Tiếng Việt lớp 4 (Kết nối tri thức)'
                                      : 'Tiếng Anh lớp 4 (Global Success)'
                                } · ${currentLesson.topic}`,
                                visibleQuestions
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs md:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                            title="In toàn bộ bài tập tuần này ra giấy khổ A4 kèm đáp án"
                          >
                            <Printer className="w-4 h-4 text-slate-600" />
                            <span>In A4</span>
                          </button>

                          {(extraQuestions[currentLesson.id]?.length ?? 0) > 0 && (
                            <button
                              type="button"
                              onClick={handleResetWeekQuestions}
                              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                              title="Đặt lại về 6 bài chuẩn ban đầu"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Đặt lại</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Progress & Quick Question Navigator Bar */}
                      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-500 mr-1 shrink-0">Chuyển nhanh:</span>
                          {visibleQuestions.map((q, idx) => {
                            const isDone = completedIds.includes(q.id);
                            return (
                              <a
                                key={q.id}
                                href={`#q-${q.id}`}
                                className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1 ${
                                  isDone
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : q.level === 'advanced'
                                      ? 'bg-amber-50 text-amber-900 border border-amber-300'
                                      : 'bg-slate-100 text-slate-700 hover:bg-sky-100 hover:text-sky-800'
                                }`}
                                title={`Câu ${idx + 1}: ${q.level === 'advanced' ? 'Nâng cao' : 'Cơ bản'}${isDone ? ' (Đã hoàn thành)' : ''}`}
                              >
                                <span>Câu {idx + 1}</span>
                                {isDone ? (
                                  <Check className="w-3 h-3 text-emerald-700" />
                                ) : q.level === 'advanced' ? (
                                  <span className="text-amber-500 text-[10px]">★</span>
                                ) : null}
                              </a>
                            );
                          })}
                        </div>

                        <div className="text-xs text-slate-600 shrink-0 font-medium">
                          Tiến độ:{' '}
                          <span className="font-bold font-math text-sky-700">
                            {visibleQuestions.filter((q) => completedIds.includes(q.id)).length}/{visibleQuestions.length}
                          </span>{' '}
                          câu ({visibleQuestions.length > 0 ? Math.round((visibleQuestions.filter((q) => completedIds.includes(q.id)).length / visibleQuestions.length) * 100) : 0}%)
                        </div>
                      </div>

                      {practiceBannerMsg && (
                        <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
                            <span>{practiceBannerMsg}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPracticeBannerMsg(null)}
                            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Friendly Mascot & Mode Toggle Banner */}
                    <div className="bg-linear-to-r from-amber-500 via-orange-500 to-amber-600 rounded-2xl p-4 text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0 shadow-inner">
                          🦉
                        </div>
                        <div>
                          <p className="font-bold text-sm md:text-base">Thầy Cú Mèo AI đồng hành cùng con!</p>
                          <p className="text-xs text-amber-100">
                            Hoàn thành đúng các bài tập để tích lũy thật nhiều Sao vàng nhé! 🌟
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md p-1 rounded-xl shrink-0">
                        <button
                          type="button"
                          onClick={() => setPracticeViewMode('focus')}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                            practiceViewMode === 'focus'
                              ? 'bg-white text-amber-950 shadow-xs'
                              : 'text-white hover:bg-white/10'
                          }`}
                        >
                          🎮 Học từng câu
                        </button>
                        <button
                          type="button"
                          onClick={() => setPracticeViewMode('list')}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                            practiceViewMode === 'list'
                              ? 'bg-white text-amber-950 shadow-xs'
                              : 'text-white hover:bg-white/10'
                          }`}
                        >
                          📋 Xem danh sách
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {visibleQuestions.length === 0 ? (
                        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
                          Tuần này chưa có câu hỏi ở mức độ đang lọc. Con chọn &ldquo;Tất cả bài tập trong tuần&rdquo; để xem đầy đủ nhé!
                        </div>
                      ) : practiceViewMode === 'focus' ? (
                        (() => {
                          const safeIdx = Math.min(focusIdx, visibleQuestions.length - 1);
                          const q = visibleQuestions[safeIdx];
                          const isDone = completedIds.includes(q.id);

                          return (
                            <div className="space-y-4">
                              {/* Focus Progress Header */}
                              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                  <span className="w-8 h-8 rounded-xl bg-sky-600 text-white font-bold flex items-center justify-center text-xs font-math">
                                    {safeIdx + 1}/{visibleQuestions.length}
                                  </span>
                                  <span className="text-xs font-bold text-slate-800">
                                    Chế độ luyện tập tập trung (Kiểu trò chơi)
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={safeIdx === 0}
                                    onClick={() => setFocusIdx((p) => Math.max(0, p - 1))}
                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                                  >
                                    ← Câu trước
                                  </button>
                                  <button
                                    type="button"
                                    disabled={safeIdx === visibleQuestions.length - 1}
                                    onClick={() => setFocusIdx((p) => Math.min(visibleQuestions.length - 1, p + 1))}
                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 cursor-pointer"
                                  >
                                    Câu tiếp →
                                  </button>
                                </div>
                              </div>

                              <QuestionCard
                                key={q.id}
                                question={q}
                                index={safeIdx}
                                isCompleted={isDone}
                                showExpertLabels={showExpertLabels}
                                onRecordAttempt={handleRecordAttempt}
                              />

                              {isDone && safeIdx < visibleQuestions.length - 1 && (
                                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                                    <Check className="w-4 h-4 text-emerald-600" />
                                    <span>Con đã hoàn thành câu này xuất sắc! Chuyển sang câu tiếp theo nhé.</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setFocusIdx((p) => p + 1)}
                                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
                                  >
                                    Sang câu tiếp theo →
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })()
                      ) : (
                        visibleQuestions.map((q, idx) => (
                          <QuestionCard
                            key={q.id}
                            question={q}
                            index={idx}
                            isCompleted={completedIds.includes(q.id)}
                            showExpertLabels={showExpertLabels}
                            onRecordAttempt={handleRecordAttempt}
                          />
                        ))
                      )}
                    </div>
                  </>
                )}
              </section>
            </div>
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white mt-10">
          <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>Học Tốt 4 · Toán, Tiếng Việt (Kết nối tri thức) &amp; Tiếng Anh (Global Success)</span>
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className="inline-flex items-center gap-1.5 font-medium text-sky-700 hover:underline cursor-pointer"
            >
              <ScanLine className="w-3.5 h-3.5" />
              Quét phiếu bài tập của cô
            </button>
          </div>
        </footer>
      </div>

      {/* Quick Inline Profile Edit Modal */}
      {editingProfileInline && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveInlineProfile}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Chỉnh sửa hồ sơ học sinh</h3>
              <button
                type="button"
                onClick={() => setEditingProfileInline(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tên học sinh</label>
              <input
                type="text"
                required
                value={inlineName}
                onChange={(e) => setInlineName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tên trường</label>
              <textarea
                rows={2}
                required
                value={inlineSchool}
                onChange={(e) => setInlineSchool(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfileInline(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Lưu hồ sơ
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Parent & Teacher Corner Modal */}
      <ParentCornerModal
        isOpen={parentOpen}
        onClose={() => setParentOpen(false)}
        profile={profile}
        completedIds={completedIds}
        attempts={attempts}
        worksheets={worksheets}
        showExpertLabels={showExpertLabels}
        onUpdateExpertLabels={(val) => {
          setShowExpertLabels(val);
          localStorage.setItem('hoctot4_expert_mode', val ? 'true' : 'false');
        }}
        onUpdateProfile={handleUpdateProfile}
        onRenameWorksheet={handleRenameWorksheet}
        onDeleteWorksheet={handleDeleteWorksheet}
        onImportBackup={handleImportBackup}
        onOpenPrint={openPrintModal}
      />

      {/* Printable A4 Overlay + Actual Print-Only Document */}
      <PrintableWorksheetOverlay
        profile={profile}
        job={printJob}
        onToggleAnswerKey={() =>
          setPrintJob((prev) => (prev ? { ...prev, includeAnswerKey: !prev.includeAnswerKey } : null))
        }
        onClose={() => setPrintJob(null)}
      />

      {/* Device Transfer & Share Modal */}
      <DeviceTransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        profile={profile}
        completedIds={completedIds}
        attempts={attempts}
        worksheets={worksheets}
        onImportBackup={handleImportBackup}
      />

      {/* Quiz Arena 60s Modal */}
      <QuizArenaModal
        isOpen={quizArenaOpen}
        onClose={() => setQuizArenaOpen(false)}
        allMathLessons={ALL_MATH_LESSONS}
        allVietnameseLessons={ALL_VIETNAMESE_LESSONS}
        allEnglishLessons={ALL_ENGLISH_LESSONS}
        profile={profile}
        onAddStars={(stars) =>
          setProfile((p) => ({ ...p, stars: p.stars + stars }))
        }
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        onLogout={() => {
          signOut(auth).catch(() => {});
          setCurrentUser(null);
        }}
      />

      {/* Admin Panel Modal */}
      <AdminPanelModal
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        currentUser={currentUser}
      />

      {/* Leaderboard Modal */}
      <LeaderboardModal
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        currentUser={currentUser}
      />

      {/* Contest Manager Modal */}
      <ContestManagerModal
        isOpen={contestModalOpen}
        onClose={() => setContestModalOpen(false)}
        currentUser={currentUser}
        onOpenTestContest={(contest) => {
          setActiveContestToTake(contest);
        }}
        onPrintContest={(contest) => {
          openPrintModal(
            contest.title,
            `${contest.scopeLabel ? `${contest.scopeLabel} · ` : ''}Giáo viên: ${contest.teacherName}`,
            contest.questions
          );
        }}
      />

      {/* Interactive Online Contest Runner Modal */}
      <ContestTakeModal
        contest={activeContestToTake}
        currentUser={currentUser}
        onClose={() => setActiveContestToTake(null)}
        onSubmissionSaved={(_rec, starsEarned) => {
          setProfile((prev) => ({ ...prev, stars: prev.stars + starsEarned }));
          setCurrentUser((prev) =>
            prev ? { ...prev, stars: (prev.stars || 0) + starsEarned } : prev
          );
        }}
      />
    </div>
  );
}
