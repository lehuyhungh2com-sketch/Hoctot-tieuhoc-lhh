import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  Calculator,
  Check,
  Edit3,
  Flame,
  Gift,
  GraduationCap,
  Languages,
  Loader2,
  PenTool,
  Printer,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Star,
  Timer,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { ALL_ENGLISH_LESSONS, ALL_MATH_LESSONS, ALL_VIETNAMESE_LESSONS } from './data/curriculum';
import {
  AppBackupData,
  AttemptRecord,
  ContestItem,
  ContestSubmissionRecord,
  Difficulty,
  Question,
  ScannedWorksheet,
  Semester,
  StudentProfile,
  Subject,
  UserAccount,
} from './types';
import {
  getLevelInfo,
  loadAttempts,
  loadCompletedIds,
  loadExtraQuestions,
  loadProfile,
  saveAttempts,
  saveCompletedIds,
  saveExtraQuestions,
  saveProfile,
} from './utils/storage';
import { generateLocalCurriculumPractice } from './utils/extraPracticeFallback';
import {
  generateMoreAdvancedForLesson,
  getLessonAdvancedQuestions,
} from './utils/advancedLessonBank';
import { AdvancedPracticeModule } from './components/AdvancedPracticeModule';
import { QuestionCard } from './components/QuestionCard';
import { EnglishSpeakingStudio } from './components/EnglishSpeakingStudio';
import { WorksheetScannerTab } from './components/WorksheetScannerTab';
import { ParentTutoringWorksheetTab } from './components/ParentTutoringWorksheetTab';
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
import { StaffOverviewDashboard, StaffSection } from './components/StaffOverviewDashboard';
import {
  StudentAssignmentBanner,
  StudentNotificationBell,
} from './components/StudentAssignmentReminders';
import { StarRewardShopModal } from './components/StarRewardShopModal';
import { MistakeNotebookModal } from './components/MistakeNotebookModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import {
  isSoundEnabled,
  launchConfettiBurst,
  playVictoryFanfare,
  setSoundEnabled,
} from './utils/celebration';
import {
  StudentRewardState,
  getRewardItemById,
  loadStudentRewardState,
  saveStudentRewardState,
} from './utils/rewardShop';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db, testFirestoreConnection } from './firebase';
import { ADMIN_EMAIL } from './utils/authHelpers';
import { canStudentAccessContest } from './utils/contestHelpers';
import {
  fetchStudentCloudProgress,
  persistStudentLastLessonSelection,
  syncStudentActivityResult,
  syncStudentPracticeAttempt,
} from './utils/studentStatsSync';
import {
  findFirstUncompletedQuestionIndex,
  loadLocalLastLesson,
  resolveStudentResumeState,
  saveLocalLastLesson,
} from './utils/lastLesson';
import {
  loadAndSyncUserWorksheets,
  loadLocalWorksheetsForUser,
  saveLocalWorksheetsForUser,
  syncAllWorksheetsToCloud,
  syncDeleteWorksheetFromCloud,
  syncRenameWorksheetToCloud,
  syncSaveWorksheetToCloud,
} from './utils/worksheetSync';

type StudentTab = 'math' | 'vietnamese' | 'english' | 'contests' | 'exam' | 'scanner';
type CurriculumToolTab = 'math' | 'vietnamese' | 'english' | 'scanner' | 'exam';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(() => loadProfile());
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedIds());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [worksheets, setWorksheets] = useState<ScannedWorksheet[]>([]);
  const [extraQuestions, setExtraQuestions] = useState<Record<string, Question[]>>(() =>
    loadExtraQuestions()
  );

  const [generatingPractice, setGeneratingPractice] = useState(false);
  const [practiceBannerMsg, setPracticeBannerMsg] = useState<string | null>(null);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);

  // Role-specific navigation state
  const [studentTab, setStudentTab] = useState<StudentTab>('math');
  const lastSubjectTabRef = useRef<Subject>('math');
  if (studentTab === 'math' || studentTab === 'vietnamese' || studentTab === 'english') {
    lastSubjectTabRef.current = studentTab;
  }
  const [staffSection, setStaffSection] = useState<StaffSection>('overview');
  const [staffContestSubTab, setStaffContestSubTab] = useState<'classes' | 'students' | 'contests'>(
    'classes'
  );
  const [staffLeaderboardDefault, setStaffLeaderboardDefault] = useState<
    'students' | 'classes' | 'compare'
  >('students');
  const [staffCurriculumTab, setStaffCurriculumTab] = useState<CurriculumToolTab>('math');

  // Shared Curriculum Explorer state
  const [semester, setSemester] = useState<Semester>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [practiceViewMode, setPracticeViewMode] = useState<'focus' | 'list'>('focus');
  const [showExpertLabels, setShowExpertLabels] = useState<boolean>(() => {
    return localStorage.getItem('hoctot4_expert_mode') === 'true';
  });

  const [selectedMathWeekId, setSelectedMathWeekId] = useState<string>(ALL_MATH_LESSONS[0].id);
  const [selectedVnWeekId, setSelectedVnWeekId] = useState<string>(ALL_VIETNAMESE_LESSONS[0].id);
  const [selectedEngWeekId, setSelectedEngWeekId] = useState<string>(ALL_ENGLISH_LESSONS[0].id);
  const [lessonSearch, setLessonSearch] = useState('');
  const [focusIdx, setFocusIdx] = useState(0);
  const [resumeBannerTitle, setResumeBannerTitle] = useState<string | null>(null);
  const lessonListContainerRef = useRef<HTMLDivElement | null>(null);
  const completedIdsRef = useRef<string[]>(completedIds);
  completedIdsRef.current = completedIds;
  const worksheetsRef = useRef<ScannedWorksheet[]>(worksheets);
  worksheetsRef.current = worksheets;
  const lastWorksheetSyncAtRef = useRef<number>(0);
  const hydratedWorksheetsUidRef = useRef<string | null>(null);
  const activeHydrationUidRef = useRef<string | null>(null);

  // Quick inline profile edit modal (for local/parent adjustments)
  const [editingProfileInline, setEditingProfileInline] = useState(false);
  const [inlineName, setInlineName] = useState(profile.studentName);
  const [inlineSchool, setInlineSchool] = useState(profile.schoolName);

  // Modals
  const [parentOpen, setParentOpen] = useState(false);
  const [printJob, setPrintJob] = useState<PrintJob | null>(null);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [quizArenaOpen, setQuizArenaOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [rewardShopOpen, setRewardShopOpen] = useState(false);
  const [mistakeNotebookOpen, setMistakeNotebookOpen] = useState(false);
  const [activeContestToTake, setActiveContestToTake] = useState<ContestItem | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [rewardState, setRewardState] = useState<StudentRewardState>(() =>
    loadStudentRewardState('guest')
  );

  // Auth state
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Student assignment notifications (fetched once on student login + refreshed on submission)
  const [studentContests, setStudentContests] = useState<ContestItem[]>([]);
  const [studentSubmissions, setStudentSubmissions] = useState<ContestSubmissionRecord[]>([]);

  const isStaff = currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  const isAdmin = currentUser?.role === 'admin';
  const isStudent = currentUser?.role === 'student';

  // Fetch assigned contests & own submissions for student homework reminders
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') {
      setStudentContests([]);
      setStudentSubmissions([]);
      return;
    }
    let active = true;
    const loadStudentAssignments = async () => {
      try {
        const [contestSnap, subSnap] = await Promise.all([
          getDocs(query(collection(db, 'contests'), limit(50))),
          getDocs(
            query(
              collection(db, 'contest_submissions'),
              where('userId', '==', currentUser.uid),
              limit(100)
            )
          ),
        ]);
        if (!active) return;

        const accessible: ContestItem[] = [];
        contestSnap.forEach((d) => {
          const item = { id: d.id, ...(d.data() as Omit<ContestItem, 'id'>) };
          if (canStudentAccessContest(item, currentUser)) {
            accessible.push(item);
          }
        });
        accessible.sort((a, b) =>
          (b.createdAt || b.startDate || '').localeCompare(a.createdAt || a.startDate || '')
        );
        setStudentContests(accessible);

        const subs: ContestSubmissionRecord[] = [];
        subSnap.forEach((d) => {
          subs.push({ id: d.id, ...(d.data() as Omit<ContestSubmissionRecord, 'id'>) });
        });
        setStudentSubmissions(subs);
      } catch {
        // Non-blocking: students can still open Bài cô giao directly
      }
    };
    loadStudentAssignments();
    return () => {
      active = false;
    };
  }, [currentUser?.uid, currentUser?.role, currentUser?.classId]);

  const studentReminderSummary = useMemo(() => {
    const subByContest = new Map<string, ContestSubmissionRecord>();
    studentSubmissions.forEach((s) => {
      const existing = subByContest.get(s.contestId);
      if (
        !existing ||
        s.score / Math.max(1, s.total) > existing.score / Math.max(1, existing.total)
      ) {
        subByContest.set(s.contestId, s);
      }
    });

    const pendingContests: ContestItem[] = [];
    const completedContests: { contest: ContestItem; bestSubmission: ContestSubmissionRecord }[] =
      [];

    studentContests.forEach((c) => {
      const best = subByContest.get(c.id);
      if (best) {
        completedContests.push({ contest: c, bestSubmission: best });
      } else if (!c.isLocked) {
        pendingContests.push(c);
      }
    });

    return { pendingContests, completedContests };
  }, [studentContests, studentSubmissions]);

  const allQuestionsById = useMemo(() => {
    const map = new Map<string, Question>();
    const pushLessons = (lessons: typeof ALL_MATH_LESSONS) => {
      for (const lesson of lessons) {
        for (const q of lesson.questions) {
          map.set(q.id, q);
        }
        for (const aq of getLessonAdvancedQuestions(lesson)) {
          if (!map.has(aq.id)) {
            map.set(aq.id, aq);
          }
        }
      }
    };
    pushLessons(ALL_MATH_LESSONS);
    pushLessons(ALL_VIETNAMESE_LESSONS);
    pushLessons(ALL_ENGLISH_LESSONS);
    for (const ws of worksheets) {
      for (const q of ws.questions) {
        map.set(q.id, q);
      }
    }
    Object.values(extraQuestions).forEach((qs) => {
      for (const q of qs) {
        map.set(q.id, q);
      }
    });
    return map;
  }, [worksheets, extraQuestions]);

  const unresolvedMistakeCount = useMemo(() => {
    const latestWrong = new Map<string, string>();
    const latestRight = new Map<string, string>();
    for (const att of attempts) {
      if (!att.questionId || att.source === 'mock_exam' || att.source === 'contest') continue;
      if (!att.isCorrect) {
        const cur = latestWrong.get(att.questionId);
        if (!cur || att.timestamp > cur) latestWrong.set(att.questionId, att.timestamp);
      } else {
        const cur = latestRight.get(att.questionId);
        if (!cur || att.timestamp > cur) latestRight.set(att.questionId, att.timestamp);
      }
    }
    let count = 0;
    latestWrong.forEach((wrongTs, qId) => {
      const rightTs = latestRight.get(qId);
      if ((!rightTs || rightTs < wrongTs) && !completedIds.includes(qId)) {
        count += 1;
      }
    });
    return count;
  }, [attempts, completedIds]);

  // Startup Firestore connectivity test
  useEffect(() => {
    testFirestoreConnection().catch(() => {});
  }, []);

  // Hydrate authenticated user + student cloud progress from Firestore
  const hydrateUserSession = async (loadedUser: UserAccount) => {
    setCurrentUser(loadedUser);
    setRewardState(loadStudentRewardState(loadedUser.uid));
    setProfile((p) => ({
      ...p,
      studentName: loadedUser.name,
      schoolName: loadedUser.schoolName,
      stars: loadedUser.stars || 0,
      competitionPoints: loadedUser.competitionPoints || 0,
      streakDays: loadedUser.streakDays || 1,
      lastActiveDate: loadedUser.lastActiveDate || p.lastActiveDate,
    }));

    // Load per-user local cache immediately (without marking hydrated for empty arrays),
    // then sync & merge across Server API + Firestore so any device sees all worksheets.
    if (activeHydrationUidRef.current !== loadedUser.uid) {
      activeHydrationUidRef.current = loadedUser.uid;
      hydratedWorksheetsUidRef.current = null;
      const localCached = loadLocalWorksheetsForUser(loadedUser.uid);
      if (localCached.length > 0) {
        worksheetsRef.current = localCached;
        setWorksheets(localCached);
      }
      loadAndSyncUserWorksheets(loadedUser.uid, loadedUser.tutoringWorksheets)
        .then((syncedWs) => {
          hydratedWorksheetsUidRef.current = loadedUser.uid;
          worksheetsRef.current = syncedWs;
          setWorksheets(syncedWs);
          lastWorksheetSyncAtRef.current = Date.now();
        })
        .catch(() => {
          hydratedWorksheetsUidRef.current = loadedUser.uid;
        });
    }

    if (loadedUser.role === 'student') {
      const cloud = await fetchStudentCloudProgress(loadedUser.uid);
      const mergedDone = Array.from(
        new Set([
          ...(loadedUser.completedQuestionIds || []),
          ...cloud.completedIds,
        ])
      );
      completedIdsRef.current = mergedDone;
      if (mergedDone.length > 0) {
        setCompletedIds(mergedDone);
      } else {
        setCompletedIds([]);
      }
      const effectiveAttempts = cloud.attempts.length > 0 ? cloud.attempts : attempts;
      if (cloud.attempts.length > 0) {
        setAttempts(cloud.attempts);
      }

      // Auto-resume straight to the student's most recent subject & lesson
      const localMem = loadLocalLastLesson(loadedUser.uid);
      const resumed = resolveStudentResumeState({
        user: loadedUser,
        localMemory: localMem,
        attempts: effectiveAttempts,
        completedIds: mergedDone,
        allMath: ALL_MATH_LESSONS,
        allVietnamese: ALL_VIETNAMESE_LESSONS,
        allEnglish: ALL_ENGLISH_LESSONS,
      });

      setSemester('all');
      setLessonSearch('');
      setSelectedMathWeekId(resumed.mathLessonId);
      setSelectedVnWeekId(resumed.vietnameseLessonId);
      setSelectedEngWeekId(resumed.englishLessonId);
      setStudentTab(resumed.activeSubject);
      setResumeBannerTitle(resumed.wasResumed ? resumed.resumedLessonTitle : null);
    } else {
      setResumeBannerTitle(null);
      setStaffSection('overview');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        activeHydrationUidRef.current = null;
        hydratedWorksheetsUidRef.current = null;
        setCurrentUser(null);
        setWorksheets([]);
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
            await hydrateUserSession(loadedUser);
          }
        } else if (isOwnerAdmin) {
          const adminProfile: UserAccount = {
            uid: fbUser.uid,
            name: fbUser.displayName || 'Quản trị viên (Admin)',
            email: ADMIN_EMAIL,
            role: 'admin',
            schoolName: 'Quản trị Học Tốt 4',
            stars: 0,
            competitionPoints: 0,
            streakDays: 1,
          };
          await hydrateUserSession(adminProfile);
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

  const activeCurriculumTab: CurriculumToolTab = isStaff
    ? staffCurriculumTab
    : studentTab === 'contests'
      ? 'math'
      : studentTab;

  useEffect(() => {
    if (isStudent) {
      saveProfile(profile);
    }
  }, [profile, isStudent]);

  useEffect(() => {
    if (isStudent) {
      saveCompletedIds(completedIds);
    }
  }, [completedIds, isStudent]);

  useEffect(() => {
    if (isStudent) {
      saveAttempts(attempts);
    }
  }, [attempts, isStudent]);

  useEffect(() => {
    if (currentUser?.uid && hydratedWorksheetsUidRef.current === currentUser.uid) {
      saveLocalWorksheetsForUser(currentUser.uid, worksheets);
    }
  }, [worksheets, currentUser?.uid]);

  // Refresh worksheets from Cloud / Server when opening worksheet tabs or returning to browser tab
  useEffect(() => {
    const uid = currentUser?.uid;
    if (!uid) return;
    const isViewingWorksheetArea =
      activeCurriculumTab === 'scanner' ||
      (isStaff && (staffSection === 'classes' || staffSection === 'contests'));

    const triggerSyncIfStale = (minIntervalMs: number) => {
      if (Date.now() - lastWorksheetSyncAtRef.current < minIntervalMs) return;
      lastWorksheetSyncAtRef.current = Date.now();
      loadAndSyncUserWorksheets(uid)
        .then((synced) => {
          hydratedWorksheetsUidRef.current = uid;
          worksheetsRef.current = synced;
          setWorksheets(synced);
        })
        .catch(() => {});
    };

    if (isViewingWorksheetArea) {
      triggerSyncIfStale(5_000);
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      triggerSyncIfStale(10_000);
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [activeCurriculumTab, staffSection, isStaff, currentUser?.uid]);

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
    activeCurriculumTab === 'math'
      ? filteredMathLessons
      : activeCurriculumTab === 'vietnamese'
        ? filteredVietnameseLessons
        : filteredEnglishLessons;

  const activeWeekId =
    activeCurriculumTab === 'math'
      ? selectedMathWeekId
      : activeCurriculumTab === 'vietnamese'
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
      return (
        matchTitle || matchTopic || matchTheme || matchNum || matchPage || matchWeek || matchPpct
      );
    });
  }, [activeLessons, lessonSearch]);

  const currentLesson =
    activeLessons.find((l) => l.id === activeWeekId) || activeLessons[0] || null;

  const currentLessonAdvancedQuestions = useMemo(() => {
    if (!currentLesson) return [];
    const baseAdv = getLessonAdvancedQuestions(currentLesson);
    const extraAdv = (extraQuestions[currentLesson.id] || []).filter(
      (q) => q.level === 'advanced'
    );
    const seenIds = new Set(baseAdv.map((q) => q.id));
    return [...baseAdv, ...extraAdv.filter((q) => !seenIds.has(q.id))];
  }, [currentLesson, extraQuestions]);

  const allCurrentLessonQuestions = useMemo(() => {
    if (!currentLesson) return [];
    const base = currentLesson.questions;
    const extras = extraQuestions[currentLesson.id] || [];
    const combined: Question[] = [];
    const seenIds = new Set<string>();
    for (const q of [...base, ...currentLessonAdvancedQuestions, ...extras]) {
      if (seenIds.has(q.id)) continue;
      seenIds.add(q.id);
      combined.push(q);
    }
    return combined;
  }, [currentLesson, currentLessonAdvancedQuestions, extraQuestions]);

  const visibleQuestions = useMemo(() => {
    if (!currentLesson) return [];
    if (difficultyFilter === 'advanced') return currentLessonAdvancedQuestions;
    if (difficultyFilter === 'basic') {
      return allCurrentLessonQuestions.filter((q) => q.level === 'basic');
    }
    return allCurrentLessonQuestions;
  }, [currentLesson, allCurrentLessonQuestions, currentLessonAdvancedQuestions, difficultyFilter]);

  // Jump straight to the first uncompleted question when switching lessons or logging in
  useEffect(() => {
    if (!currentLesson) {
      setFocusIdx(0);
      return;
    }
    if (isStudent) {
      setFocusIdx(findFirstUncompletedQuestionIndex(visibleQuestions, completedIdsRef.current));
    } else {
      setFocusIdx(0);
    }
  }, [currentLesson?.id, activeCurriculumTab, practiceViewMode, currentUser?.uid, isStudent]);

  // Auto-scroll the left sidebar lesson list container so the active/resumed lesson is immediately visible
  useEffect(() => {
    if (!currentLesson) return;
    const timer = window.setTimeout(() => {
      const container = lessonListContainerRef.current;
      if (!container) return;
      const targetEl = container.querySelector<HTMLElement>(
        `[data-lesson-id="${CSS.escape(currentLesson.id)}"]`
      );
      if (!targetEl) return;
      const containerRect = container.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const relativeTop = targetRect.top - containerRect.top + container.scrollTop;
      const desiredScrollTop = Math.max(
        0,
        relativeTop - container.clientHeight / 2 + targetEl.clientHeight / 2
      );
      container.scrollTo({ top: desiredScrollTop, behavior: 'smooth' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [currentLesson?.id, activeCurriculumTab, studentTab, semester]);

  const handleGenerateExtraPractice = async (
    targetDifficulty: 'all' | 'basic' | 'advanced' = 'all'
  ) => {
    if (!currentLesson || generatingPractice) return;
    setGeneratingPractice(true);
    setPracticeBannerMsg(null);

    // For students (or advanced local mode): use instant deterministic topic-matched generator (0 Gemini API quota burn)
    if (!isStaff) {
      const localQuestions =
        targetDifficulty === 'advanced'
          ? generateMoreAdvancedForLesson(currentLesson, Date.now())
          : generateLocalCurriculumPractice(currentLesson, targetDifficulty);
      setExtraQuestions((prev) => ({
        ...prev,
        [currentLesson.id]: [...(prev[currentLesson.id] || []), ...localQuestions],
      }));
      setPracticeBannerMsg(
        targetDifficulty === 'advanced'
          ? `Đã bổ sung ${localQuestions.length} thử thách nâng cao mới cho ${currentLesson.title}.`
          : `Đã bổ sung nhanh ${localQuestions.length} câu hỏi luyện tập mới cho ${currentLesson.title}.`
      );
      setGeneratingPractice(false);
      return;
    }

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
          newQuestions = data.questions.map((q: Question) =>
            targetDifficulty === 'advanced' ? { ...q, level: 'advanced' as const } : q
          );
        }
      }

      if (newQuestions.length === 0) {
        newQuestions =
          targetDifficulty === 'advanced'
            ? generateMoreAdvancedForLesson(currentLesson, Date.now())
            : generateLocalCurriculumPractice(currentLesson, targetDifficulty);
      }

      setExtraQuestions((prev) => ({
        ...prev,
        [currentLesson.id]: [...(prev[currentLesson.id] || []), ...newQuestions],
      }));

      setPracticeBannerMsg(
        targetDifficulty === 'advanced'
          ? `Đã bổ sung ${newQuestions.length} thử thách nâng cao mới cho ${currentLesson.title}.`
          : `Đã bổ sung thêm ${newQuestions.length} câu hỏi luyện tập mới cho ${currentLesson.title}.`
      );
    } catch {
      const fallbackQuestions =
        targetDifficulty === 'advanced'
          ? generateMoreAdvancedForLesson(currentLesson, Date.now())
          : generateLocalCurriculumPractice(currentLesson, targetDifficulty);
      setExtraQuestions((prev) => ({
        ...prev,
        [currentLesson.id]: [...(prev[currentLesson.id] || []), ...fallbackQuestions],
      }));
      setPracticeBannerMsg(
        targetDifficulty === 'advanced'
          ? `Đã bổ sung ${fallbackQuestions.length} thử thách nâng cao mới cho ${currentLesson.title}.`
          : `Đã bổ sung thêm ${fallbackQuestions.length} câu hỏi luyện tập cho ${currentLesson.title}.`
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
    setPracticeBannerMsg('Đã đặt lại về bộ câu hỏi chuẩn ban đầu của bài học.');
  };

  const handleSelectWeek = (id: string) => {
    setResumeBannerTitle(null);
    setPracticeBannerMsg(null);
    let subjectToSave: Subject | null = null;
    if (activeCurriculumTab === 'math') {
      setSelectedMathWeekId(id);
      subjectToSave = 'math';
    } else if (activeCurriculumTab === 'vietnamese') {
      setSelectedVnWeekId(id);
      subjectToSave = 'vietnamese';
    } else if (activeCurriculumTab === 'english') {
      setSelectedEngWeekId(id);
      subjectToSave = 'english';
    }
    if (isStudent && currentUser?.uid && subjectToSave) {
      saveLocalLastLesson(currentUser.uid, subjectToSave, id);
      persistStudentLastLessonSelection(currentUser.uid, subjectToSave, id);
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
    const pointsEarned = (isCorrect ? 10 : 2) + (starsEarned || 0) * 2;
    const record: AttemptRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      questionId: question.id,
      subject: question.subject,
      topic: question.topic,
      lessonId: currentLesson?.id,
      lessonTitle: currentLesson?.title,
      source: 'practice',
      prompt: question.prompt,
      studentAnswer,
      expectedAnswer: question.answer,
      isCorrect,
      starsEarned,
      pointsEarned,
      usedHint,
      timestamp: new Date().toISOString(),
    };

    // Staff preview mode: allow testing locally without polluting student competition database
    if (!currentUser || currentUser.role !== 'student') {
      return;
    }

    setAttempts((prev) => [record, ...prev]);

    const nextCompletedIds =
      isCorrect && !completedIds.includes(question.id)
        ? [...completedIds, question.id]
        : completedIds;
    if (isCorrect && !completedIds.includes(question.id)) {
      setCompletedIds(nextCompletedIds);
    }

    const prevLevel = getLevelInfo(profile.stars).level;
    const nextStars = profile.stars + (isCorrect ? starsEarned : 0);
    if (getLevelInfo(nextStars).level > prevLevel) {
      playVictoryFanfare();
      launchConfettiBurst(75);
    }

    setProfile((prev) => ({
      ...prev,
      stars: prev.stars + (isCorrect ? starsEarned : 0),
      competitionPoints: (prev.competitionPoints || 0) + pointsEarned,
    }));
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            stars: (prev.stars || 0) + (isCorrect ? starsEarned : 0),
            competitionPoints: (prev.competitionPoints || 0) + pointsEarned,
          }
        : prev
    );

    const isCurriculumLessonAttempt =
      activeCurriculumTab === 'math' ||
      activeCurriculumTab === 'vietnamese' ||
      activeCurriculumTab === 'english';

    if (isCurriculumLessonAttempt && currentLesson) {
      saveLocalLastLesson(currentUser.uid, currentLesson.subject, currentLesson.id);
    }

    const completedInLesson =
      isCurriculumLessonAttempt && currentLesson
        ? allCurrentLessonQuestions
            .filter((q) => nextCompletedIds.includes(q.id))
            .map((q) => q.id)
        : [];

    syncStudentPracticeAttempt({
      user: currentUser,
      record,
      lessonId: isCurriculumLessonAttempt ? currentLesson?.id : undefined,
      lessonTitle: isCurriculumLessonAttempt ? currentLesson?.title : undefined,
      totalQuestionsInLesson: isCurriculumLessonAttempt
        ? allCurrentLessonQuestions.length
        : undefined,
      updatedCompletedInLesson: completedInLesson,
    }).then((res) => {
      if (!res.ok) {
        setSyncWarning(
          'Không thể lưu điểm thi đua lên Firestore (kiểm tra quyền truy cập Firestore Rules). Dữ liệu vẫn được giữ trên máy.'
        );
      } else {
        setSyncWarning(null);
      }
    });
  };

  const handleCompleteMockExam = (summary: {
    subject: Subject;
    milestoneId: string;
    title: string;
    correctCount: number;
    total: number;
    score10: number;
    starsEarned: number;
  }) => {
    if (!currentUser || currentUser.role !== 'student') return;
    syncStudentActivityResult({
      user: currentUser,
      source: 'mock_exam',
      subject: summary.subject,
      title: summary.title,
      lessonId: summary.milestoneId,
      score: summary.correctCount,
      total: summary.total,
      starsEarned: summary.starsEarned,
    }).then((res) => {
      if (res.pointsEarned > 0) {
        setProfile((prev) => ({
          ...prev,
          competitionPoints: (prev.competitionPoints || 0) + res.pointsEarned,
        }));
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                stars: (prev.stars || 0) + summary.starsEarned,
                competitionPoints: (prev.competitionPoints || 0) + res.pointsEarned,
              }
            : prev
        );
      }
      if (!res.ok) {
        setSyncWarning('Không thể đồng bộ kết quả Thi thử lên Firestore.');
      }
    });
  };

  const handleCompleteArenaSession = (summary: {
    subject: Subject;
    correctCount: number;
    totalAnswered: number;
    starsEarned: number;
  }) => {
    if (!currentUser || currentUser.role !== 'student') return;
    const subjectLabel =
      summary.subject === 'math'
        ? 'Toán lớp 4'
        : summary.subject === 'vietnamese'
          ? 'Tiếng Việt 4'
          : 'Tiếng Anh 4';
    syncStudentActivityResult({
      user: currentUser,
      source: 'arena_60s',
      subject: summary.subject,
      title: `Đấu trường 60 giây · ${subjectLabel}`,
      lessonId: `arena-${summary.subject}`,
      score: summary.correctCount,
      total: summary.totalAnswered,
      starsEarned: summary.starsEarned,
    }).then((res) => {
      if (res.pointsEarned > 0) {
        setProfile((prev) => ({
          ...prev,
          competitionPoints: (prev.competitionPoints || 0) + res.pointsEarned,
        }));
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                stars: (prev.stars || 0) + summary.starsEarned,
                competitionPoints: (prev.competitionPoints || 0) + res.pointsEarned,
              }
            : prev
        );
      }
      if (!res.ok) {
        setSyncWarning('Không thể đồng bộ điểm Đấu trường 60s lên Firestore.');
      }
    });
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

  const handleSaveWorksheet = async (ws: ScannedWorksheet): Promise<boolean> => {
    const nextList = [ws, ...worksheetsRef.current.filter((w) => w.id !== ws.id)];
    worksheetsRef.current = nextList;
    setWorksheets(nextList);
    if (!currentUser?.uid) return false;
    hydratedWorksheetsUidRef.current = currentUser.uid;
    const res = await syncSaveWorksheetToCloud(currentUser.uid, ws, nextList);
    if (!res.ok) {
      setSyncWarning(
        'Phiếu đã lưu trên máy này nhưng chưa đồng bộ được lên đám mây. Hãy kiểm tra mạng hoặc bấm Đồng bộ lại.'
      );
      return false;
    }
    setSyncWarning(null);
    lastWorksheetSyncAtRef.current = Date.now();
    return true;
  };

  const handleRenameWorksheet = (id: string, newTitle: string) => {
    const nextList = worksheetsRef.current.map((w) => (w.id === id ? { ...w, title: newTitle } : w));
    worksheetsRef.current = nextList;
    setWorksheets(nextList);
    if (currentUser?.uid) {
      syncRenameWorksheetToCloud(currentUser.uid, id, newTitle, nextList).then((res) => {
        if (res.ok) lastWorksheetSyncAtRef.current = Date.now();
      });
    }
  };

  const handleDeleteWorksheet = (id: string) => {
    const nextList = worksheetsRef.current.filter((w) => w.id !== id);
    worksheetsRef.current = nextList;
    setWorksheets(nextList);
    if (currentUser?.uid) {
      syncDeleteWorksheetFromCloud(currentUser.uid, id, nextList).then((res) => {
        if (res.ok) lastWorksheetSyncAtRef.current = Date.now();
      });
    }
  };

  const handleRefreshWorksheetsFromCloud = async () => {
    if (!currentUser?.uid) return;
    const synced = await loadAndSyncUserWorksheets(currentUser.uid);
    worksheetsRef.current = synced;
    setWorksheets(synced);
    lastWorksheetSyncAtRef.current = Date.now();
  };

  const handleImportBackup = (data: AppBackupData) => {
    setProfile(data.profile);
    setCompletedIds(data.completedQuestionIds);
    setAttempts(data.attempts);
    worksheetsRef.current = data.worksheets;
    setWorksheets(data.worksheets);
    if (currentUser?.uid && data.worksheets.length > 0) {
      syncAllWorksheetsToCloud(currentUser.uid, data.worksheets).catch(() => {});
    }
  };

  const openPrintModal = (title: string, subtitle: string, questions: Question[]) => {
    setPrintJob({
      title,
      subtitle,
      questions,
      includeAnswerKey: false,
    });
  };

  const handleStaffNavigate = (
    section: StaffSection,
    subHint?: 'classes' | 'students' | 'contests' | 'compare'
  ) => {
    setStaffSection(section);
    if (section === 'classes') {
      setStaffContestSubTab(subHint === 'students' ? 'students' : 'classes');
    } else if (section === 'contests') {
      setStaffContestSubTab('contests');
    } else if (section === 'leaderboard') {
      setStaffLeaderboardDefault(subHint === 'compare' ? 'compare' : 'students');
    }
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
          hydrateUserSession(u);
        }}
      />
    );
  }

  // Reusable Curriculum & Practice Workspace (rendered for Students directly, and for Staff inside "Kho bài giảng")
  const renderCurriculumWorkspace = (previewMode: boolean) => {
    if (activeCurriculumTab === 'exam') {
      return (
        <MockExamTab
          allMathLessons={ALL_MATH_LESSONS}
          allVietnameseLessons={ALL_VIETNAMESE_LESSONS}
          allEnglishLessons={ALL_ENGLISH_LESSONS}
          profile={profile}
          onAddStars={(stars) => {
            if (!previewMode) {
              setProfile((p) => ({ ...p, stars: p.stars + stars }));
            }
          }}
          onCompleteMockExam={previewMode ? undefined : handleCompleteMockExam}
          onOpenPrintJob={openPrintModal}
        />
      );
    }

    if (activeCurriculumTab === 'scanner') {
      if (!previewMode) {
        return (
          <ParentTutoringWorksheetTab
            worksheets={worksheets}
            completedIds={completedIds}
            onSaveWorksheet={handleSaveWorksheet}
            onRenameWorksheet={handleRenameWorksheet}
            onDeleteWorksheet={handleDeleteWorksheet}
            onRefreshFromCloud={handleRefreshWorksheetsFromCloud}
            onRecordAttempt={handleRecordAttempt}
            onOpenPrint={openPrintModal}
            onBackToLessons={() => setStudentTab(lastSubjectTabRef.current)}
          />
        );
      }
      return (
        <WorksheetScannerTab
          worksheets={worksheets}
          completedIds={completedIds}
          currentUser={currentUser}
          onSaveWorksheet={handleSaveWorksheet}
          onDeleteWorksheet={handleDeleteWorksheet}
          onRefreshFromCloud={handleRefreshWorksheetsFromCloud}
          onRecordAttempt={handleRecordAttempt}
          onOpenPrint={openPrintModal}
        />
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Filters & Lesson List */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              {activeCurriculumTab === 'math' ? (
                <Calculator className="w-5 h-5 text-sky-600" />
              ) : activeCurriculumTab === 'vietnamese' ? (
                <PenTool className="w-5 h-5 text-emerald-600" />
              ) : (
                <Languages className="w-5 h-5 text-sky-600" />
              )}
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {activeCurriculumTab === 'math'
                    ? 'Toán lớp 4 (Kết nối tri thức)'
                    : activeCurriculumTab === 'vietnamese'
                      ? 'Tiếng Việt 4 (Kết nối tri thức)'
                      : 'Tiếng Anh 4 (Global Success)'}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeCurriculumTab === 'math'
                    ? 'Theo PPCT chuẩn: 73 bài + KT cuối năm (175 tiết / 35 tuần)'
                    : activeCurriculumTab === 'vietnamese'
                      ? 'Chương trình cả năm · 35 tuần (Tập 1 & Tập 2)'
                      : 'Chương trình cả năm · 20 Units Global Success'}
                </p>
              </div>
            </div>

            {activeCurriculumTab === 'math' && (
              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-2.5 text-xs text-sky-900 flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Chuẩn Phân phối chương trình Toán 4</p>
                  <p className="text-[11px] text-sky-800 leading-relaxed">
                    HK I: <strong>Bài 1–37 (90 tiết / 18 tuần)</strong> · HK II:{' '}
                    <strong>Bài 38–73 &amp; KT cuối năm (85 tiết / 17 tuần)</strong>, 5 tiết/tuần.
                  </p>
                </div>
              </div>
            )}

            {activeCurriculumTab === 'vietnamese' && (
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

            {/* Search box */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={lessonSearch}
                onChange={(e) => setLessonSearch(e.target.value)}
                placeholder={
                  activeCurriculumTab === 'math'
                    ? 'Tìm bài: ví dụ "Bài 38", "Tuần 19", "Phân số"...'
                    : activeCurriculumTab === 'vietnamese'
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
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Lọc theo học kỳ
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
                {[
                  { id: 'all' as const, label: 'Cả năm' },
                  {
                    id: 'hk1' as const,
                    label:
                      activeCurriculumTab === 'math'
                        ? 'HK I (90 tiết)'
                        : activeCurriculumTab === 'vietnamese'
                          ? 'HK I (T1–18)'
                          : 'HK I (U1–10)',
                  },
                  {
                    id: 'hk2' as const,
                    label:
                      activeCurriculumTab === 'math'
                        ? 'HK II (85 tiết)'
                        : activeCurriculumTab === 'vietnamese'
                          ? 'HK II (T19–35)'
                          : 'HK II (U11–20)',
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

            {/* Difficulty Filter */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Mức độ bài tập
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'all' as const, label: 'Tất cả bài tập trong bài' },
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

          {/* Lesson List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-bold text-slate-700">
                Danh sách bài học ({searchedLessons.length} bài)
              </span>
              <BookOpen className="w-4 h-4 text-slate-400" />
            </div>
            <div
              ref={lessonListContainerRef}
              className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1"
            >
              {searchedLessons.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Không tìm thấy bài học nào phù hợp với &ldquo;{lessonSearch}&rdquo;
                </p>
              ) : (
                searchedLessons.map((lesson) => {
                  const isCurrent = currentLesson?.id === lesson.id;
                  const extras = extraQuestions[lesson.id] || [];
                  const advList = getLessonAdvancedQuestions(lesson);
                  const seenLessonQ = new Set<string>();
                  const allLessonQuestions: Question[] = [];
                  for (const q of [...lesson.questions, ...advList, ...extras]) {
                    if (seenLessonQ.has(q.id)) continue;
                    seenLessonQ.add(q.id);
                    allLessonQuestions.push(q);
                  }
                  const doneCount = allLessonQuestions.filter((q) =>
                    completedIds.includes(q.id)
                  ).length;
                  const totalCount = allLessonQuestions.length;
                  const isAllDone = doneCount === totalCount && totalCount > 0;

                  return (
                    <button
                      key={lesson.id}
                      data-lesson-id={lesson.id}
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
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-semibold text-slate-500">
                            {lesson.lessonNumber && (
                              <span className="text-sky-700 font-bold">
                                Bài {lesson.lessonNumber}
                              </span>
                            )}
                            {lesson.periods && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-700 font-bold">
                                  {lesson.periods} tiết
                                </span>
                              </>
                            )}
                            {lesson.page && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-700">Tr.{lesson.page}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>
                              Tuần{' '}
                              {lesson.weekEnd ? `${lesson.week}–${lesson.weekEnd}` : lesson.week}
                            </span>
                          </div>
                          <span className="text-sm font-bold leading-snug block line-clamp-1">
                            {lesson.title}
                          </span>
                        </div>
                        {!previewMode && (
                          <span
                            className={`text-xs font-mono tabular-nums font-semibold shrink-0 pt-0.5 ${
                              isAllDone ? 'text-emerald-700 font-bold' : 'text-slate-500'
                            }`}
                          >
                            {doneCount}/{totalCount}
                          </span>
                        )}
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

        {/* Right Column: Selected Lesson & Questions */}
        <section className="lg:col-span-8 space-y-5">
          {currentLesson && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
                      <span className="font-semibold text-slate-700">
                        {currentLesson.semester === 'hk1' ? 'Học kỳ I' : 'Học kỳ II'}
                      </span>
                      {currentLesson.lessonNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-sky-700">
                            Bài {currentLesson.lessonNumber}
                          </span>
                        </>
                      )}
                      {currentLesson.periods && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-emerald-700">
                            {currentLesson.periods} tiết
                            {currentLesson.ppctRange ? ` (${currentLesson.ppctRange} PPCT)` : ''}
                          </span>
                        </>
                      )}
                      {currentLesson.page && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-amber-700">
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
                      <span className="font-semibold text-sky-700 font-mono tabular-nums">
                        {allCurrentLessonQuestions.length} câu hỏi
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                      {currentLesson.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">{currentLesson.summary}</p>
                    {currentLesson.periodDetails && currentLesson.periodDetails.length > 0 && (
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-xs font-bold text-slate-600 mb-1.5">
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

                  {/* Action Buttons (hidden in Advanced mode since AdvancedPracticeModule renders dedicated controls) */}
                  {difficultyFilter !== 'advanced' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleGenerateExtraPractice('all')}
                        disabled={generatingPractice}
                        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {generatingPractice ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 text-amber-300" />
                        )}
                        <span>
                          {generatingPractice ? 'Đang soạn thêm...' : '+3 bài luyện thêm'}
                        </span>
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
                      >
                        <Printer className="w-4 h-4 text-slate-600" />
                        <span>In phiếu A4</span>
                      </button>

                      {(extraQuestions[currentLesson.id]?.length ?? 0) > 0 && (
                        <button
                          type="button"
                          onClick={handleResetWeekQuestions}
                          className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Đặt lại</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Question Navigator Bar */}
                {difficultyFilter !== 'advanced' && (
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-500 mr-1 shrink-0">
                        Chuyển nhanh:
                      </span>
                      {visibleQuestions.map((q, idx) => {
                        const isDone = !previewMode && completedIds.includes(q.id);
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              if (practiceViewMode === 'focus') {
                                setFocusIdx(idx);
                              } else {
                                document
                                  .getElementById(`q-${q.id}`)
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              }
                            }}
                            className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : q.level === 'advanced'
                                  ? 'bg-amber-50 text-amber-900 border border-amber-300'
                                  : 'bg-slate-100 text-slate-700 hover:bg-sky-100 hover:text-sky-800'
                            }`}
                          >
                            <span>Câu {idx + 1}</span>
                            {isDone ? (
                              <Check className="w-3 h-3 text-emerald-700" />
                            ) : q.level === 'advanced' ? (
                              <span className="text-amber-500 text-[10px]">★</span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>

                    {!previewMode && (
                      <div className="text-xs text-slate-600 shrink-0 font-medium">
                        Tiến độ:{' '}
                        <span className="font-bold font-mono tabular-nums text-sky-700">
                          {visibleQuestions.filter((q) => completedIds.includes(q.id)).length}/
                          {visibleQuestions.length}
                        </span>{' '}
                        câu (
                        {visibleQuestions.length > 0
                          ? Math.round(
                              (visibleQuestions.filter((q) => completedIds.includes(q.id)).length /
                                visibleQuestions.length) *
                                100
                            )
                          : 0}
                        %)
                      </div>
                    )}
                  </div>
                )}

                {!previewMode && resumeBannerTitle && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookMarked className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Chào mừng con quay lại! Hệ thống đã tự động mở tiếp bài gần nhất:{' '}
                        <strong>{resumeBannerTitle}</strong>.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setResumeBannerTitle(null)}
                      className="text-emerald-700 hover:text-emerald-950 p-1 cursor-pointer shrink-0"
                      title="Đóng thông báo"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {difficultyFilter !== 'advanced' && practiceBannerMsg && (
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

              {/* Grade 4 English Free Listening & Speaking Studio (Web Speech API, 0 API cost) */}
              {currentLesson.subject === 'english' && (
                <EnglishSpeakingStudio lesson={currentLesson} />
              )}

              {/* Lesson Module Switcher: Standard Practice vs. Dedicated Advanced Module */}
              <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="grid grid-cols-3 gap-1.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setDifficultyFilter('all')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      difficultyFilter === 'all'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Tất cả ({allCurrentLessonQuestions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficultyFilter('basic')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      difficultyFilter === 'basic'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Cơ bản ({allCurrentLessonQuestions.filter((q) => q.level === 'basic').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficultyFilter('advanced')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                      difficultyFilter === 'advanced'
                        ? 'bg-amber-600 text-white'
                        : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Bài tập nâng cao ({currentLessonAdvancedQuestions.length})
                    </span>
                  </button>
                </div>

                {!previewMode && difficultyFilter !== 'advanced' && (
                  <div className="px-2 text-xs text-slate-600 font-medium font-mono tabular-nums whitespace-nowrap">
                    Nâng cao:{' '}
                    <span className="font-bold text-amber-700">
                      {
                        currentLessonAdvancedQuestions.filter((q) =>
                          completedIds.includes(q.id)
                        ).length
                      }
                      /{currentLessonAdvancedQuestions.length}
                    </span>{' '}
                    câu
                  </div>
                )}
              </div>

              {difficultyFilter === 'advanced' ? (
                <AdvancedPracticeModule
                  lesson={currentLesson}
                  questions={currentLessonAdvancedQuestions}
                  completedIds={completedIds}
                  previewMode={previewMode}
                  showExpertLabels={showExpertLabels}
                  generatingMore={generatingPractice}
                  hasExtraGenerated={(extraQuestions[currentLesson.id] || []).some(
                    (q) => q.level === 'advanced'
                  )}
                  bannerMessage={practiceBannerMsg}
                  onDismissBanner={() => setPracticeBannerMsg(null)}
                  onGenerateMore={() => handleGenerateExtraPractice('advanced')}
                  onResetExtras={handleResetWeekQuestions}
                  onOpenPrint={() =>
                    openPrintModal(
                      `Bài tập nâng cao · ${currentLesson.title}`,
                      `${
                        currentLesson.subject === 'math'
                          ? 'Toán lớp 4 (Kết nối tri thức)'
                          : currentLesson.subject === 'vietnamese'
                            ? 'Tiếng Việt lớp 4 (Kết nối tri thức)'
                            : 'Tiếng Anh lớp 4 (Global Success)'
                      } · Chuyên đề nâng cao: ${currentLesson.topic}`,
                      currentLessonAdvancedQuestions
                    )
                  }
                  onBackToStandard={() => setDifficultyFilter('all')}
                  onRecordAttempt={handleRecordAttempt}
                />
              ) : (
                <>
              {/* Role-Aware Mode Toggle Banner */}
              {previewMode ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Chế độ xem trước ngân hàng câu hỏi ({isAdmin ? 'Admin' : 'Giáo viên'})
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Thầy/cô có thể kiểm tra câu hỏi, xem đáp án hoặc in phiếu A4. Thao tác thử tại đây không ghi vào bảng điểm thi đua của học sinh.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl shrink-0">
                    <button
                      type="button"
                      onClick={() => setPracticeViewMode('list')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        practiceViewMode === 'list'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Xem danh sách
                    </button>
                    <button
                      type="button"
                      onClick={() => setPracticeViewMode('focus')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        practiceViewMode === 'focus'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Xem từng câu
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-linear-to-r from-amber-500 via-orange-500 to-amber-600 rounded-2xl p-4 text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0 shadow-inner">
                      🦉
                    </div>
                    <div>
                      <p className="font-bold text-sm md:text-base">
                        Hoàn thành bài tập để tích Điểm thi đua &amp; Sao vàng!
                      </p>
                      <p className="text-xs text-amber-100">
                        Mỗi câu làm đúng tự động lưu vào cơ sở dữ liệu lớp học để so sánh &amp; xếp hạng tuần.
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
                      Học từng câu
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
                      Xem danh sách
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {visibleQuestions.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
                    Bài học này chưa có câu hỏi ở mức độ đang lọc. Hãy chọn &ldquo;Tất cả bài tập trong bài&rdquo;.
                  </div>
                ) : practiceViewMode === 'focus' && !previewMode ? (
                  (() => {
                    const safeIdx = Math.min(focusIdx, visibleQuestions.length - 1);
                    const q = visibleQuestions[safeIdx];
                    const isDone = completedIds.includes(q.id);

                    return (
                      <div className="space-y-4">
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-xl bg-sky-600 text-white font-bold flex items-center justify-center text-xs font-mono tabular-nums">
                              {safeIdx + 1}/{visibleQuestions.length}
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              Chế độ luyện tập tập trung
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
                              onClick={() =>
                                setFocusIdx((p) => Math.min(visibleQuestions.length - 1, p + 1))
                              }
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
                              <span>
                                Đã hoàn thành và lưu điểm thi đua! Chuyển sang câu tiếp theo nhé.
                              </span>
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
                      isCompleted={!previewMode && completedIds.includes(q.id)}
                      showExpertLabels={previewMode ? true : showExpertLabels}
                      onRecordAttempt={handleRecordAttempt}
                    />
                  ))
                )}
              </div>

              {/* Invitation Banner to launch the Lesson's Dedicated Advanced Module */}
              <div className="bg-white border border-amber-200 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-amber-800 font-semibold">
                    <span>Modul Bài tập nâng cao</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {currentLessonAdvancedQuestions.length} thử thách tư duy
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Muốn thử sức với các dạng bài vận dụng cao của {currentLesson.title}?
                  </p>
                  <p className="text-xs text-slate-600">
                    Luyện tập riêng các câu hỏi nâng cao có gợi ý từng bước, đổi số luyện thêm và
                    in phiếu A4.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDifficultyFilter('advanced');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs md:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Award className="w-4 h-4" />
                  <span>Vào Modul Bài tập nâng cao</span>
                </button>
              </div>
                </>
              )}
            </>
          )}
        </section>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <div className="no-print flex-1 flex flex-col">
        {/* ==================== DEDICATED HEADER PER ROLE ==================== */}
        {isStaff ? (
          <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
            <div className="max-w-[1380px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
              {/* Zone 1: Brand Wordmark */}
              <button
                type="button"
                onClick={() => setStaffSection('overview')}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer"
              >
                <img
                  src="/pwa-192x192.png"
                  alt="Biểu tượng Học Tốt 4"
                  className="w-9 h-9 rounded-xl shadow-xs ring-1 ring-slate-200 object-cover shrink-0"
                />
                <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap font-display">
                  Học Tốt 4
                </span>
              </button>

              {/* Zone 2: Clean Single-Line Staff Navigation Links */}
              <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => setStaffSection('overview')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    staffSection === 'overview'
                      ? isAdmin
                        ? 'border-indigo-700 text-indigo-800'
                        : 'border-sky-700 text-sky-800'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tổng quan
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setStaffSection('admin_system')}
                    className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      staffSection === 'admin_system'
                        ? 'border-indigo-700 text-indigo-800'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Quản trị GV
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleStaffNavigate('classes', 'classes')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    staffSection === 'classes'
                      ? isAdmin
                        ? 'border-indigo-700 text-indigo-800'
                        : 'border-sky-700 text-sky-800'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lớp &amp; Học sinh
                </button>

                <button
                  type="button"
                  onClick={() => handleStaffNavigate('contests', 'contests')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    staffSection === 'contests'
                      ? isAdmin
                        ? 'border-indigo-700 text-indigo-800'
                        : 'border-sky-700 text-sky-800'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Kỳ thi &amp; Giao bài
                </button>

                <button
                  type="button"
                  onClick={() => handleStaffNavigate('leaderboard', 'students')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    staffSection === 'leaderboard'
                      ? isAdmin
                        ? 'border-indigo-700 text-indigo-800'
                        : 'border-sky-700 text-sky-800'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Thi đua &amp; So sánh
                </button>

                <button
                  type="button"
                  onClick={() => setStaffSection('curriculum')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    staffSection === 'curriculum'
                      ? isAdmin
                        ? 'border-indigo-700 text-indigo-800'
                        : 'border-sky-700 text-sky-800'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Kho bài giảng
                </button>
              </nav>

              {/* Zone 3: PWA Install & Account Trigger */}
              <div className="flex items-center gap-2 shrink-0">
                <PWAInstallButton variant="header" />
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isAdmin
                      ? 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                      : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>
                    {isAdmin ? 'Admin' : 'GV'} · {currentUser.name.split(' ').slice(-1)[0]}
                  </span>
                </button>
              </div>
            </div>

            {/* Mobile Staff Nav Strip */}
            <div className="md:hidden border-t border-slate-100 px-2 py-2 flex items-center gap-1 overflow-x-auto bg-slate-50">
              {(
                [
                  { id: 'overview', label: 'Tổng quan' },
                  ...(isAdmin ? [{ id: 'admin_system', label: 'Quản trị GV' }] : []),
                  { id: 'classes', label: 'Lớp & HS' },
                  { id: 'contests', label: 'Kỳ thi' },
                  { id: 'leaderboard', label: 'Thi đua' },
                  { id: 'curriculum', label: 'Bài giảng' },
                ] as { id: StaffSection; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleStaffNavigate(item.id)}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    staffSection === item.id
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </header>
        ) : (
          /* STUDENT HEADER: Clean 3-Zone Contract (Zero Overflow) */
          <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
            <div className="max-w-[1380px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-6">
              {/* Zone 1: Brand Wordmark */}
              <button
                type="button"
                onClick={() => setStudentTab('math')}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer"
              >
                <img
                  src="/pwa-192x192.png"
                  alt="Biểu tượng Học Tốt 4"
                  className="w-9 h-9 rounded-xl shadow-xs ring-1 ring-slate-200 object-cover shrink-0"
                />
                <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap font-display">
                  Học Tốt 4
                </span>
              </button>

              {/* Zone 2: 5 Concise Single-Line Student Nav Links */}
              <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => setStudentTab('math')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    studentTab === 'math'
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Toán 4
                </button>
                <button
                  type="button"
                  onClick={() => setStudentTab('vietnamese')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    studentTab === 'vietnamese'
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tiếng Việt 4
                </button>
                <button
                  type="button"
                  onClick={() => setStudentTab('english')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    studentTab === 'english'
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tiếng Anh 4
                </button>
                <button
                  type="button"
                  onClick={() => setStudentTab('contests')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    studentTab === 'contests'
                      ? 'border-sky-600 text-sky-700 font-bold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Award className="w-4 h-4 text-sky-600" />
                  <span>Bài tập cô giao</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudentTab('exam')}
                  className={`py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    studentTab === 'exam'
                      ? 'border-amber-500 text-amber-700 font-bold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Timer className="w-4 h-4 text-amber-500" />
                  <span>Thi thử 35&apos;</span>
                </button>
              </nav>

              {/* Zone 3: Compact Student Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <StudentNotificationBell
                  pendingContests={studentReminderSummary.pendingContests}
                  completedContests={studentReminderSummary.completedContests}
                  onStartContest={(contest) => setActiveContestToTake(contest)}
                  onOpenAllContests={() => setStudentTab('contests')}
                />

                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <span>Thi đua</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQuizArenaOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span className="hidden sm:inline">Đấu trường 60s</span>
                </button>

                <PWAInstallButton variant="header" />

                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Thông tin tài khoản học sinh & Đăng xuất"
                >
                  <GraduationCap className="w-4 h-4 text-sky-700" />
                  <span>{currentUser.name.split(' ').slice(-1)[0]}</span>
                </button>
              </div>
            </div>
          </header>
        )}

        {/* ==================== STUDENT-ONLY PROGRESS STRIP ==================== */}
        {isStudent && (() => {
          const equippedAvatar = getRewardItemById(rewardState.equippedAvatarId);
          const equippedFrame = getRewardItemById(rewardState.equippedFrameId);
          const equippedTitle = getRewardItemById(rewardState.equippedTitleId);
          const studentInitial = currentUser.name.trim().split(' ').slice(-1)[0]?.[0] || 'H';

          return (
          <section className="bg-white border-b border-slate-200">
            <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setRewardShopOpen(true)}
                  title="Bấm để đổi Linh vật & Khung đại diện bằng Sao vàng"
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shrink-0 font-display cursor-pointer transition-transform hover:scale-105 ${
                    equippedAvatar?.emoji ? 'text-2xl' : 'text-lg'
                  } ${equippedAvatar?.bgClass || 'bg-sky-50 text-sky-700'} ${
                    equippedFrame?.frameClass || 'border-2 border-sky-200'
                  }`}
                >
                  {equippedAvatar?.emoji || studentInitial}
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-sky-700">Học sinh</span>
                    {currentUser.className && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">{currentUser.className}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{currentUser.schoolName}</span>
                    {equippedTitle?.badgeText && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-amber-700">{equippedTitle.badgeText}</span>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1">
                    <h1 className="text-lg md:text-xl font-bold text-slate-900">
                      {currentUser.name}
                    </h1>
                    <button
                      type="button"
                      onClick={() => setRewardShopOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <Gift className="w-3.5 h-3.5 text-amber-600" />
                      <span>Đổi Sao vàng</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMistakeNotebookOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <BookMarked className="w-3.5 h-3.5 text-rose-600" />
                      <span>
                        Ôn lỗi sai{unresolvedMistakeCount > 0 ? ` (${unresolvedMistakeCount})` : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setStudentTab((prev) =>
                          prev === 'scanner' ? lastSubjectTabRef.current : 'scanner'
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border rounded-lg cursor-pointer whitespace-nowrap transition-colors ${
                        studentTab === 'scanner'
                          ? 'text-white bg-indigo-600 border-indigo-600 hover:bg-indigo-700'
                          : 'text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border-indigo-200'
                      }`}
                    >
                      <BookOpenCheck
                        className={`w-3.5 h-3.5 ${
                          studentTab === 'scanner' ? 'text-white' : 'text-indigo-600'
                        }`}
                      />
                      <span>
                        Phiếu học thêm{worksheets.length > 0 ? ` (${worksheets.length})` : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !soundOn;
                        setSoundOn(next);
                        setSoundEnabled(next);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
                      title={soundOn ? 'Tắt âm thanh khen thưởng' : 'Bật âm thanh khen thưởng'}
                    >
                      {soundOn ? (
                        <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span className="hidden sm:inline">{soundOn ? 'Âm thanh: Bật' : 'Đã tắt tiếng'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Student Competition Metrics (Synced with Firestore) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
                <div className="px-3.5 py-2.5 bg-sky-50/70 border border-sky-200 rounded-xl">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-sky-800">
                    <Award className="w-3.5 h-3.5 text-sky-600" />
                    <span>Điểm thi đua</span>
                  </div>
                  <p className="text-sm md:text-base font-bold text-sky-950 mt-0.5 font-mono tabular-nums">
                    {profile.competitionPoints || 0} điểm
                  </p>
                </div>

                <div className="px-3.5 py-2.5 bg-amber-50/70 border border-amber-200 rounded-xl">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>Sao vàng</span>
                  </div>
                  <p className="text-sm md:text-base font-bold text-amber-950 mt-0.5 font-mono tabular-nums">
                    {profile.stars} sao
                  </p>
                </div>

                <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Trophy className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Cấp độ</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                    Cấp {levelInfo.level} · {levelInfo.title}
                  </p>
                </div>

                <div className="px-3.5 py-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    <span>Chuỗi ngày học</span>
                  </div>
                  <p className="text-sm md:text-base font-bold text-emerald-950 mt-0.5 font-mono tabular-nums">
                    {profile.streakDays} ngày
                  </p>
                </div>
              </div>
            </div>
          </section>
          );
        })()}

        {/* Sync Warning Banner (only shown if Firestore write fails) */}
        {syncWarning && (
          <div className="max-w-[1380px] w-full mx-auto px-4 md:px-6 pt-4">
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{syncWarning}</span>
              </div>
              <button
                type="button"
                onClick={() => setSyncWarning(null)}
                className="p-1 text-amber-700 hover:text-amber-950 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ==================== MAIN ROLE WORKSPACE ==================== */}
        <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 md:px-6 py-6">
          {isStaff ? (
            <>
              {staffSection === 'overview' && (
                <StaffOverviewDashboard
                  currentUser={currentUser}
                  onNavigate={handleStaffNavigate}
                />
              )}

              {staffSection === 'admin_system' && isAdmin && (
                <AdminPanelModal
                  isOpen={true}
                  embedded={true}
                  onClose={() => setStaffSection('overview')}
                  currentUser={currentUser}
                />
              )}

              {(staffSection === 'classes' || staffSection === 'contests') && (
                <ContestManagerModal
                  isOpen={true}
                  embedded={true}
                  initialTab={staffContestSubTab}
                  onClose={() => setStaffSection('overview')}
                  currentUser={currentUser}
                  onOpenTestContest={(contest) => setActiveContestToTake(contest)}
                  onOpenParentSettings={() => setParentOpen(true)}
                  worksheetScannerContent={
                    <WorksheetScannerTab
                      worksheets={worksheets}
                      completedIds={completedIds}
                      currentUser={currentUser}
                      onSaveWorksheet={handleSaveWorksheet}
                      onDeleteWorksheet={handleDeleteWorksheet}
                      onRefreshFromCloud={handleRefreshWorksheetsFromCloud}
                      onRecordAttempt={handleRecordAttempt}
                      onOpenPrint={openPrintModal}
                    />
                  }
                  onPrintContest={(contest) => {
                    openPrintModal(
                      contest.title,
                      `${contest.scopeLabel ? `${contest.scopeLabel} · ` : ''}Giáo viên: ${contest.teacherName}`,
                      contest.questions
                    );
                  }}
                />
              )}

              {staffSection === 'leaderboard' && (
                <LeaderboardModal
                  isOpen={true}
                  embedded={true}
                  defaultView={staffLeaderboardDefault}
                  onClose={() => setStaffSection('overview')}
                  currentUser={currentUser}
                />
              )}

              {staffSection === 'curriculum' && (
                <div className="space-y-5">
                  {/* Curriculum Subject & Tool Switcher for Staff */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Kho bài giảng chuẩn PPCT &amp; Phiếu bài tập A4
                      </h2>
                      <p className="text-xs text-slate-500">
                        Chọn môn học hoặc công cụ quét phiếu để xem câu hỏi, kiểm tra nội dung và in bài tập cho học sinh.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                      {(
                        [
                          { id: 'math', label: 'Toán 4 (73 bài)' },
                          { id: 'vietnamese', label: 'Tiếng Việt 4' },
                          { id: 'english', label: 'Tiếng Anh 4' },
                          { id: 'scanner', label: 'Quét phiếu bài tập' },
                          { id: 'exam', label: 'Ngân hàng đề 35\'' },
                        ] as { id: CurriculumToolTab; label: string }[]
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setStaffCurriculumTab(t.id)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                            staffCurriculumTab === t.id
                              ? 'bg-white text-sky-700 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {renderCurriculumWorkspace(true)}
                </div>
              )}
            </>
          ) : /* STUDENT PORTAL */
          studentTab === 'contests' ? (
            <ContestManagerModal
              isOpen={true}
              embedded={true}
              initialTab="contests"
              onClose={() => setStudentTab('math')}
              currentUser={currentUser}
              onOpenTestContest={(contest) => setActiveContestToTake(contest)}
              onPrintContest={(contest) => {
                openPrintModal(
                  contest.title,
                  `${contest.scopeLabel ? `${contest.scopeLabel} · ` : ''}Giáo viên: ${contest.teacherName}`,
                  contest.questions
                );
              }}
            />
          ) : (
            <>
              <StudentAssignmentBanner
                pendingContests={studentReminderSummary.pendingContests}
                onStartContest={(contest) => setActiveContestToTake(contest)}
                onOpenAllContests={() => setStudentTab('contests')}
              />
              {renderCurriculumWorkspace(false)}
            </>
          )}
        </main>

        {/* Quiet Footer with Author Copyright & PWA Shortcut Action */}
        <footer className={`border-t border-slate-200 bg-white mt-10 ${isStudent ? 'pb-16 lg:pb-0' : ''}`}>
          <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-4 space-y-2 text-xs text-slate-500">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
              <span>
                Học Tốt 4 · Toán, Tiếng Việt (Kết nối tri thức) &amp; Tiếng Anh (Global Success)
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <PWAInstallButton variant="footer" showGuideFallback />
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">|</span>
                <span>
                  {isAdmin
                    ? 'Phân quyền: Quản trị viên hệ thống'
                    : currentUser.role === 'teacher'
                      ? 'Phân quyền: Giáo viên'
                      : `Phân quyền: Học sinh${currentUser.className ? ` · ${currentUser.className}` : ''}`}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 text-center text-[11px] text-slate-500">
              © Bản quyền tác giả:{' '}
              <strong className="font-semibold text-slate-700">
                Lê Huy Hùng – GV Trường THCS Lê Hữu Lập
              </strong>
            </div>
          </div>
        </footer>

        {/* Mobile / Tablet Thumb-Friendly Bottom Navigation Bar (Students only) */}
        {isStudent && (
          <nav
            aria-label="Điều hướng di động"
            className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xs border-t border-slate-200 grid grid-cols-5 h-[60px] shadow-sm"
          >
            {(
              [
                { id: 'math', label: 'Toán 4', icon: Calculator },
                { id: 'vietnamese', label: 'T.Việt', icon: PenTool },
                { id: 'english', label: 'T.Anh', icon: Languages },
                { id: 'contests', label: 'Bài giao', icon: Award },
                { id: 'exam', label: 'Thi thử', icon: Timer },
              ] as { id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map((item) => {
              const IconComp = item.icon;
              const active = studentTab === item.id;
              const pendingCount =
                item.id === 'contests' ? studentReminderSummary.pendingContests.length : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStudentTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                    active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <div className="relative">
                    <IconComp className={`w-5 h-5 ${active ? 'text-sky-600' : 'text-slate-500'}`} />
                    {pendingCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center font-mono tabular-nums">
                        {pendingCount}
                      </span>
                    )}
                  </div>
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Quick Inline Profile Edit Modal (used by Parent Corner) */}
      {editingProfileInline && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveInlineProfile}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Chỉnh sửa hồ sơ hiển thị</h3>
              <button
                type="button"
                onClick={() => setEditingProfileInline(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tên học sinh
              </label>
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
                <Edit3 className="w-4 h-4" />
                Lưu hồ sơ
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Parent Corner Modal (Student role) */}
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

      {/* Printable A4 Overlay (Default: no answer key; Student device requires Parent Verification) */}
      <PrintableWorksheetOverlay
        profile={profile}
        job={printJob}
        isStaff={isStaff}
        onToggleAnswerKey={() =>
          setPrintJob((prev) =>
            prev ? { ...prev, includeAnswerKey: !prev.includeAnswerKey } : null
          )
        }
        onClose={() => setPrintJob(null)}
      />

      {/* Star Reward Shop Modal (Students) */}
      {isStudent && (
        <StarRewardShopModal
          isOpen={rewardShopOpen}
          onClose={() => setRewardShopOpen(false)}
          studentName={currentUser.name}
          totalStars={profile.stars}
          rewardState={rewardState}
          onUpdateRewardState={(next) => {
            setRewardState(next);
            saveStudentRewardState(currentUser.uid, next);
          }}
        />
      )}

      {/* Mistake Notebook Modal (Students) */}
      {isStudent && (
        <MistakeNotebookModal
          isOpen={mistakeNotebookOpen}
          onClose={() => setMistakeNotebookOpen(false)}
          attempts={attempts}
          allQuestionsById={allQuestionsById}
          completedIds={completedIds}
          onRecordAttempt={handleRecordAttempt}
        />
      )}

      {/* Device Transfer Modal */}
      <DeviceTransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        profile={profile}
        completedIds={completedIds}
        attempts={attempts}
        worksheets={worksheets}
        onImportBackup={handleImportBackup}
      />

      {/* Quiz Arena 60s Modal (Student role) */}
      <QuizArenaModal
        isOpen={quizArenaOpen}
        onClose={() => setQuizArenaOpen(false)}
        allMathLessons={ALL_MATH_LESSONS}
        allVietnameseLessons={ALL_VIETNAMESE_LESSONS}
        allEnglishLessons={ALL_ENGLISH_LESSONS}
        profile={profile}
        onAddStars={(stars) => setProfile((p) => ({ ...p, stars: p.stars + stars }))}
        onCompleteSession={handleCompleteArenaSession}
      />

      {/* Account Info & Logout Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        onLogout={() => {
          signOut(auth).catch(() => {});
          setCurrentUser(null);
        }}
      />

      {/* Student Leaderboard & Comparison Modal */}
      {isStudent && (
        <LeaderboardModal
          isOpen={leaderboardOpen}
          onClose={() => setLeaderboardOpen(false)}
          currentUser={currentUser}
        />
      )}

      {/* Interactive Online Contest Runner Modal */}
      <ContestTakeModal
        contest={activeContestToTake}
        currentUser={currentUser}
        existingSubmissions={studentSubmissions}
        onClose={() => setActiveContestToTake(null)}
        onSubmissionSaved={(rec, starsEarned) => {
          if (currentUser.role !== 'student') return;
          setStudentSubmissions((prev) => [rec, ...prev]);
          const contestPoints = Math.round(rec.score * 12) + 15 + starsEarned * 2;
          setProfile((prev) => ({
            ...prev,
            stars: prev.stars + starsEarned,
            competitionPoints: (prev.competitionPoints || 0) + contestPoints,
          }));
          setCurrentUser((prev) =>
            prev
              ? {
                  ...prev,
                  stars: (prev.stars || 0) + starsEarned,
                  competitionPoints: (prev.competitionPoints || 0) + contestPoints,
                }
              : prev
          );
        }}
      />
      <OfflineIndicator />
    </div>
  );
}
