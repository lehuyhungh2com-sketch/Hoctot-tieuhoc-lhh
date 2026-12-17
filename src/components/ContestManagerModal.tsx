import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  BookmarkPlus,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  CopyPlus,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  FileUp,
  FolderArchive,
  ListPlus,
  Lock,
  MessageSquareShare,
  Play,
  Plus,
  Printer,
  ScanLine,
  School,
  Search,
  Shield,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trash2,
  Unlock,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { createManagedAuthAccount, db } from '../firebase';
import {
  Classroom,
  ContestAnswerReviewMode,
  ContestAssignTarget,
  ContestExamType,
  ContestItem,
  ContestSubmissionRecord,
  Question,
  Subject,
  UserAccount,
} from '../types';
import { FileExamQuestionEditor } from './FileExamQuestionEditor';
import { ParentQuickReportModal } from './ParentQuickReportModal';
import { ZaloMessageModal, ZaloTemplateMode } from './ZaloMessageModal';
import { ALL_ENGLISH_LESSONS, ALL_MATH_LESSONS, ALL_VIETNAMESE_LESSONS } from '../data/curriculum';
import {
  DEFAULT_STUDENT_PASSWORD,
  buildStudentUsername,
  formatDateVN,
  formatFirebaseAuthError,
  getDisplayLoginId,
  normalizeLoginToEmail,
  parseDateVNToIso,
} from '../utils/authHelpers';
import {
  ANSWER_REVIEW_MODE_OPTIONS,
  EXAM_TYPE_OPTIONS,
  buildExamQuestionPool,
  canStudentAccessContest,
  getAnswerReviewModeShortLabel,
  getAssignTargetSummary,
  getDeadlineBadgeInfo,
  getExamTypeShortLabel,
  getLessonsForExamScope,
  summarizeStudentContestSubmissions,
} from '../utils/contestHelpers';
import { syncPublicContestAnnouncement } from '../utils/announcementSync';
import { exportClassSummaryToCsv, exportContestScoresToCsv } from '../utils/exportScores';

interface ContestManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onOpenTestContest: (contest: ContestItem) => void;
  onPrintContest?: (contest: ContestItem) => void;
  embedded?: boolean;
  initialTab?: 'classes' | 'students' | 'contests' | 'scanner';
  worksheetScannerContent?: React.ReactNode;
  onOpenParentSettings?: () => void;
}

interface CreatedCredentialRow {
  name: string;
  dateOfBirth?: string;
  schoolName: string;
  className: string;
  username: string;
  password: string;
  status: 'ok' | 'err';
  errorText?: string;
}

export const ContestManagerModal: React.FC<ContestManagerModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenTestContest,
  onPrintContest,
  embedded = false,
  initialTab,
  worksheetScannerContent,
  onOpenParentSettings,
}) => {
  const canManage = currentUser?.role === 'teacher' || currentUser?.role === 'admin';
  const isAdmin = currentUser?.role === 'admin';

  const [activeTab, setActiveTab] = useState<'classes' | 'students' | 'contests' | 'scanner'>(
    initialTab || (canManage ? 'classes' : 'contests')
  );
  const [contests, setContests] = useState<ContestItem[]>([]);
  const [submissions, setSubmissions] = useState<ContestSubmissionRecord[]>([]);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [students, setStudents] = useState<UserAccount[]>([]);

  // Flexible Contest Builder state
  const [creatingContest, setCreatingContest] = useState(false);
  const [contestTitle, setContestTitle] = useState('');
  const [contestSubject, setContestSubject] = useState<Subject>('math');
  const [examType, setExamType] = useState<ContestExamType>('lesson_range');
  const [fromLessonIdx, setFromLessonIdx] = useState<number>(0);
  const [toLessonIdx, setToLessonIdx] = useState<number>(3);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedCustomLessonIds, setSelectedCustomLessonIds] = useState<string[]>([]);
  const [includeFullYearForFinalHk2, setIncludeFullYearForFinalHk2] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'basic' | 'advanced'>('all');
  const [questionCount, setQuestionCount] = useState<number>(12);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [contestEndDate, setContestEndDate] = useState<string>(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [importedQuestions, setImportedQuestions] = useState<Question[]>([]);
  const [importedSourceFiles, setImportedSourceFiles] = useState<string[]>([]);
  const [answerReviewMode, setAnswerReviewMode] = useState<ContestAnswerReviewMode>('hints_only');
  const [revealAnswersAfterDeadline, setRevealAnswersAfterDeadline] = useState<boolean>(true);
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(true);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);
  const [showTemplateLibrary, setShowTemplateLibrary] = useState<boolean>(false);
  const [savingTemplate, setSavingTemplate] = useState<boolean>(false);
  const [expandedAttemptStudentKey, setExpandedAttemptStudentKey] = useState<string | null>(null);
  const [zaloModalState, setZaloModalState] = useState<{
    contest: ContestItem;
    mode: ZaloTemplateMode;
  } | null>(null);
  const [lastCreatedContest, setLastCreatedContest] = useState<ContestItem | null>(null);

  // Edit / Lock / Duplicate contest state & Per-student Parent Report state
  const [editingContestId, setEditingContestId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editDuration, setEditDuration] = useState(20);
  const [editReviewMode, setEditReviewMode] = useState<ContestAnswerReviewMode>('hints_only');
  const [editRevealAfterDeadline, setEditRevealAfterDeadline] = useState(true);
  const [editShuffleQuestions, setEditShuffleQuestions] = useState(true);
  const [editShuffleOptions, setEditShuffleOptions] = useState(true);
  const [contestActionBusyId, setContestActionBusyId] = useState<string | null>(null);
  const [reportStudent, setReportStudent] = useState<UserAccount | null>(null);

  // Flexible Assignment Target state
  const [assignTargetType, setAssignTargetType] = useState<ContestAssignTarget>('class');
  const [targetClassId, setTargetClassId] = useState<string>('');
  const [groupFilterClassId, setGroupFilterClassId] = useState<string>('all');
  const [groupStudentSearch, setGroupStudentSearch] = useState<string>('');
  const [assignedStudentIds, setAssignedStudentIds] = useState<string[]>([]);
  const [individualStudentId, setIndividualStudentId] = useState<string>('');
  const [expandedResultsContestId, setExpandedResultsContestId] = useState<string | null>(null);

  // Class creation & roster management state
  const [creatingClass, setCreatingClass] = useState(false);
  const [className, setClassName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [classSchoolName, setClassSchoolName] = useState(
    currentUser?.schoolName || 'Tiểu học Lương Thế Vinh'
  );
  const [activeClassId, setActiveClassId] = useState<string>('');
  const [addStudentSearch, setAddStudentSearch] = useState('');
  const [selectedStudentUidsToAdd, setSelectedStudentUidsToAdd] = useState<string[]>([]);
  const [assigningBusy, setAssigningBusy] = useState(false);

  // Student account creation state (single vs bulk)
  const [studentCreateMode, setStudentCreateMode] = useState<'single' | 'bulk'>('single');
  const [selectedClassForStudent, setSelectedClassForStudent] = useState<string>('');
  const [studentName, setStudentName] = useState('');
  const [studentSchool, setStudentSchool] = useState(
    currentUser?.schoolName || 'Tiểu học Lương Thế Vinh'
  );
  const [studentDob, setStudentDob] = useState('');
  const [studentUsername, setStudentUsername] = useState('');
  const [studentPassword, setStudentPassword] = useState(DEFAULT_STUDENT_PASSWORD);

  // Bulk student list (each line: "Họ tên" or "Họ tên | dd/mm/yyyy")
  const [bulkNamesText, setBulkNamesText] = useState('');
  const [bulkCreating, setBulkCreating] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<CreatedCredentialRow[]>([]);
  const [copiedTable, setCopiedTable] = useState(false);

  // Student directory filter state
  const [studentListSearch, setStudentListSearch] = useState('');
  const [studentListClassFilter, setStudentListClassFilter] = useState<string>('all');

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const visible = embedded || isOpen;

  useEffect(() => {
    if (!visible) return;
    setActiveTab(initialTab || (canManage ? 'classes' : 'contests'));
    if (currentUser?.schoolName) {
      setStudentSchool((prev) => prev || currentUser.schoolName);
      setClassSchoolName((prev) => prev || currentUser.schoolName);
    }
    fetchData();
  }, [visible, canManage, initialTab]);

  const fetchData = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const [contestSnap, classSnap, usersSnap, subsSnap] = await Promise.all([
        getDocs(collection(db, 'contests')),
        getDocs(collection(db, 'classes')),
        canManage ? getDocs(collection(db, 'users')) : Promise.resolve(null),
        getDocs(collection(db, 'contest_submissions')),
      ]);

      const cList: ContestItem[] = [];
      contestSnap.forEach((d) => cList.push({ id: d.id, ...d.data() } as ContestItem));
      cList.sort((a, b) => (b.createdAt || b.startDate || '').localeCompare(a.createdAt || a.startDate || ''));
      setContests(cList);

      const subList: ContestSubmissionRecord[] = [];
      subsSnap.forEach((d) =>
        subList.push({ id: d.id, ...(d.data() as Omit<ContestSubmissionRecord, 'id'>) })
      );
      subList.sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
      setSubmissions(subList);

      const clList: Classroom[] = [];
      classSnap.forEach((d) => clList.push({ id: d.id, ...d.data() } as Classroom));
      const scopedClasses = isAdmin
        ? clList
        : clList.filter((cl) => !currentUser || cl.teacherId === currentUser.uid);
      setClasses(scopedClasses);
      setActiveClassId((prev) => {
        if (prev && scopedClasses.some((cl) => cl.id === prev)) return prev;
        return scopedClasses[0]?.id || '';
      });
      setTargetClassId((prev) => {
        if (prev && scopedClasses.some((cl) => cl.id === prev)) return prev;
        return scopedClasses[0]?.id || '';
      });

      if (usersSnap) {
        const stList: UserAccount[] = [];
        usersSnap.forEach((d) => {
          const u = { ...(d.data() as UserAccount), uid: d.id };
          if (u.role === 'student') {
            stList.push(u);
          }
        });
        stList.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setStudents(stList);
      }
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setLoading(false);
    }
  };

  const subjectLessons = useMemo(() => {
    if (contestSubject === 'math') return ALL_MATH_LESSONS;
    if (contestSubject === 'vietnamese') return ALL_VIETNAMESE_LESSONS;
    return ALL_ENGLISH_LESSONS;
  }, [contestSubject]);

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    subjectLessons.forEach((l) => {
      if (l.topic) set.add(l.topic);
    });
    return Array.from(set);
  }, [subjectLessons]);

  // Keep selected range/topics valid when switching subject
  useEffect(() => {
    setFromLessonIdx(0);
    setToLessonIdx(Math.min(3, Math.max(0, subjectLessons.length - 1)));
    setSelectedTopics(availableTopics.slice(0, 1));
    setSelectedCustomLessonIds(subjectLessons.slice(0, 2).map((l) => l.id));
  }, [contestSubject]);

  const examScopePreview = useMemo(() => {
    const { matchedLessons, scopeLabel } = getLessonsForExamScope(subjectLessons, examType, {
      fromIdx: fromLessonIdx,
      toIdx: toLessonIdx,
      selectedTopics,
      selectedLessonIds: selectedCustomLessonIds,
      includeFullYearForFinalHk2,
    });
    const availableCount = matchedLessons.reduce((acc, l) => {
      const qs =
        difficultyFilter === 'all'
          ? l.questions
          : l.questions.filter((q) => q.level === difficultyFilter);
      return acc + qs.length;
    }, 0);
    return { matchedLessons, scopeLabel, availableCount };
  }, [
    subjectLessons,
    examType,
    fromLessonIdx,
    toLessonIdx,
    selectedTopics,
    selectedCustomLessonIds,
    includeFullYearForFinalHk2,
    difficultyFilter,
  ]);

  const studentsForGroupPicker = useMemo(() => {
    const q = groupStudentSearch.trim().toLowerCase();
    return students.filter((st) => {
      if (groupFilterClassId !== 'all' && st.classId !== groupFilterClassId) return false;
      if (!q) return true;
      const loginId = getDisplayLoginId(st.email, st.username).toLowerCase();
      return (
        st.name.toLowerCase().includes(q) ||
        loginId.includes(q) ||
        (st.className || '').toLowerCase().includes(q)
      );
    });
  }, [students, groupFilterClassId, groupStudentSearch]);

  const selectedClassForFormObj = useMemo(
    () => classes.find((cl) => cl.id === selectedClassForStudent) || null,
    [classes, selectedClassForStudent]
  );

  const activeClassObj = useMemo(
    () => classes.find((cl) => cl.id === activeClassId) || null,
    [classes, activeClassId]
  );

  // Students belonging to the currently inspected class
  const activeClassStudents = useMemo(() => {
    if (!activeClassObj) return [];
    return students.filter((st) => st.classId === activeClassObj.id);
  }, [students, activeClassObj]);

  // Students available to be added into the currently inspected class (unassigned first)
  const availableStudentsForActiveClass = useMemo(() => {
    if (!activeClassObj) return [];
    const q = addStudentSearch.trim().toLowerCase();
    return students
      .filter((st) => st.classId !== activeClassObj.id)
      .filter((st) => {
        if (!q) return true;
        const loginId = getDisplayLoginId(st.email, st.username).toLowerCase();
        return (
          st.name.toLowerCase().includes(q) ||
          loginId.includes(q) ||
          (st.schoolName || '').toLowerCase().includes(q) ||
          (st.className || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aUnassigned = !a.classId ? 0 : 1;
        const bUnassigned = !b.classId ? 0 : 1;
        if (aUnassigned !== bUnassigned) return aUnassigned - bUnassigned;
        return a.name.localeCompare(b.name, 'vi');
      });
  }, [students, activeClassObj, addStudentSearch]);

  // Filtered full student directory in Tab "Tài khoản Học sinh"
  const filteredStudentDirectory = useMemo(() => {
    const q = studentListSearch.trim().toLowerCase();
    return students.filter((st) => {
      if (studentListClassFilter === 'unassigned' && st.classId) return false;
      if (
        studentListClassFilter !== 'all' &&
        studentListClassFilter !== 'unassigned' &&
        st.classId !== studentListClassFilter
      ) {
        return false;
      }
      if (!q) return true;
      const loginId = getDisplayLoginId(st.email, st.username).toLowerCase();
      return (
        st.name.toLowerCase().includes(q) ||
        loginId.includes(q) ||
        (st.schoolName || '').toLowerCase().includes(q) ||
        (st.className || '').toLowerCase().includes(q)
      );
    });
  }, [students, studentListSearch, studentListClassFilter]);

  const handleStudentNameChange = (val: string) => {
    setStudentName(val);
    if (val.trim()) {
      setStudentUsername(buildStudentUsername(selectedClassForFormObj?.classCode || 'hs', val));
    }
  };

  const handleSelectClassForStudent = (classId: string) => {
    setSelectedClassForStudent(classId);
    const cl = classes.find((item) => item.id === classId);
    if (cl?.schoolName) {
      setStudentSchool(cl.schoolName);
    }
    if (studentName.trim()) {
      setStudentUsername(buildStudentUsername(cl?.classCode || 'hs', studentName));
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() || !classCode.trim() || !currentUser) return;
    setNotice(null);
    try {
      const newClass: Omit<Classroom, 'id'> = {
        name: className.trim(),
        schoolName: classSchoolName.trim() || currentUser.schoolName || 'Trường Tiểu học',
        teacherId: currentUser.uid,
        teacherName: currentUser.name,
        classCode: classCode.trim().toUpperCase(),
        studentIds: [],
      };
      const docRef = await addDoc(collection(db, 'classes'), newClass);
      const created: Classroom = { id: docRef.id, ...newClass };
      setClasses((prev) => [...prev, created]);
      setActiveClassId(created.id);
      setSelectedClassForStudent(created.id);
      setClassName('');
      setClassCode('');
      setCreatingClass(false);
      setNotice({
        type: 'ok',
        text: `Đã tạo lớp "${created.name}" (${created.classCode}) thành công! Thầy/cô có thể thêm học sinh đã có tài khoản vào lớp hoặc tạo tài khoản mới ngay bên dưới.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    }
  };

  /**
   * Assign or remove a student from a classroom, keeping both `users/{uid}` and `classes/{classId}.studentIds` synchronized.
   */
  const assignStudentToClass = async (student: UserAccount, targetClass: Classroom | null) => {
    const prevClassId = student.classId || '';
    const nextClassId = targetClass ? targetClass.id : '';
    const nextClassName = targetClass ? targetClass.name : '';

    await updateDoc(doc(db, 'users', student.uid), {
      classId: nextClassId,
      className: nextClassName,
    });

    if (prevClassId && prevClassId !== nextClassId) {
      await updateDoc(doc(db, 'classes', prevClassId), {
        studentIds: arrayRemove(student.uid),
      }).catch(() => {});
    }
    if (nextClassId) {
      await updateDoc(doc(db, 'classes', nextClassId), {
        studentIds: arrayUnion(student.uid),
      }).catch(() => {});
    }

    setStudents((prev) =>
      prev.map((st) =>
        st.uid === student.uid ? { ...st, classId: nextClassId, className: nextClassName } : st
      )
    );
    setClasses((prev) =>
      prev.map((cl) => {
        let nextIds = Array.isArray(cl.studentIds) ? [...cl.studentIds] : [];
        if (cl.id === prevClassId && prevClassId !== nextClassId) {
          nextIds = nextIds.filter((id) => id !== student.uid);
        }
        if (cl.id === nextClassId && !nextIds.includes(student.uid)) {
          nextIds.push(student.uid);
        }
        return { ...cl, studentIds: nextIds };
      })
    );
  };

  const handleQuickAddSingleStudentToActiveClass = async (student: UserAccount) => {
    if (!activeClassObj) return;
    setAssigningBusy(true);
    setNotice(null);
    try {
      await assignStudentToClass(student, activeClassObj);
      setSelectedStudentUidsToAdd((prev) => prev.filter((id) => id !== student.uid));
      setNotice({
        type: 'ok',
        text: `Đã thêm học sinh "${student.name}" vào ${activeClassObj.name}.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setAssigningBusy(false);
    }
  };

  const handleAddSelectedStudentsToActiveClass = async () => {
    if (!activeClassObj || selectedStudentUidsToAdd.length === 0) return;
    setAssigningBusy(true);
    setNotice(null);
    let okCount = 0;
    try {
      for (const uid of selectedStudentUidsToAdd) {
        const st = students.find((item) => item.uid === uid);
        if (!st) continue;
        await assignStudentToClass(st, activeClassObj);
        okCount += 1;
      }
      setSelectedStudentUidsToAdd([]);
      setNotice({
        type: 'ok',
        text: `Đã thêm thành công ${okCount} học sinh vào ${activeClassObj.name}!`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setAssigningBusy(false);
    }
  };

  const handleRemoveStudentFromActiveClass = async (student: UserAccount) => {
    if (!activeClassObj) return;
    setAssigningBusy(true);
    setNotice(null);
    try {
      await assignStudentToClass(student, null);
      setNotice({
        type: 'ok',
        text: `Đã gỡ học sinh "${student.name}" khỏi ${activeClassObj.name} (tài khoản học sinh vẫn được giữ nguyên).`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setAssigningBusy(false);
    }
  };

  const handleInlineChangeStudentClass = async (student: UserAccount, nextClassId: string) => {
    const targetClass = classes.find((cl) => cl.id === nextClassId) || null;
    setAssigningBusy(true);
    setNotice(null);
    try {
      await assignStudentToClass(student, targetClass);
      setNotice({
        type: 'ok',
        text: targetClass
          ? `Đã xếp "${student.name}" vào ${targetClass.name}.`
          : `Đã chuyển "${student.name}" sang trạng thái chưa xếp lớp.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setAssigningBusy(false);
    }
  };

  const handleCreateSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentUsername.trim() || !studentSchool.trim()) return;
    if (studentPassword.length < 6) {
      setNotice({ type: 'err', text: 'Mật khẩu học sinh cần tối thiểu 6 ký tự.' });
      return;
    }

    setNotice(null);
    setBulkCreating(true);
    try {
      const loginId = studentUsername.trim().toLowerCase();
      const emailForAuth = normalizeLoginToEmail(loginId);

      const { uid, error } = await createManagedAuthAccount(
        emailForAuth,
        studentPassword,
        studentName.trim()
      );
      if (!uid) {
        setNotice({ type: 'err', text: formatFirebaseAuthError(error) });
        return;
      }

      const newStudent: UserAccount = {
        uid,
        name: studentName.trim(),
        email: emailForAuth,
        username: getDisplayLoginId(emailForAuth),
        dateOfBirth: studentDob || '',
        role: 'student',
        schoolName: studentSchool.trim(),
        classId: selectedClassForFormObj?.id || '',
        className: selectedClassForFormObj?.name || '',
        createdBy: currentUser?.uid,
        disabled: false,
        stars: 10,
        streakDays: 1,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', uid), newStudent);
      if (selectedClassForFormObj) {
        await updateDoc(doc(db, 'classes', selectedClassForFormObj.id), {
          studentIds: arrayUnion(uid),
        }).catch(() => {});
        setClasses((prev) =>
          prev.map((cl) =>
            cl.id === selectedClassForFormObj.id
              ? { ...cl, studentIds: [...(cl.studentIds || []), uid] }
              : cl
          )
        );
      }

      setStudents((prev) => [newStudent, ...prev]);
      setCreatedCredentials((prev) => [
        {
          name: newStudent.name,
          dateOfBirth: newStudent.dateOfBirth,
          schoolName: newStudent.schoolName,
          className: newStudent.className || 'Chưa xếp lớp',
          username: newStudent.username || loginId,
          password: studentPassword,
          status: 'ok',
        },
        ...prev,
      ]);
      setStudentName('');
      setStudentDob('');
      setStudentUsername('');
      setNotice({
        type: 'ok',
        text: `Đã tạo tài khoản học sinh "${newStudent.name}" (Tên đăng nhập: ${newStudent.username} · Mật khẩu: ${studentPassword}).`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setBulkCreating(false);
    }
  };

  const handleBulkCreateStudents = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkNamesText.trim() || !studentSchool.trim()) return;
    if (studentPassword.length < 6) {
      setNotice({ type: 'err', text: 'Mật khẩu mặc định cần tối thiểu 6 ký tự.' });
      return;
    }

    const lines = bulkNamesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    setBulkCreating(true);
    setNotice(null);

    const usedUsernames = new Set<string>(
      students.map((st) => getDisplayLoginId(st.email, st.username).toLowerCase())
    );
    const results: CreatedCredentialRow[] = [];
    const addedUidsForClass: string[] = [];

    for (const rawLine of lines) {
      // Support "Họ tên" OR "Họ tên | 15/08/2016"
      const [rawNamePart, rawDobPart] = rawLine.split('|').map((s) => s.trim());
      const rawName = rawNamePart || '';
      if (!rawName) continue;
      const parsedDob = rawDobPart ? parseDateVNToIso(rawDobPart) : '';

      const classPrefix = selectedClassForFormObj?.classCode || 'hs';
      let candidate = buildStudentUsername(classPrefix, rawName);
      let counter = 2;
      while (usedUsernames.has(candidate)) {
        candidate = buildStudentUsername(classPrefix, rawName, String(counter));
        counter += 1;
      }
      usedUsernames.add(candidate);

      const emailForAuth = normalizeLoginToEmail(candidate);
      const { uid, error } = await createManagedAuthAccount(emailForAuth, studentPassword, rawName);

      if (!uid) {
        results.push({
          name: rawName,
          dateOfBirth: parsedDob,
          schoolName: studentSchool.trim(),
          className: selectedClassForFormObj?.name || 'Chưa xếp lớp',
          username: candidate,
          password: studentPassword,
          status: 'err',
          errorText: formatFirebaseAuthError(error),
        });
        continue;
      }

      const newStudent: UserAccount = {
        uid,
        name: rawName,
        email: emailForAuth,
        username: candidate,
        dateOfBirth: parsedDob,
        role: 'student',
        schoolName: studentSchool.trim(),
        classId: selectedClassForFormObj?.id || '',
        className: selectedClassForFormObj?.name || '',
        createdBy: currentUser?.uid,
        disabled: false,
        stars: 10,
        streakDays: 1,
        createdAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, 'users', uid), newStudent);
        addedUidsForClass.push(uid);
        setStudents((prev) => [newStudent, ...prev]);
        results.push({
          name: rawName,
          dateOfBirth: parsedDob,
          schoolName: studentSchool.trim(),
          className: selectedClassForFormObj?.name || 'Chưa xếp lớp',
          username: candidate,
          password: studentPassword,
          status: 'ok',
        });
      } catch (err) {
        results.push({
          name: rawName,
          dateOfBirth: parsedDob,
          schoolName: studentSchool.trim(),
          className: selectedClassForFormObj?.name || 'Chưa xếp lớp',
          username: candidate,
          password: studentPassword,
          status: 'err',
          errorText: formatFirebaseAuthError(err),
        });
      }
    }

    if (selectedClassForFormObj && addedUidsForClass.length > 0) {
      await updateDoc(doc(db, 'classes', selectedClassForFormObj.id), {
        studentIds: arrayUnion(...addedUidsForClass),
      }).catch(() => {});
      setClasses((prev) =>
        prev.map((cl) =>
          cl.id === selectedClassForFormObj.id
            ? {
                ...cl,
                studentIds: Array.from(new Set([...(cl.studentIds || []), ...addedUidsForClass])),
              }
            : cl
        )
      );
    }

    setCreatedCredentials((prev) => [...results, ...prev]);
    const okCount = results.filter((r) => r.status === 'ok').length;
    setBulkNamesText('');
    setBulkCreating(false);
    setNotice({
      type: okCount > 0 ? 'ok' : 'err',
      text: `Đã tạo thành công ${okCount}/${results.length} tài khoản học sinh${
        selectedClassForFormObj ? ` cho ${selectedClassForFormObj.name}` : ''
      }. Thầy/cô có thể sao chép bảng bên dưới gửi cho phụ huynh!`,
    });
  };

  const handleCopyCredentialsTable = async () => {
    const okRows = createdCredentials.filter((r) => r.status === 'ok');
    if (okRows.length === 0) return;
    const text = [
      'DANH SÁCH TÀI KHOẢN HỌC TỐT 4',
      'Họ và tên\tNgày sinh\tTrường\tLớp\tTên đăng nhập\tMật khẩu',
      ...okRows.map(
        (r) =>
          `${r.name}\t${formatDateVN(r.dateOfBirth)}\t${r.schoolName}\t${r.className}\t${r.username}\t${r.password}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedTable(true);
      setTimeout(() => setCopiedTable(false), 2500);
    } catch {
      // Clipboard blocked in some iframe contexts
    }
  };

  const handleCreateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestTitle.trim() || !currentUser) return;
    setNotice(null);

    let pickedQuestions: Question[] = [];
    let resolvedScopeLabel = examScopePreview.scopeLabel;

    if (examType === 'from_file') {
      if (importedQuestions.length === 0) {
        setNotice({
          type: 'err',
          text: 'Vui lòng tải file đề (DOCX, PDF, TXT, Ảnh) và bấm "Đọc file & Tách câu hỏi bằng AI" trước khi phát đề.',
        });
        return;
      }
      // Strip undefined optional fields so Firestore accepts the payload cleanly
      pickedQuestions = JSON.parse(JSON.stringify(importedQuestions)) as Question[];
      resolvedScopeLabel =
        importedSourceFiles.length > 0
          ? `Đề từ file: ${importedSourceFiles.join(', ')}`
          : 'Đề tạo từ file tài liệu của cô';
    } else {
      if (examScopePreview.matchedLessons.length === 0) {
        setNotice({ type: 'err', text: 'Vui lòng chọn ít nhất 1 bài học hoặc chuyên đề để tạo đề thi.' });
        return;
      }

      pickedQuestions = buildExamQuestionPool(
        examScopePreview.matchedLessons,
        difficultyFilter,
        questionCount
      );
      if (pickedQuestions.length === 0) {
        setNotice({
          type: 'err',
          text: 'Không tìm thấy câu hỏi phù hợp mức độ đã chọn trong phạm vi này. Thầy/cô hãy chọn "Kết hợp Cơ bản & Nâng cao" hoặc mở rộng phạm vi bài học.',
        });
        return;
      }
    }

    // Resolve flexible assignment target
    let resolvedClassId = 'all';
    let resolvedClassName = 'Toàn trường (Mọi lớp)';
    let resolvedStudentIds: string[] = [];
    let resolvedStudentNames: string[] = [];

    if (assignTargetType === 'class') {
      const targetClass = classes.find((cl) => cl.id === targetClassId);
      if (!targetClass) {
        setNotice({ type: 'err', text: 'Vui lòng chọn lớp học cần giao kỳ thi (hoặc chọn Toàn trường).' });
        return;
      }
      resolvedClassId = targetClass.id;
      resolvedClassName = targetClass.name;
    } else if (assignTargetType === 'student_group') {
      if (assignedStudentIds.length === 0) {
        setNotice({ type: 'err', text: 'Vui lòng tích chọn ít nhất 1 học sinh trong nhóm cần giao bài.' });
        return;
      }
      const chosen = students.filter((st) => assignedStudentIds.includes(st.uid));
      resolvedClassId = 'group';
      resolvedClassName = `Nhóm ${chosen.length} học sinh`;
      resolvedStudentIds = chosen.map((s) => s.uid);
      resolvedStudentNames = chosen.map((s) => s.name);
    } else if (assignTargetType === 'individual') {
      const chosen = students.find((st) => st.uid === individualStudentId);
      if (!chosen) {
        setNotice({ type: 'err', text: 'Vui lòng chọn đích danh 1 học sinh để giao bài riêng.' });
        return;
      }
      resolvedClassId = 'individual';
      resolvedClassName = `Riêng em ${chosen.name}`;
      resolvedStudentIds = [chosen.uid];
      resolvedStudentNames = [chosen.name];
    }

    try {
      const newContest: Omit<ContestItem, 'id'> = {
        title: contestTitle.trim(),
        subject: contestSubject,
        examType,
        scopeLabel: resolvedScopeLabel,
        ...(examType === 'from_file' && importedSourceFiles.length > 0
          ? { sourceFileName: importedSourceFiles.join(', ') }
          : {}),
        difficultyFilter: examType === 'from_file' ? 'all' : difficultyFilter,
        durationMinutes,
        answerReviewMode,
        revealAnswersAfterDeadline:
          answerReviewMode === 'full_after_submit' ? false : revealAnswersAfterDeadline,
        shuffleQuestions,
        shuffleOptions,
        isTemplate: false,
        teacherId: currentUser.uid,
        teacherName: currentUser.name,
        assignTargetType,
        classId: resolvedClassId,
        className: resolvedClassName,
        assignedStudentIds: resolvedStudentIds,
        assignedStudentNames: resolvedStudentNames,
        startDate: new Date().toISOString().slice(0, 10),
        endDate: contestEndDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        questions: pickedQuestions,
        participantsCount: 0,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'contests'), newContest);
      const created: ContestItem = { id: docRef.id, ...newContest };
      // Publish privacy-safe reminder to LoginScreen announcement board
      await syncPublicContestAnnouncement(created);

      setContests((prev) => [created, ...prev]);
      setLastCreatedContest(created);
      setContestTitle('');
      setAssignedStudentIds([]);
      setIndividualStudentId('');
      setImportedQuestions([]);
      setImportedSourceFiles([]);
      setCreatingContest(false);
      setNotice({
        type: 'ok',
        text: `Đã phát đề "${created.title}" (${pickedQuestions.length} câu · ${durationMinutes} phút) tới ${getAssignTargetSummary(created)}! Hệ thống đã tự động tạo thông báo nhắc học sinh trên phần mềm.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    }
  };

  const getAssignedStudentsForContest = (contest: ContestItem): UserAccount[] => {
    return students.filter((st) => canStudentAccessContest(contest, st));
  };

  const startEditContest = (contest: ContestItem) => {
    setEditingContestId(contest.id);
    setEditTitle(contest.title);
    setEditEndDate(contest.endDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
    setEditDuration(contest.durationMinutes || 20);
    setEditReviewMode(contest.answerReviewMode || 'hints_only');
    setEditRevealAfterDeadline(Boolean(contest.revealAnswersAfterDeadline));
    setEditShuffleQuestions(contest.shuffleQuestions !== false);
    setEditShuffleOptions(contest.shuffleOptions !== false);
  };

  const handleSaveEditedContest = async (e: React.FormEvent, contest: ContestItem) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    setContestActionBusyId(contest.id);
    setNotice(null);
    try {
      const updates: Partial<ContestItem> = {
        title: editTitle.trim(),
        endDate: editEndDate,
        durationMinutes: editDuration,
        answerReviewMode: editReviewMode,
        revealAnswersAfterDeadline: editRevealAfterDeadline,
        shuffleQuestions: editShuffleQuestions,
        shuffleOptions: editShuffleOptions,
      };
      await updateDoc(doc(db, 'contests', contest.id), updates);
      const updatedContest: ContestItem = { ...contest, ...updates };
      await syncPublicContestAnnouncement(updatedContest);
      setContests((prev) => prev.map((item) => (item.id === contest.id ? updatedContest : item)));
      setEditingContestId(null);
      setNotice({ type: 'ok', text: `Đã cập nhật thông tin kỳ thi "${updatedContest.title}".` });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setContestActionBusyId(null);
    }
  };

  const handleToggleLockContest = async (contest: ContestItem) => {
    setContestActionBusyId(contest.id);
    setNotice(null);
    try {
      const nextLocked = !contest.isLocked;
      await updateDoc(doc(db, 'contests', contest.id), { isLocked: nextLocked });
      setContests((prev) =>
        prev.map((item) => (item.id === contest.id ? { ...item, isLocked: nextLocked } : item))
      );
      setNotice({
        type: 'ok',
        text: nextLocked
          ? `Đã khóa đề "${contest.title}" — học sinh không thể nộp thêm bài mới.`
          : `Đã mở lại đề "${contest.title}" cho học sinh vào làm bài.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setContestActionBusyId(null);
    }
  };

  const handleDuplicateContest = async (contest: ContestItem) => {
    if (!currentUser) return;
    setContestActionBusyId(contest.id);
    setNotice(null);
    try {
      const { id: _oldId, ...rest } = contest;
      const clonedPayload: Omit<ContestItem, 'id'> = {
        ...rest,
        title: `${contest.title} (Bản sao)`,
        teacherId: currentUser.uid,
        teacherName: currentUser.name,
        isLocked: false,
        isTemplate: false,
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        participantsCount: 0,
        createdAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, 'contests'), clonedPayload);
      const created: ContestItem = { id: docRef.id, ...clonedPayload };
      await syncPublicContestAnnouncement(created);
      setContests((prev) => [created, ...prev]);
      setLastCreatedContest(created);
      setNotice({
        type: 'ok',
        text: `Đã nhân bản thành công đề "${created.title}"! Thầy/cô có thể bấm "Sửa" để đổi tên hoặc hạn nộp.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setContestActionBusyId(null);
    }
  };

  const handleSaveContestAsTemplate = async (sourceContest: ContestItem) => {
    if (!currentUser) return;
    setContestActionBusyId(sourceContest.id);
    setNotice(null);
    try {
      const cleanQuestions = JSON.parse(JSON.stringify(sourceContest.questions || [])) as Question[];
      const templatePayload: Omit<ContestItem, 'id'> = {
        title: sourceContest.title,
        subject: sourceContest.subject,
        examType: 'from_file',
        scopeLabel: sourceContest.scopeLabel || `Đề mẫu (${cleanQuestions.length} câu)`,
        ...(sourceContest.sourceFileName ? { sourceFileName: sourceContest.sourceFileName } : {}),
        difficultyFilter: sourceContest.difficultyFilter || 'all',
        durationMinutes: sourceContest.durationMinutes || 20,
        answerReviewMode: sourceContest.answerReviewMode || 'hints_only',
        revealAnswersAfterDeadline: Boolean(sourceContest.revealAnswersAfterDeadline),
        shuffleQuestions: sourceContest.shuffleQuestions !== false,
        shuffleOptions: sourceContest.shuffleOptions !== false,
        isTemplate: true,
        teacherId: currentUser.uid,
        teacherName: currentUser.name,
        assignTargetType: 'class',
        classId: 'template',
        className: 'Kho đề mẫu',
        assignedStudentIds: [],
        assignedStudentNames: [],
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date().toISOString().slice(0, 10),
        questions: cleanQuestions,
        participantsCount: 0,
        createdAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, 'contests'), templatePayload);
      const createdTemplate: ContestItem = { id: docRef.id, ...templatePayload };
      setContests((prev) => [createdTemplate, ...prev]);
      setShowTemplateLibrary(true);
      setNotice({
        type: 'ok',
        text: `Đã lưu "${sourceContest.title}" vào Kho đề mẫu của cô (${cleanQuestions.length} câu). Cô có thể tái sử dụng để giao cho các lớp khác bất cứ lúc nào mà không tốn lượt AI!`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setContestActionBusyId(null);
    }
  };

  const handleSaveDraftAsTemplate = async () => {
    if (!currentUser) return;
    setNotice(null);
    let pickedQuestions: Question[] = [];
    let resolvedScopeLabel = examScopePreview.scopeLabel;

    if (examType === 'from_file') {
      if (importedQuestions.length === 0) {
        setNotice({
          type: 'err',
          text: 'Chưa có câu hỏi nào để lưu mẫu. Hãy tải file và tách câu hỏi trước nhé.',
        });
        return;
      }
      pickedQuestions = JSON.parse(JSON.stringify(importedQuestions)) as Question[];
      resolvedScopeLabel =
        importedSourceFiles.length > 0
          ? `Đề mẫu từ file: ${importedSourceFiles.join(', ')}`
          : 'Đề mẫu tạo từ file của cô';
    } else {
      pickedQuestions = buildExamQuestionPool(
        examScopePreview.matchedLessons,
        difficultyFilter,
        questionCount
      );
      if (pickedQuestions.length === 0) {
        setNotice({ type: 'err', text: 'Chưa chọn phạm vi bài học có câu hỏi để lưu mẫu.' });
        return;
      }
    }

    const titleToSave =
      contestTitle.trim() || `Đề mẫu ${contestSubject === 'math' ? 'Toán 4' : contestSubject === 'vietnamese' ? 'Tiếng Việt 4' : 'Tiếng Anh 4'} (${pickedQuestions.length} câu)`;

    setSavingTemplate(true);
    try {
      const templatePayload: Omit<ContestItem, 'id'> = {
        title: titleToSave,
        subject: contestSubject,
        examType: 'from_file',
        scopeLabel: resolvedScopeLabel,
        ...(importedSourceFiles.length > 0 ? { sourceFileName: importedSourceFiles.join(', ') } : {}),
        difficultyFilter: 'all',
        durationMinutes,
        answerReviewMode,
        revealAnswersAfterDeadline,
        shuffleQuestions,
        shuffleOptions,
        isTemplate: true,
        teacherId: currentUser.uid,
        teacherName: currentUser.name,
        assignTargetType: 'class',
        classId: 'template',
        className: 'Kho đề mẫu',
        assignedStudentIds: [],
        assignedStudentNames: [],
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date().toISOString().slice(0, 10),
        questions: pickedQuestions,
        participantsCount: 0,
        createdAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, 'contests'), templatePayload);
      const created: ContestItem = { id: docRef.id, ...templatePayload };
      setContests((prev) => [created, ...prev]);
      setShowTemplateLibrary(true);
      setNotice({
        type: 'ok',
        text: `Đã lưu "${titleToSave}" (${pickedQuestions.length} câu) vào Kho đề mẫu! Cô vẫn có thể bấm "Khởi Tạo & Phát Đề Thi Ngay" để giao luôn cho lớp.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleUseTemplateToAssign = (tpl: ContestItem) => {
    setContestSubject(tpl.subject);
    setContestTitle(tpl.title);
    setExamType('from_file');
    setImportedQuestions(JSON.parse(JSON.stringify(tpl.questions || [])) as Question[]);
    setImportedSourceFiles(tpl.sourceFileName ? [tpl.sourceFileName] : [`Kho đề mẫu: ${tpl.title}`]);
    setDurationMinutes(tpl.durationMinutes || 20);
    setAnswerReviewMode(tpl.answerReviewMode || 'hints_only');
    setRevealAnswersAfterDeadline(tpl.revealAnswersAfterDeadline !== false);
    setShuffleQuestions(tpl.shuffleQuestions !== false);
    setShuffleOptions(tpl.shuffleOptions !== false);
    setCreatingContest(true);
    setNotice({
      type: 'ok',
      text: `Đã nạp đề mẫu "${tpl.title}" (${tpl.questions.length} câu). Thầy/cô chỉ cần chọn lớp / nhóm học sinh và hạn nộp rồi bấm "Khởi Tạo & Phát Đề Thi Ngay"!`,
    });
  };

  const handleDeleteTemplate = async (tpl: ContestItem) => {
    setContestActionBusyId(tpl.id);
    setNotice(null);
    try {
      await deleteDoc(doc(db, 'contests', tpl.id));
      setContests((prev) => prev.filter((item) => item.id !== tpl.id));
      setNotice({ type: 'ok', text: `Đã xóa đề mẫu "${tpl.title}" khỏi Kho đề mẫu.` });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setContestActionBusyId(null);
    }
  };

  // Strict authorization scoping for students (class, group, individual, or all) & exclude saved templates
  const filteredContests = contests.filter((c) => !c.isTemplate && canStudentAccessContest(c, currentUser));
  const savedTemplates = contests.filter(
    (c) =>
      Boolean(c.isTemplate) &&
      (isAdmin || !currentUser || c.teacherId === currentUser.uid)
  );

  if (!visible) return null;

  const panelBody = (
      <div
        className={
          embedded
            ? 'bg-white border border-slate-200 rounded-2xl w-full flex flex-col overflow-hidden'
            : 'bg-white border border-slate-200 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl'
        }
      >
        {/* Header */}
        <div
          className={
            embedded
              ? 'px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-200 bg-white flex items-center justify-between gap-3'
              : 'bg-sky-700 px-4 py-4 sm:px-6 sm:py-5 text-white flex items-center justify-between gap-3'
          }
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={
                embedded
                  ? 'w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0'
                  : 'w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0'
              }
            >
              <School className={embedded ? 'w-5 h-5 text-sky-700' : 'w-6 h-6 text-white'} />
            </div>
            <div className="min-w-0">
              <h2
                className={
                  embedded
                    ? 'text-base sm:text-lg font-bold text-slate-900 leading-snug'
                    : 'text-base sm:text-lg font-bold leading-snug'
                }
              >
                {canManage
                  ? 'Quản Lý Lớp Học, Tài Khoản Học Sinh & Kỳ Thi'
                  : 'Kỳ Thi & Bài Tập Giáo Viên Giao'}
              </h2>
              <p className={embedded ? 'text-xs text-slate-500 mt-0.5' : 'text-xs text-sky-100 mt-0.5'}>
                {canManage
                  ? 'Tạo tài khoản học sinh đầy đủ hồ sơ, tạo lớp học, thêm học sinh vào lớp và giao kỳ thi linh hoạt'
                  : currentUser?.className
                    ? `Bài tập & kỳ thi dành cho học sinh ${currentUser.className}`
                    : 'Danh sách kỳ thi lớp đang mở'}
              </p>
            </div>
          </div>
          {!embedded && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Sub-tabs (Only shown when Teacher/Admin has multiple tabs) */}
        {canManage && (
          <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('classes')}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'classes'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <School className="w-4 h-4 shrink-0" />
              <span>Lớp học &amp; Xếp HS ({classes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'students'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>Tài khoản HS ({students.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contests')}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'contests'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>Kỳ thi &amp; Bài tập ({filteredContests.length})</span>
            </button>
            {worksheetScannerContent && (
              <button
                type="button"
                onClick={() => setActiveTab('scanner')}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'scanner'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ScanLine className="w-4 h-4 shrink-0" />
                <span>Quét phiếu bài tập</span>
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {notice && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium flex flex-wrap items-center justify-between gap-2 ${
                notice.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              <span>{notice.text}</span>
              {notice.type === 'ok' && lastCreatedContest && activeTab === 'contests' && (
                <button
                  type="button"
                  onClick={() =>
                    setZaloModalState({ contest: lastCreatedContest, mode: 'announce' })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer shrink-0"
                >
                  <MessageSquareShare className="w-3.5 h-3.5" />
                  <span>Tạo tin nhắn gửi nhóm Zalo ngay</span>
                </button>
              )}
            </div>
          )}

          {/* TAB 1: CLASSES & ADD STUDENTS INTO CLASS */}
          {activeTab === 'classes' && canManage && (
            <div className="space-y-6">
              {/* Create Class Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">1. Tạo lớp học mới</h3>
                    <p className="text-xs text-slate-500">
                      Tạo lớp trước rồi bấm chọn lớp để thêm các tài khoản học sinh vào lớp đó.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('students')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-sky-800 bg-sky-100 hover:bg-sky-200 rounded-xl cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Tạo tài khoản HS mới</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatingClass(!creatingClass)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{creatingClass ? 'Đóng form' : 'Tạo lớp mới'}</span>
                    </button>
                  </div>
                </div>

                {creatingClass && (
                  <form onSubmit={handleCreateClass} className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tên lớp học <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={className}
                          onChange={(e) => setClassName(e.target.value)}
                          placeholder="VD: Lớp 4A1"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mã lớp ngắn <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={classCode}
                          onChange={(e) => setClassCode(e.target.value)}
                          placeholder="VD: 4A1"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Trường học
                        </label>
                        <input
                          type="text"
                          value={classSchoolName}
                          onChange={(e) => setClassSchoolName(e.target.value)}
                          placeholder="VD: Tiểu học Lương Thế Vinh"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
                      >
                        Lưu lớp học
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Class Cards */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900">
                  2. Chọn lớp học để xem danh sách &amp; thêm học sinh ({classes.length} lớp)
                </h4>
                {loading ? (
                  <p className="text-sm text-slate-500 py-4 text-center">Đang tải danh sách lớp...</p>
                ) : classes.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl space-y-2">
                    <p className="text-sm font-semibold text-slate-700">Chưa có lớp học nào.</p>
                    <p className="text-xs text-slate-500">
                      Thầy/cô bấm nút <strong>"Tạo lớp mới"</strong> ở trên để bắt đầu quản lý lớp và thêm học sinh.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {classes.map((cl) => {
                      const classCount = students.filter((st) => st.classId === cl.id).length;
                      const isSelected = cl.id === activeClassId;
                      return (
                        <button
                          key={cl.id}
                          type="button"
                          onClick={() => {
                            setActiveClassId(cl.id);
                            setSelectedStudentUidsToAdd([]);
                          }}
                          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                            isSelected
                              ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200'
                              : 'bg-white border-slate-200 hover:border-sky-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h5 className="font-bold text-slate-900 text-base truncate">{cl.name}</h5>
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-sky-100 text-sky-800 shrink-0">
                              {cl.classCode}
                            </span>
                          </div>
                          {cl.schoolName && (
                            <p className="text-[11px] text-slate-500 truncate">{cl.schoolName}</p>
                          )}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                              <Users className="w-3.5 h-3.5 text-sky-600" />
                              {classCount} học sinh
                            </span>
                            <span className="text-[11px] font-bold text-sky-700">
                              {isSelected ? 'Đang chọn ✓' : 'Chọn lớp →'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Active Class Roster + Add Existing Students Into This Class */}
              {activeClassObj && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-slate-200">
                  {/* Left: Current Students in Active Class */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Học sinh đang ở trong {activeClassObj.name} ({activeClassStudents.length})
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Các em sẽ nhìn thấy kỳ thi được giao cho {activeClassObj.name}.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClassForStudent(activeClassObj.id);
                          if (activeClassObj.schoolName) {
                            setStudentSchool(activeClassObj.schoolName);
                          }
                          setActiveTab('students');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Tạo HS mới vào lớp này</span>
                      </button>
                    </div>

                    {activeClassStudents.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        Chưa có học sinh nào trong {activeClassObj.name}. Hãy chọn học sinh ở cột bên phải để thêm vào lớp!
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
                        {activeClassStudents.map((st) => (
                          <div key={st.uid} className="py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">{st.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                <span className="font-mono text-sky-700 font-semibold">
                                  {getDisplayLoginId(st.email, st.username)}
                                </span>
                                {st.dateOfBirth ? ` · NS: ${formatDateVN(st.dateOfBirth)}` : ''}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">{st.schoolName}</p>
                            </div>
                            <button
                              type="button"
                              disabled={assigningBusy}
                              onClick={() => handleRemoveStudentFromActiveClass(st)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer shrink-0 disabled:opacity-50"
                              title="Gỡ học sinh khỏi lớp này"
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                              <span>Gỡ</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: Add Existing Student Accounts Into Active Class */}
                  <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-sky-950">
                          Thêm tài khoản Học sinh vào {activeClassObj.name}
                        </h4>
                        <p className="text-[11px] text-sky-800/80">
                          Tích chọn nhiều học sinh hoặc bấm "+ Thêm" để xếp ngay vào lớp.
                        </p>
                      </div>
                      {selectedStudentUidsToAdd.length > 0 && (
                        <button
                          type="button"
                          disabled={assigningBusy}
                          onClick={handleAddSelectedStudentsToActiveClass}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer disabled:opacity-50 shadow-xs"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Thêm {selectedStudentUidsToAdd.length} em vào lớp</span>
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={addStudentSearch}
                        onChange={(e) => setAddStudentSearch(e.target.value)}
                        placeholder="Tìm theo họ tên, tên đăng nhập hoặc trường..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                      />
                    </div>

                    {availableStudentsForActiveClass.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200 space-y-2">
                        <p>Không còn tài khoản học sinh nào ngoài {activeClassObj.name}.</p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedClassForStudent(activeClassObj.id);
                            setActiveTab('students');
                          }}
                          className="px-3 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
                        >
                          + Sang tab Tạo tài khoản Học sinh
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-sky-100 bg-white border border-sky-100 rounded-xl max-h-72 overflow-y-auto px-3">
                        {availableStudentsForActiveClass.map((st) => {
                          const checked = selectedStudentUidsToAdd.includes(st.uid);
                          return (
                            <div key={st.uid} className="py-2.5 flex items-center justify-between gap-2">
                              <label className="flex items-start gap-2.5 min-w-0 cursor-pointer flex-1">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedStudentUidsToAdd((prev) => [...prev, st.uid]);
                                    } else {
                                      setSelectedStudentUidsToAdd((prev) =>
                                        prev.filter((id) => id !== st.uid)
                                      );
                                    }
                                  }}
                                  className="mt-1 rounded border-slate-300 text-sky-600 cursor-pointer"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-bold text-slate-900 truncate">
                                      {st.name}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                        st.className
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'bg-slate-100 text-slate-600'
                                      }`}
                                    >
                                      {st.className ? `Đang ở ${st.className}` : 'Chưa xếp lớp'}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    <span className="font-mono text-sky-700">
                                      {getDisplayLoginId(st.email, st.username)}
                                    </span>
                                    {st.dateOfBirth ? ` · ${formatDateVN(st.dateOfBirth)}` : ''}
                                  </p>
                                </div>
                              </label>
                              <button
                                type="button"
                                disabled={assigningBusy}
                                onClick={() => handleQuickAddSingleStudentToActiveClass(st)}
                                className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer shrink-0 disabled:opacity-50"
                              >
                                + Thêm
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CREATE & MANAGE STUDENT ACCOUNTS */}
          {activeTab === 'students' && canManage && (
            <div className="space-y-6">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-sky-600" />
                      <span>Tạo tài khoản cho Học sinh</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Mật khẩu mặc định là <strong className="font-mono text-slate-800">{DEFAULT_STUDENT_PASSWORD}</strong> (có thể sửa). Có thể chọn lớp ngay hoặc xếp lớp sau.
                    </p>
                  </div>
                  <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setStudentCreateMode('single')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                        studentCreateMode === 'single'
                          ? 'bg-white text-sky-700 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Tạo từng học sinh
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentCreateMode('bulk')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1 ${
                        studentCreateMode === 'bulk'
                          ? 'bg-white text-sky-700 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <ListPlus className="w-3.5 h-3.5" />
                      <span>Tạo nhanh nhiều HS</span>
                    </button>
                  </div>
                </div>

                {studentCreateMode === 'single' ? (
                  <form onSubmit={handleCreateSingleStudent} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Họ và tên học sinh <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={studentName}
                          onChange={(e) => handleStudentNameChange(e.target.value)}
                          placeholder="VD: Nguyễn Minh Quân"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Học sinh trường <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={studentSchool}
                          onChange={(e) => setStudentSchool(e.target.value)}
                          placeholder="VD: Tiểu học Lương Thế Vinh"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Lớp học
                        </label>
                        <select
                          value={selectedClassForStudent}
                          onChange={(e) => handleSelectClassForStudent(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        >
                          <option value="">-- Chưa xếp lớp (thêm vào lớp sau) --</option>
                          {classes.map((cl) => (
                            <option key={cl.id} value={cl.id}>
                              {cl.name} ({cl.classCode})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Ngày tháng năm sinh
                        </label>
                        <div className="relative">
                          <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                          <input
                            type="date"
                            value={studentDob}
                            onChange={(e) => setStudentDob(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tên đăng nhập <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={studentUsername}
                          onChange={(e) => setStudentUsername(e.target.value)}
                          placeholder="VD: 4a1.minhquan"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mật khẩu (mặc định {DEFAULT_STUDENT_PASSWORD}) <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          minLength={6}
                          value={studentPassword}
                          onChange={(e) => setStudentPassword(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <p className="text-[11px] text-slate-500">
                        Học sinh chỉ cần gõ <strong>Tên đăng nhập</strong> và <strong>Mật khẩu</strong> trên màn hình đăng nhập (không cần gõ @gmail.com).
                      </p>
                      <button
                        type="submit"
                        disabled={bulkCreating}
                        className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer disabled:opacity-50 shadow-xs"
                      >
                        {bulkCreating ? 'Đang tạo tài khoản...' : 'Tạo Tài Khoản Học Sinh'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleBulkCreateStudents} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Học sinh trường <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={studentSchool}
                          onChange={(e) => setStudentSchool(e.target.value)}
                          placeholder="Tiểu học Lương Thế Vinh"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Xếp vào lớp học
                        </label>
                        <select
                          value={selectedClassForStudent}
                          onChange={(e) => handleSelectClassForStudent(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        >
                          <option value="">-- Chưa xếp lớp (xếp lớp sau) --</option>
                          {classes.map((cl) => (
                            <option key={cl.id} value={cl.id}>
                              {cl.name} ({cl.classCode})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mật khẩu mặc định chung
                        </label>
                        <input
                          type="text"
                          required
                          minLength={6}
                          value={studentPassword}
                          onChange={(e) => setStudentPassword(e.target.value)}
                          placeholder={DEFAULT_STUDENT_PASSWORD}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Dán danh sách học sinh (mỗi dòng: <code>Họ và tên</code> hoặc <code>Họ và tên | dd/mm/yyyy</code>)
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={bulkNamesText}
                        onChange={(e) => setBulkNamesText(e.target.value)}
                        placeholder={
                          'Nguyễn Minh Quân | 15/08/2016\nTrần Gia Hân | 22/11/2016\nLê Hoàng Nam\nPhạm Bảo Ngọc | 04/03/2016'
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Hệ thống tự sinh tên đăng nhập ngắn không trùng lặp và đặt mật khẩu mặc định <code className="font-bold">{studentPassword}</code>.
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={bulkCreating}
                        className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer disabled:opacity-50 shadow-xs"
                      >
                        {bulkCreating ? 'Đang khởi tạo danh sách...' : 'Tạo Nhanh Danh Sách Học Sinh'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Newly Created Credentials Table */}
                {createdCredentials.length > 0 && (
                  <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="text-xs font-bold text-emerald-900">
                        Bảng tài khoản vừa cấp ({createdCredentials.length} dòng)
                      </h5>
                      <button
                        type="button"
                        onClick={handleCopyCredentialsTable}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
                      >
                        {copiedTable ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedTable ? 'Đã sao chép bảng!' : 'Sao chép gửi Zalo / Excel'}</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <th className="py-2 px-2.5">Họ và tên</th>
                            <th className="py-2 px-2.5">Ngày sinh</th>
                            <th className="py-2 px-2.5">Trường</th>
                            <th className="py-2 px-2.5">Lớp</th>
                            <th className="py-2 px-2.5">Tên đăng nhập</th>
                            <th className="py-2 px-2.5">Mật khẩu</th>
                            <th className="py-2 px-2.5">Trạng thái</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {createdCredentials.map((row, idx) => (
                            <tr key={`${row.username}-${idx}`}>
                              <td className="py-2 px-2.5 font-semibold text-slate-900">{row.name}</td>
                              <td className="py-2 px-2.5 text-slate-600">{formatDateVN(row.dateOfBirth)}</td>
                              <td className="py-2 px-2.5 text-slate-600">{row.schoolName}</td>
                              <td className="py-2 px-2.5 text-slate-600">{row.className}</td>
                              <td className="py-2 px-2.5 font-mono font-bold text-sky-700">{row.username}</td>
                              <td className="py-2 px-2.5 font-mono text-slate-800">{row.password}</td>
                              <td className="py-2 px-2.5">
                                {row.status === 'ok' ? (
                                  <span className="text-emerald-700 font-semibold">✓ Thành công</span>
                                ) : (
                                  <span className="text-rose-600">{row.errorText || 'Lỗi'}</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Full Student Directory with Inline Class Assignment */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    Danh sách toàn bộ tài khoản Học sinh ({filteredStudentDirectory.length})
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={studentListSearch}
                        onChange={(e) => setStudentListSearch(e.target.value)}
                        placeholder="Tìm học sinh..."
                        className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none w-48"
                      />
                    </div>
                    <select
                      value={studentListClassFilter}
                      onChange={(e) => setStudentListClassFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                    >
                      <option value="all">Tất cả các lớp</option>
                      <option value="unassigned">Chưa xếp lớp</option>
                      {classes.map((cl) => (
                        <option key={cl.id} value={cl.id}>
                          {cl.name} ({cl.classCode})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={filteredStudentDirectory.length === 0}
                      onClick={() => {
                        const clsObj = classes.find((cl) => cl.id === studentListClassFilter);
                        const label = clsObj ? clsObj.name : 'Toàn bộ học sinh';
                        exportClassSummaryToCsv(label, filteredStudentDirectory, submissions);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl cursor-pointer disabled:opacity-50"
                      title="Xuất bảng tổng hợp học tập và điểm thi đua ra file Excel (.csv)"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Xuất Excel (.csv)</span>
                    </button>
                  </div>
                </div>

                {filteredStudentDirectory.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-slate-200">
                    Chưa có học sinh nào khớp bộ lọc hiện tại.
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <th className="py-2.5 px-3">Họ và tên</th>
                          <th className="py-2.5 px-3">Ngày sinh</th>
                          <th className="py-2.5 px-3">Trường học</th>
                          <th className="py-2.5 px-3">Tên đăng nhập</th>
                          <th className="py-2.5 px-3">Xếp vào lớp</th>
                          <th className="py-2.5 px-3 text-right">Báo cáo tuần</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredStudentDirectory.map((st) => (
                          <tr key={st.uid} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-bold text-slate-900">{st.name}</td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {formatDateVN(st.dateOfBirth)}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">{st.schoolName || '—'}</td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-sky-700">
                              {getDisplayLoginId(st.email, st.username)}
                            </td>
                            <td className="py-2.5 px-3">
                              <select
                                value={st.classId || ''}
                                disabled={assigningBusy}
                                onChange={(e) => handleInlineChangeStudentClass(st, e.target.value)}
                                className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none disabled:opacity-50"
                              >
                                <option value="">Chưa xếp lớp</option>
                                {classes.map((cl) => (
                                  <option key={cl.id} value={cl.id}>
                                    {cl.name} ({cl.classCode})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => setReportStudent(st)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg cursor-pointer"
                                title="Tạo phiếu nhận xét tuần gửi Zalo Phụ huynh"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Phiếu gửi PH</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: FLEXIBLE CONTEST BUILDER & EXAM LIST */}
          {activeTab === 'contests' && (
            <div className="space-y-6">
              {canManage && (
                <div className="bg-sky-50/80 border border-sky-200 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-sky-950 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-sky-600" />
                        <span>Tạo Kỳ Thi &amp; Giao Bài Linh Hoạt</span>
                      </h3>
                      <p className="text-xs text-sky-800/80">
                        Tạo đề từ kho SGK (chuyên đề, từ bài đến bài, giữa kỳ, cuối kỳ) hoặc tải trực tiếp file đề Word (.docx), PDF, Ảnh của cô để giao cho lớp.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {onOpenParentSettings && (
                        <button
                          type="button"
                          onClick={onOpenParentSettings}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl cursor-pointer"
                          title="Quản lý báo cáo, sao lưu và chế độ hiển thị Thông tư 27/2020"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                          <span>Góc Phụ Huynh &amp; Cài đặt</span>
                        </button>
                      )}
                      {worksheetScannerContent && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('scanner')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-sky-900 bg-white hover:bg-sky-100 border border-sky-300 rounded-xl cursor-pointer"
                        >
                          <ScanLine className="w-4 h-4 text-sky-600" />
                          <span>Quét phiếu bài tập</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowTemplateLibrary((v) => !v)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border cursor-pointer ${
                          showTemplateLibrary
                            ? 'bg-amber-600 text-white border-amber-700'
                            : 'text-amber-900 bg-amber-50 hover:bg-amber-100 border-amber-300'
                        }`}
                      >
                        <FolderArchive className="w-4 h-4" />
                        <span>Kho đề mẫu ({savedTemplates.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExamType('from_file');
                          setCreatingContest(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-indigo-900 bg-indigo-100 hover:bg-indigo-200 border border-indigo-200 rounded-xl cursor-pointer"
                      >
                        <FileUp className="w-4 h-4 text-indigo-700" />
                        <span>Tạo đề từ File (DOCX / PDF / Ảnh)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreatingContest(!creatingContest)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer shadow-xs"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{creatingContest ? 'Đóng form tạo đề' : 'Tạo kỳ thi mới'}</span>
                      </button>
                    </div>
                  </div>

                  {creatingContest && (
                    <form onSubmit={handleCreateContest} className="space-y-5 pt-3 border-t border-sky-200">
                      {/* Step 1: Subject & Title */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            1. Môn học
                          </label>
                          <select
                            value={contestSubject}
                            onChange={(e) => setContestSubject(e.target.value as Subject)}
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                          >
                            <option value="math">Toán lớp 4</option>
                            <option value="vietnamese">Tiếng Việt 4</option>
                            <option value="english">Tiếng Anh 4</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Tên kỳ thi / Đề kiểm tra <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={contestTitle}
                            onChange={(e) => setContestTitle(e.target.value)}
                            placeholder="VD: Kiểm tra Giữa HK1 Toán 4 · Hoặc: Ôn tập Phân số nhóm bồi dưỡng"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Step 2: Flexible Exam Type Selector */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700">
                          2. Chọn hình thức &amp; phạm vi kiến thức
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {EXAM_TYPE_OPTIONS.map((opt) => {
                            const active = examType === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setExamType(opt.id)}
                                className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                                  active
                                    ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400'
                                }`}
                              >
                                <div className="font-bold">{opt.label}</div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Scope-specific controls */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                          {examType === 'lesson_range' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Từ bài học:
                                </label>
                                <select
                                  value={fromLessonIdx}
                                  onChange={(e) => {
                                    const nextFrom = Number(e.target.value);
                                    setFromLessonIdx(nextFrom);
                                    if (nextFrom > toLessonIdx) setToLessonIdx(nextFrom);
                                  }}
                                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                                >
                                  {subjectLessons.map((l, idx) => (
                                    <option key={l.id} value={idx}>
                                      Tuần {l.weekEnd ? `${l.week}–${l.weekEnd}` : l.week} · {l.title}
                                      {l.periods ? ` (${l.periods} tiết)` : ''}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Đến bài học:
                                </label>
                                <select
                                  value={toLessonIdx}
                                  onChange={(e) => {
                                    const nextTo = Number(e.target.value);
                                    setToLessonIdx(nextTo);
                                    if (nextTo < fromLessonIdx) setFromLessonIdx(nextTo);
                                  }}
                                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                                >
                                  {subjectLessons.map((l, idx) => (
                                    <option key={l.id} value={idx}>
                                      Tuần {l.weekEnd ? `${l.week}–${l.weekEnd}` : l.week} · {l.title}
                                      {l.periods ? ` (${l.periods} tiết)` : ''}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          )}

                          {examType === 'topic' && (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-slate-700">
                                Chọn 1 hoặc nhiều chuyên đề ({selectedTopics.length} đang chọn):
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {availableTopics.map((topic) => {
                                  const picked = selectedTopics.includes(topic);
                                  return (
                                    <button
                                      key={topic}
                                      type="button"
                                      onClick={() => {
                                        setSelectedTopics((prev) =>
                                          picked ? prev.filter((t) => t !== topic) : [...prev, topic]
                                        );
                                      }}
                                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                                        picked
                                          ? 'bg-emerald-600 text-white border-emerald-700'
                                          : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-sky-400'
                                      }`}
                                    >
                                      {picked ? '✓ ' : '+ '}
                                      {topic}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {examType === 'custom_lessons' && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold text-slate-700">
                                  Tích chọn các bài học muốn ghép vào đề ({selectedCustomLessonIds.length} bài):
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setSelectedCustomLessonIds([])}
                                  className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                                >
                                  Bỏ chọn tất cả
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
                                {subjectLessons.map((l) => {
                                  const checked = selectedCustomLessonIds.includes(l.id);
                                  return (
                                    <label
                                      key={l.id}
                                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer ${
                                        checked
                                          ? 'bg-sky-50 border-sky-300 text-sky-900 font-semibold'
                                          : 'bg-white border-slate-200 text-slate-700'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setSelectedCustomLessonIds((prev) => [...prev, l.id]);
                                          } else {
                                            setSelectedCustomLessonIds((prev) =>
                                              prev.filter((id) => id !== l.id)
                                            );
                                          }
                                        }}
                                        className="rounded border-slate-300 text-sky-600"
                                      />
                                      <span className="truncate">
                                        T{l.weekEnd ? `${l.week}–${l.weekEnd}` : l.week}: {l.title}
                                        {l.periods ? ` (${l.periods} tiết)` : ''}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {(examType === 'midterm_hk1' ||
                            examType === 'final_hk1' ||
                            examType === 'midterm_hk2' ||
                            examType === 'final_hk2') && (
                            <div className="space-y-2 text-xs text-slate-700">
                              <p className="font-semibold text-sky-900 flex items-center gap-1.5">
                                <BookOpen className="w-4 h-4 text-sky-600" />
                                <span>{examScopePreview.scopeLabel}</span>
                              </p>
                              {examType === 'final_hk2' && (
                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={includeFullYearForFinalHk2}
                                    onChange={(e) => setIncludeFullYearForFinalHk2(e.target.checked)}
                                    className="rounded border-slate-300 text-sky-600"
                                  />
                                  <span>Tổng hợp kiến thức Cả năm học (bao gồm cả Học kì 1 + Học kì 2)</span>
                                </label>
                              )}
                            </div>
                          )}

                          {examType === 'from_file' && (
                            <FileExamQuestionEditor
                              subject={contestSubject}
                              questions={importedQuestions}
                              sourceFileNames={importedSourceFiles}
                              onChangeQuestions={setImportedQuestions}
                              onChangeSourceFileNames={setImportedSourceFiles}
                              onAutoFillMetadata={({ title, subject }) => {
                                if (title && !contestTitle.trim()) {
                                  setContestTitle(title);
                                }
                                if (subject) {
                                  setContestSubject(subject);
                                }
                              }}
                            />
                          )}

                          {/* Live bank summary */}
                          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-slate-600">
                              Phạm vi:{' '}
                              <strong className="text-slate-900">
                                {examType === 'from_file'
                                  ? importedSourceFiles.length > 0
                                    ? `Đề từ file: ${importedSourceFiles.join(', ')}`
                                    : 'Chưa tải file đề thi'
                                  : examScopePreview.scopeLabel}
                              </strong>
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                              {examType === 'from_file'
                                ? `${importedQuestions.length} câu hỏi đã sẵn sàng phát đề`
                                : `${examScopePreview.matchedLessons.length} bài học · ${examScopePreview.availableCount} câu hỏi khả dụng`}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Step 3: Exam Config (Count, Difficulty, Duration, Due Date) */}
                      <div
                        className={`grid grid-cols-2 ${
                          examType === 'from_file' ? 'sm:grid-cols-2' : 'sm:grid-cols-4'
                        } gap-3`}
                      >
                        {examType !== 'from_file' && (
                          <>
                            <div>
                              <label className="block text-xs font-bold text-slate-700 mb-1">
                                Số câu hỏi
                              </label>
                              <select
                                value={questionCount}
                                onChange={(e) => setQuestionCount(Number(e.target.value))}
                                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none"
                              >
                                {[5, 8, 10, 12, 15, 20, 25, 30].map((n) => (
                                  <option key={n} value={n}>
                                    {n} câu hỏi
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-700 mb-1">
                                Mức độ kiến thức
                              </label>
                              <select
                                value={difficultyFilter}
                                onChange={(e) =>
                                  setDifficultyFilter(e.target.value as 'all' | 'basic' | 'advanced')
                                }
                                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none"
                              >
                                <option value="all">Kết hợp Cơ bản &amp; Nâng cao</option>
                                <option value="basic">Chỉ Cơ bản (Ôn tập / Phụ đạo)</option>
                                <option value="advanced">Chỉ Nâng cao (Bồi dưỡng HSG)</option>
                              </select>
                            </div>
                          </>
                        )}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Thời gian làm bài
                          </label>
                          <select
                            value={durationMinutes}
                            onChange={(e) => setDurationMinutes(Number(e.target.value))}
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none"
                          >
                            {[10, 15, 20, 30, 40, 45, 60].map((m) => (
                              <option key={m} value={m}>
                                {m} phút
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Hạn nộp bài
                          </label>
                          <input
                            type="date"
                            value={contestEndDate}
                            onChange={(e) => setContestEndDate(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Anti-answer-peek / Answer Review Mode Selector */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <Shield className="w-4 h-4 text-indigo-600" />
                          <span>Chế độ hiển thị đáp án sau khi học sinh nộp bài (Chống chép đáp án)</span>
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          {ANSWER_REVIEW_MODE_OPTIONS.map((opt) => {
                            const active = answerReviewMode === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setAnswerReviewMode(opt.id)}
                                className={`text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                                  active
                                    ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-300'
                                    : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300'
                                }`}
                              >
                                <div className="text-xs font-bold text-slate-900">{opt.shortLabel}</div>
                                <p className="text-[11px] text-slate-600 leading-snug">{opt.description}</p>
                              </button>
                            );
                          })}
                        </div>
                        {answerReviewMode !== 'full_after_submit' && (
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                            <input
                              type="checkbox"
                              checked={revealAnswersAfterDeadline}
                              onChange={(e) => setRevealAnswersAfterDeadline(e.target.checked)}
                              className="rounded border-slate-300 text-indigo-600"
                            />
                            <span>Tự động mở đáp án &amp; lời giải sau khi hết hạn nộp bài ({formatDateVN(contestEndDate)})</span>
                          </label>
                        )}
                      </div>

                      {/* Anti-Cheat Shuffling Options */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <Shuffle className="w-4 h-4 text-emerald-600" />
                          <span>Trộn đề tự động khi học sinh vào thi (Mỗi em &amp; mỗi lần thi lại một mã đề khác nhau)</span>
                        </label>
                        <div className="flex flex-wrap items-center gap-5 pt-0.5">
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={shuffleQuestions}
                              onChange={(e) => setShuffleQuestions(e.target.checked)}
                              className="rounded border-slate-300 text-emerald-600"
                            />
                            <span>Trộn thứ tự câu hỏi</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={shuffleOptions}
                              onChange={(e) => setShuffleOptions(e.target.checked)}
                              className="rounded border-slate-300 text-emerald-600"
                            />
                            <span>Trộn thứ tự đáp án A / B / C / D</span>
                          </label>
                        </div>
                      </div>

                      {/* Step 4: Flexible Assignment Target (Class / Student Group / Individual / All) */}
                      <div className="space-y-2.5">
                        <label className="block text-xs font-bold text-slate-700">
                          3. Đối tượng giao bài (Linh hoạt theo lớp, nhóm HS hoặc từng em)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(
                            [
                              { id: 'class', label: '🏫 Giao cả lớp' },
                              { id: 'student_group', label: '👥 Nhóm học sinh' },
                              { id: 'individual', label: '👤 Riêng 1 học sinh' },
                              { id: 'all', label: '🌐 Toàn trường' },
                            ] as { id: ContestAssignTarget; label: string }[]
                          ).map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setAssignTargetType(t.id)}
                              className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                                assignTargetType === t.id
                                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                                  : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-400'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {assignTargetType === 'class' && (
                          <select
                            value={targetClassId}
                            onChange={(e) => setTargetClassId(e.target.value)}
                            className="w-full sm:w-80 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                          >
                            <option value="">-- Chọn lớp cần giao bài --</option>
                            {classes.map((cl) => (
                              <option key={cl.id} value={cl.id}>
                                {cl.name} ({cl.classCode})
                              </option>
                            ))}
                          </select>
                        )}

                        {assignTargetType === 'student_group' && (
                          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  value={groupFilterClassId}
                                  onChange={(e) => setGroupFilterClassId(e.target.value)}
                                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none"
                                >
                                  <option value="all">Lọc mọi lớp</option>
                                  {classes.map((cl) => (
                                    <option key={cl.id} value={cl.id}>
                                      {cl.name}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={groupStudentSearch}
                                  onChange={(e) => setGroupStudentSearch(e.target.value)}
                                  placeholder="Tìm học sinh..."
                                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none w-44"
                                />
                              </div>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-bold text-emerald-700">
                                  Đã chọn {assignedStudentIds.length} HS
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAssignedStudentIds(studentsForGroupPicker.map((s) => s.uid))
                                  }
                                  className="text-sky-700 font-semibold hover:underline cursor-pointer"
                                >
                                  Chọn hết
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAssignedStudentIds([])}
                                  className="text-rose-600 font-semibold hover:underline cursor-pointer"
                                >
                                  Xóa chọn
                                </button>
                              </div>
                            </div>

                            {studentsForGroupPicker.length === 0 ? (
                              <p className="text-xs text-slate-500 py-3 text-center">
                                Chưa có tài khoản học sinh nào phù hợp.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto">
                                {studentsForGroupPicker.map((st) => {
                                  const checked = assignedStudentIds.includes(st.uid);
                                  return (
                                    <label
                                      key={st.uid}
                                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                                        checked
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                                          : 'bg-white border-slate-200 text-slate-700'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setAssignedStudentIds((prev) => [...prev, st.uid]);
                                          } else {
                                            setAssignedStudentIds((prev) =>
                                              prev.filter((id) => id !== st.uid)
                                            );
                                          }
                                        }}
                                        className="rounded border-slate-300 text-emerald-600"
                                      />
                                      <span className="truncate">
                                        {st.name}
                                        {st.className ? ` (${st.className})` : ''}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {assignTargetType === 'individual' && (
                          <select
                            value={individualStudentId}
                            onChange={(e) => setIndividualStudentId(e.target.value)}
                            className="w-full sm:w-96 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                          >
                            <option value="">-- Chọn đích danh 1 học sinh --</option>
                            {students.map((st) => (
                              <option key={st.uid} value={st.uid}>
                                {st.name} · {st.className || 'Chưa xếp lớp'} (
                                {getDisplayLoginId(st.email, st.username)})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-sky-200">
                        <button
                          type="button"
                          disabled={savingTemplate}
                          onClick={handleSaveDraftAsTemplate}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl cursor-pointer disabled:opacity-50"
                          title="Lưu bộ câu hỏi này vào Kho đề mẫu để dùng lại cho các lớp khác mà không tốn lượt AI"
                        >
                          <BookmarkPlus className="w-4 h-4" />
                          <span>{savingTemplate ? 'Đang lưu mẫu...' : 'Lưu vào Kho đề mẫu'}</span>
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer shadow-xs"
                        >
                          Khởi Tạo &amp; Phát Đề Thi Ngay
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Reusable Teacher Template Library Drawer */}
                  {showTemplateLibrary && (
                    <div className="mt-3 pt-4 border-t border-sky-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <FolderArchive className="w-4 h-4 text-amber-600" />
                            <span>Kho đề mẫu tái sử dụng ({savedTemplates.length} đề)</span>
                          </h4>
                          <p className="text-xs text-slate-600">
                            Lưu sẵn các đề thi đã tách từ Word/PDF/Ảnh hoặc đề hay của cô để giao lại cho nhiều lớp khác với 1 cú bấm (0 lượt AI). Học sinh không nhìn thấy kho này.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowTemplateLibrary(false)}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          Thu gọn
                        </button>
                      </div>

                      {savedTemplates.length === 0 ? (
                        <div className="p-4 bg-white border border-dashed border-amber-300 rounded-xl text-xs text-slate-600 text-center">
                          Chưa có đề mẫu nào. Thầy/cô có thể bấm <strong>&ldquo;Lưu mẫu&rdquo;</strong> trên bất kỳ đề thi nào bên dưới hoặc khi đang tạo đề từ File!
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {savedTemplates.map((tpl) => (
                            <div
                              key={tpl.id}
                              className="p-3.5 bg-white border border-amber-200 rounded-xl flex flex-col justify-between gap-2.5 shadow-xs"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-900">
                                    {tpl.subject === 'math'
                                      ? 'Toán 4'
                                      : tpl.subject === 'vietnamese'
                                        ? 'Tiếng Việt 4'
                                        : 'Tiếng Anh 4'}
                                  </span>
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    {tpl.questions.length} câu · {tpl.durationMinutes || 20} phút
                                  </span>
                                </div>
                                <h5 className="text-sm font-bold text-slate-900 leading-snug">
                                  {tpl.title}
                                </h5>
                                {tpl.scopeLabel && (
                                  <p className="text-[11px] text-slate-500 line-clamp-1">
                                    {tpl.scopeLabel}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() => handleUseTemplateToAssign(tpl)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
                                >
                                  <CopyPlus className="w-3.5 h-3.5" />
                                  <span>Giao đề này cho lớp khác</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={contestActionBusyId === tpl.id}
                                  onClick={() => handleDeleteTemplate(tpl)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer disabled:opacity-50"
                                  title="Xóa đề mẫu này"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Xóa</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Contests List */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Danh sách kỳ thi &amp; bài giao ({filteredContests.length})
                </h3>
                {loading ? (
                  <p className="text-sm text-slate-500 py-6 text-center">Đang tải dữ liệu...</p>
                ) : filteredContests.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-slate-200">
                    Chưa có kỳ thi nào dành cho bạn.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredContests.map((c) => {
                      const contestSubs = submissions.filter((s) => s.contestId === c.id);
                      const myBestSub =
                        currentUser?.role === 'student'
                          ? contestSubs
                              .filter((s) => s.userId === currentUser.uid)
                              .sort((a, b) => b.score / Math.max(1, b.total) - a.score / Math.max(1, a.total))[0]
                          : null;
                      const showResults = expandedResultsContestId === c.id;

                      const dueInfo = getDeadlineBadgeInfo(c.endDate);
                      const bestScore10 = myBestSub
                        ? Math.round((myBestSub.score / Math.max(1, myBestSub.total)) * 100) / 10
                        : null;

                      return (
                        <div
                          key={c.id}
                          className="p-4 sm:p-5 border border-slate-200 rounded-2xl bg-white space-y-3.5 shadow-xs hover:border-sky-300 transition-colors"
                        >
                          {/* Row 1: Compact Metadata Strip + Single Status Badge */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 min-w-0">
                              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-sky-100 text-sky-800 whitespace-nowrap">
                                {c.subject === 'math'
                                  ? 'Toán 4'
                                  : c.subject === 'vietnamese'
                                    ? 'Tiếng Việt 4'
                                    : 'Tiếng Anh 4'}
                              </span>
                              <span className="font-semibold text-indigo-700 whitespace-nowrap">
                                {getExamTypeShortLabel(c.examType)}
                              </span>
                              <span className="text-slate-300" aria-hidden="true">·</span>
                              <span className="font-semibold text-amber-800 whitespace-nowrap">
                                {getAssignTargetSummary(c)}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {c.isLocked ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-100 text-rose-800 whitespace-nowrap">
                                  <Lock className="w-3 h-3" />
                                  Đã khóa
                                </span>
                              ) : bestScore10 !== null ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800 whitespace-nowrap">
                                  ✓ Đã thi: {bestScore10}/10 điểm
                                </span>
                              ) : (
                                <span
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                                    dueInfo.expired
                                      ? 'bg-slate-100 text-slate-600'
                                      : dueInfo.urgent
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  }`}
                                >
                                  {dueInfo.label}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Row 2: Full-width Title & Scope + Desktop Actions */}
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3.5">
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words">
                                {c.title}
                              </h4>
                              {c.scopeLabel && (
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  Phạm vi: <strong className="text-slate-800">{c.scopeLabel}</strong>
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 pt-1">
                                <span className="whitespace-nowrap">
                                  GV: <strong className="font-semibold text-slate-700">{c.teacherName}</strong>
                                </span>
                                <span className="whitespace-nowrap">
                                  {c.questions.length} câu · {c.durationMinutes || 20} phút
                                </span>
                                <span className="whitespace-nowrap">
                                  Hạn nộp: <strong className="font-semibold text-slate-700">{formatDateVN(c.endDate)}</strong>
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 whitespace-nowrap">
                                  <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                  {getAnswerReviewModeShortLabel(c.answerReviewMode)}
                                </span>
                                {(c.shuffleQuestions !== false || c.shuffleOptions !== false) && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 whitespace-nowrap">
                                    <Shuffle className="w-3 h-3 shrink-0" />
                                    Trộn đề
                                  </span>
                                )}
                                {c.difficultyFilter && c.difficultyFilter !== 'all' && (
                                  <span className="font-semibold text-amber-700 whitespace-nowrap">
                                    Mức độ: {c.difficultyFilter === 'basic' ? 'Cơ bản' : 'Nâng cao'}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons: Full-width balanced row on mobile, right-aligned on desktop */}
                            {!canManage ? (
                              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 pt-2 border-t border-slate-100 lg:border-t-0 lg:pt-0 shrink-0">
                                {onPrintContest && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onPrintContest(c);
                                      onClose();
                                    }}
                                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap"
                                    title="Xem bản in giấy"
                                  >
                                    <Printer className="w-4 h-4 shrink-0" />
                                    <span>In đề</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={Boolean(c.isLocked)}
                                  onClick={() => {
                                    onOpenTestContest(c);
                                    onClose();
                                  }}
                                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer shadow-xs disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${
                                    onPrintContest ? '' : 'col-span-2'
                                  }`}
                                >
                                  <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                                  <span>
                                    {c.isLocked
                                      ? 'Đã khóa đề'
                                      : myBestSub
                                        ? 'Thi lại'
                                        : 'Vào thi ngay'}
                                  </span>
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 lg:border-t-0 lg:pt-0 lg:justify-end shrink-0">
                                <button
                                  type="button"
                                  disabled={contestActionBusyId === c.id}
                                  onClick={() =>
                                    editingContestId === c.id
                                      ? setEditingContestId(null)
                                      : startEditContest(c)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  title="Chỉnh sửa tên, hạn nộp, thời gian hoặc chế độ hiện đáp án"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Sửa</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={contestActionBusyId === c.id}
                                  onClick={() => handleToggleLockContest(c)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-xl border cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                                    c.isLocked
                                      ? 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                                      : 'text-rose-800 bg-rose-50 hover:bg-rose-100 border-rose-200'
                                  }`}
                                  title={c.isLocked ? 'Mở lại đề cho học sinh làm' : 'Khóa đề tạm ngừng nhận bài nộp'}
                                >
                                  {c.isLocked ? (
                                    <Unlock className="w-3.5 h-3.5" />
                                  ) : (
                                    <Lock className="w-3.5 h-3.5" />
                                  )}
                                  <span>{c.isLocked ? 'Mở đề' : 'Khóa đề'}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={contestActionBusyId === c.id}
                                  onClick={() => handleDuplicateContest(c)}
                                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  title="Nhân bản nhanh đề thi này thành một bản mới"
                                >
                                  <CopyPlus className="w-3.5 h-3.5" />
                                  <span>Nhân bản</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={contestActionBusyId === c.id}
                                  onClick={() => handleSaveContestAsTemplate(c)}
                                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  title="Lưu đề này vào Kho đề mẫu để tái sử dụng cho các lớp khác"
                                >
                                  <Bookmark className="w-3.5 h-3.5" />
                                  <span>Lưu mẫu</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setZaloModalState({ contest: c, mode: 'announce' })
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl cursor-pointer whitespace-nowrap"
                                  title="Tạo tin nhắn thông báo gửi nhóm Zalo lớp"
                                >
                                  <MessageSquareShare className="w-3.5 h-3.5" />
                                  <span>Gửi Zalo</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedResultsContestId(showResults ? null : c.id)
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl cursor-pointer whitespace-nowrap"
                                >
                                  <BarChart3 className="w-3.5 h-3.5" />
                                  <span>Kết quả ({contestSubs.length})</span>
                                </button>
                                {onPrintContest && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onPrintContest(c);
                                      onClose();
                                    }}
                                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap"
                                    title="Xem bản in giấy"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span>In đề</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenTestContest(c);
                                    onClose();
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer shadow-xs whitespace-nowrap"
                                >
                                  <Play className="w-3.5 h-3.5 fill-white" />
                                  <span>Làm thử</span>
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Inline Quick Edit Drawer for Teachers */}
                          {canManage && editingContestId === c.id && (
                            <form
                              onSubmit={(e) => handleSaveEditedContest(e, c)}
                              className="p-4 bg-sky-50/70 border border-sky-200 rounded-xl space-y-3"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Tên kỳ thi / bài tập
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Hạn nộp bài
                                  </label>
                                  <input
                                    type="date"
                                    value={editEndDate}
                                    onChange={(e) => setEditEndDate(e.target.value)}
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Thời gian làm (phút)
                                  </label>
                                  <input
                                    type="number"
                                    min={5}
                                    max={90}
                                    value={editDuration}
                                    onChange={(e) => setEditDuration(Number(e.target.value) || 20)}
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Chế độ hiển thị đáp án sau khi nộp
                                  </label>
                                  <select
                                    value={editReviewMode}
                                    onChange={(e) =>
                                      setEditReviewMode(e.target.value as ContestAnswerReviewMode)
                                    }
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                                  >
                                    {ANSWER_REVIEW_MODE_OPTIONS.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div className="flex flex-wrap items-center gap-4">
                                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={editRevealAfterDeadline}
                                      onChange={(e) => setEditRevealAfterDeadline(e.target.checked)}
                                      className="rounded border-slate-300 text-sky-600"
                                    />
                                    <span>Tự động mở đáp án sau hạn nộp</span>
                                  </label>
                                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={editShuffleQuestions}
                                      onChange={(e) => setEditShuffleQuestions(e.target.checked)}
                                      className="rounded border-slate-300 text-emerald-600"
                                    />
                                    <span>Trộn câu hỏi</span>
                                  </label>
                                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={editShuffleOptions}
                                      onChange={(e) => setEditShuffleOptions(e.target.checked)}
                                      className="rounded border-slate-300 text-emerald-600"
                                    />
                                    <span>Trộn đáp án A/B/C/D</span>
                                  </label>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingContestId(null)}
                                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={contestActionBusyId === c.id}
                                    className="px-4 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer disabled:opacity-50"
                                  >
                                    Lưu thay đổi
                                  </button>
                                </div>
                              </div>
                            </form>
                          )}

                          {/* Teacher Submission Results Table (Grouped by Student with Attempt History) */}
                          {canManage && showResults && (() => {
                            const studentSummaries = summarizeStudentContestSubmissions(submissions, c.id);
                            return (
                              <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h5 className="text-xs font-bold text-slate-800">
                                    Thống kê bài nộp ({studentSummaries.length} học sinh · {contestSubs.length} lượt nộp)
                                  </h5>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        exportContestScoresToCsv(
                                          c,
                                          getAssignedStudentsForContest(c),
                                          submissions
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-lg cursor-pointer"
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                      <span>Xuất bảng điểm Excel (.csv)</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setZaloModalState({ contest: c, mode: 'remind_missing' })
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg cursor-pointer"
                                    >
                                      <MessageSquareShare className="w-3.5 h-3.5" />
                                      <span>Tạo tin nhắn Zalo nhắc HS chưa nộp</span>
                                    </button>
                                  </div>
                                </div>
                                {studentSummaries.length === 0 ? (
                                  <p className="text-xs text-slate-500">
                                    Chưa có học sinh nào nộp bài cho kỳ thi này.
                                  </p>
                                ) : (
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-xs text-left border-collapse">
                                      <thead>
                                        <tr className="border-b border-slate-200 text-slate-500">
                                          <th className="py-1.5 px-2">Học sinh</th>
                                          <th className="py-1.5 px-2">Lớp</th>
                                          <th className="py-1.5 px-2">Số lần thi</th>
                                          <th className="py-1.5 px-2">Điểm lần đầu</th>
                                          <th className="py-1.5 px-2">Điểm cao nhất</th>
                                          <th className="py-1.5 px-2">Thời gian</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {studentSummaries.map((sum) => {
                                          const first10 =
                                            Math.round(
                                              (sum.firstSubmission.score /
                                                Math.max(1, sum.firstSubmission.total)) *
                                                100
                                            ) / 10;
                                          const best10 =
                                            Math.round(
                                              (sum.bestSubmission.score /
                                                Math.max(1, sum.bestSubmission.total)) *
                                                100
                                            ) / 10;
                                          const mins = Math.floor(
                                            (sum.bestSubmission.timeSpentSeconds || 0) / 60
                                          );
                                          const secs =
                                            (sum.bestSubmission.timeSpentSeconds || 0) % 60;
                                          const expandKey = `${c.id}__${sum.userId}`;
                                          const isExpanded =
                                            expandedAttemptStudentKey === expandKey;

                                          return (
                                            <React.Fragment key={expandKey}>
                                              <tr>
                                                <td className="py-2 px-2 font-bold text-slate-900">
                                                  {sum.studentName}
                                                </td>
                                                <td className="py-2 px-2 text-slate-600">
                                                  {sum.className || '—'}
                                                </td>
                                                <td className="py-2 px-2">
                                                  {sum.attemptCount > 1 ? (
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        setExpandedAttemptStudentKey(
                                                          isExpanded ? null : expandKey
                                                        )
                                                      }
                                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold hover:bg-amber-200 cursor-pointer"
                                                      title="Bấm xem chi tiết từng lần làm bài"
                                                    >
                                                      <span>{sum.attemptCount} lần</span>
                                                      <span className="text-[10px]">
                                                        {isExpanded ? '▲' : '▼'}
                                                      </span>
                                                    </button>
                                                  ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                                                      1 lần
                                                    </span>
                                                  )}
                                                </td>
                                                <td className="py-2 px-2 font-math font-semibold text-slate-700">
                                                  {first10} điểm
                                                  <span className="text-[11px] text-slate-400 ml-1">
                                                    ({sum.firstSubmission.score}/{sum.firstSubmission.total})
                                                  </span>
                                                </td>
                                                <td className="py-2 px-2 font-bold font-math text-emerald-700">
                                                  {best10} điểm
                                                  <span className="text-[11px] text-slate-400 font-normal ml-1">
                                                    ({sum.bestSubmission.score}/{sum.bestSubmission.total})
                                                  </span>
                                                </td>
                                                <td className="py-2 px-2 font-mono text-slate-600">
                                                  {mins}p {secs}s
                                                </td>
                                              </tr>
                                              {isExpanded && sum.attemptCount > 1 && (
                                                <tr className="bg-amber-50/50">
                                                  <td colSpan={6} className="py-2 px-3">
                                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-700">
                                                      <span className="font-bold text-amber-900">
                                                        Lịch sử làm bài:
                                                      </span>
                                                      {sum.allAttempts.map((att, aIdx) => {
                                                        const a10 =
                                                          Math.round(
                                                            (att.score / Math.max(1, att.total)) * 100
                                                          ) / 10;
                                                        const aMin = Math.floor(
                                                          (att.timeSpentSeconds || 0) / 60
                                                        );
                                                        const aSec = (att.timeSpentSeconds || 0) % 60;
                                                        return (
                                                          <span
                                                            key={att.id}
                                                            className="px-2 py-0.5 rounded-md bg-white border border-amber-200 font-medium"
                                                          >
                                                            <strong>Lần {att.attemptNumber || aIdx + 1}:</strong>{' '}
                                                            {a10}đ ({att.score}/{att.total} · {aMin}p{aSec}s)
                                                          </span>
                                                        );
                                                      })}
                                                    </div>
                                                  </td>
                                                </tr>
                                              )}
                                            </React.Fragment>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: WORKSHEET SCANNER (TEACHER / ADMIN ONLY) */}
          {activeTab === 'scanner' && canManage && worksheetScannerContent && (
            <div className="space-y-4">
              {worksheetScannerContent}
            </div>
          )}
        </div>
      </div>
  );

  const zaloModal = (
    <ZaloMessageModal
      isOpen={Boolean(zaloModalState)}
      onClose={() => setZaloModalState(null)}
      contest={zaloModalState?.contest || null}
      initialMode={zaloModalState?.mode || 'announce'}
      assignedStudents={
        zaloModalState ? getAssignedStudentsForContest(zaloModalState.contest) : []
      }
      submissions={submissions}
    />
  );

  const parentReportModal = (
    <ParentQuickReportModal
      isOpen={Boolean(reportStudent)}
      onClose={() => setReportStudent(null)}
      student={reportStudent}
      teacherName={currentUser?.name || 'Giáo viên'}
      submissions={submissions}
    />
  );

  if (embedded) {
    return (
      <>
        {panelBody}
        {zaloModal}
        {parentReportModal}
      </>
    );
  }

  return (
    <>
      <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        {panelBody}
      </div>
      {zaloModal}
      {parentReportModal}
    </>
  );
};
