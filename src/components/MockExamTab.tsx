// src/components/MockExamTab.tsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Languages,
  Loader2,
  PenTool,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { Question, Subject, WeekLesson, StudentProfile } from '../types';
import { EXAM_MILESTONES, ExamMilestone, ExamType, getCurrentAcademicWeek, getSchoolYearDates } from '../utils/schoolCalendar';
import { ExamPaper, generateExamPaper } from '../utils/examGenerator';
import { MathVisual } from './MathVisual';

interface MockExamTabProps {
  allMathLessons: WeekLesson[];
  allVietnameseLessons: WeekLesson[];
  allEnglishLessons: WeekLesson[];
  profile: StudentProfile;
  onAddStars: (stars: number) => void;
  onCompleteMockExam?: (summary: {
    subject: Subject;
    milestoneId: string;
    title: string;
    correctCount: number;
    total: number;
    score10: number;
    starsEarned: number;
  }) => void;
  onOpenPrintJob: (title: string, subtitle: string, questions: Question[]) => void;
}

export const MockExamTab: React.FC<MockExamTabProps> = ({
  allMathLessons,
  allVietnameseLessons,
  allEnglishLessons,
  profile,
  onAddStars,
  onCompleteMockExam,
  onOpenPrintJob,
}) => {
  // Navigation & Config
  const [selectedSubject, setSelectedSubject] = useState<Subject>('math');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<ExamType>('mid_hk1');
  const [schoolYear, setSchoolYear] = useState(2026);

  // Exam In-Progress State
  const [currentExam, setCurrentExam] = useState<ExamPaper | null>(null);
  const [examState, setExamState] = useState<'lobby' | 'testing' | 'submitted'>('lobby');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reorderTokens, setReorderTokens] = useState<Record<string, string[]>>({});
  
  // States for Circular 27 Question Types in Exam
  const [tfAnswers, setTfAnswers] = useState<Record<string, Record<string, 'Đ' | 'S'>>>({});
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, Record<string, string>>>({});
  const [selectedLeftPair, setSelectedLeftPair] = useState<Record<string, string | null>>({});
  const [problemWorkings, setProblemWorkings] = useState<Record<string, string>>({});

  // Timer State (35 minutes = 2100 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(35 * 60);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Active question index in test mode
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  // Current Academic Week Info according to real school rules
  const academicInfo = useMemo(() => {
    return getCurrentAcademicWeek(new Date(), schoolYear);
  }, [schoolYear]);

  const schoolDates = useMemo(() => {
    return getSchoolYearDates(schoolYear);
  }, [schoolYear]);

  // Lessons pool for the selected subject
  const currentSubjectLessons =
    selectedSubject === 'math'
      ? allMathLessons
      : selectedSubject === 'vietnamese'
        ? allVietnameseLessons
        : allEnglishLessons;

  const totalBankQuestions = useMemo(() => {
    const countQs = (lessons: WeekLesson[]) => lessons.reduce((acc, l) => acc + l.questions.length, 0);
    return countQs(allMathLessons) + countQs(allVietnameseLessons) + countQs(allEnglishLessons);
  }, [allMathLessons, allVietnameseLessons, allEnglishLessons]);

  // Selected Milestone metadata
  const currentMilestone = useMemo(() => {
    return EXAM_MILESTONES.find((m) => m.id === selectedMilestoneId) || EXAM_MILESTONES[0];
  }, [selectedMilestoneId]);

  // Start a new test
  const handleStartExam = () => {
    const exam = generateExamPaper(selectedSubject, selectedMilestoneId, currentSubjectLessons);
    setCurrentExam(exam);
    setAnswers({});
    setReorderTokens({});
    setTfAnswers({});
    setMatchingAnswers({});
    setSelectedLeftPair({});
    setProblemWorkings({});
    setSecondsRemaining(exam.durationMinutes * 60);
    setActiveQuestionIndex(0);
    setExamState('testing');
  };

  // Timer countdown hook
  useEffect(() => {
    if (examState !== 'testing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [examState]);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Answer handling
  const handleSelectMcq = (questionId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleTextChange = (questionId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: val }));
  };

  const handleReorderClick = (questionId: string, word: string) => {
    const current = reorderTokens[questionId] || [];
    let updated: string[];
    if (current.includes(word)) {
      updated = current.filter((w) => w !== word);
    } else {
      updated = [...current, word];
    }
    setReorderTokens((prev) => ({ ...prev, [questionId]: updated }));
    setAnswers((prev) => ({ ...prev, [questionId]: updated.join(' ') }));
  };

  const handleSelectTf = (questionId: string, itemId: string, val: 'Đ' | 'S', totalItems: number) => {
    setTfAnswers((prev) => {
      const qAnswers = { ...(prev[questionId] || {}), [itemId]: val };
      // If all items answered, record summary in answers[questionId]
      if (Object.keys(qAnswers).length === totalItems) {
        const summary = Object.entries(qAnswers).map(([id, ans]) => `${id}:${ans}`).join(';');
        setAnswers((a) => ({ ...a, [questionId]: summary }));
      }
      return { ...prev, [questionId]: qAnswers };
    });
  };

  const handleMatchPair = (questionId: string, left: string, right: string, totalPairs: number) => {
    setMatchingAnswers((prev) => {
      const qPairs = { ...(prev[questionId] || {}), [left]: right };
      if (Object.keys(qPairs).length === totalPairs) {
        const summary = Object.entries(qPairs).map(([l, r]) => `${l}→${r}`).join(';');
        setAnswers((a) => ({ ...a, [questionId]: summary }));
      }
      return { ...prev, [questionId]: qPairs };
    });
    setSelectedLeftPair((prev) => ({ ...prev, [questionId]: null }));
  };

  const handleUnmatchPair = (questionId: string, left: string) => {
    setMatchingAnswers((prev) => {
      const qPairs = { ...(prev[questionId] || {}) };
      delete qPairs[left];
      return { ...prev, [questionId]: qPairs };
    });
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleClearAnswer = (questionId: string) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setReorderTokens((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setTfAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setMatchingAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setSelectedLeftPair((prev) => ({ ...prev, [questionId]: null }));
  };

  // Check answers and calculate score according to TT 27/2020
  const examResult = useMemo(() => {
    if (!currentExam || examState !== 'submitted') return null;

    let correctCount = 0;
    let tracNghiemCorrect = 0;
    let tracNghiemTotal = 0;
    let tuLuanCorrect = 0;
    let tuLuanTotal = 0;

    let muc1Correct = 0;
    let muc1Total = 0;
    let muc2Correct = 0;
    let muc2Total = 0;
    let muc3Correct = 0;
    let muc3Total = 0;

    const details = currentExam.questions.map((q) => {
      const studentAns = (answers[q.id] || '').trim().toLowerCase();
      const expectedAns = q.answer.trim().toLowerCase();
      const acceptable = (q.acceptableAnswers || []).map((a) => a.trim().toLowerCase());

      let isCorrect = false;

      if (q.type === 'true_false' && q.trueFalseItems) {
        const itemAnswers = tfAnswers[q.id] || {};
        isCorrect = q.trueFalseItems.every((it) => itemAnswers[it.id] === it.answer);
      } else if (q.type === 'matching' && q.matchingPairs) {
        const itemPairs = matchingAnswers[q.id] || {};
        isCorrect = q.matchingPairs.every((p) => itemPairs[p.left] === p.right);
      } else {
        isCorrect =
          studentAns === expectedAns ||
          acceptable.includes(studentAns) ||
          studentAns.replace(/\s+/g, '') === expectedAns.replace(/\s+/g, '') ||
          acceptable.some((a) => a.replace(/\s+/g, '') === studentAns.replace(/\s+/g, ''));
      }

      if (isCorrect) correctCount++;

      const isTracNghiem = q.part === 'trac_nghiem' || ['mcq', 'true_false', 'matching', 'fill', 'reorder'].includes(q.type);
      if (isTracNghiem) {
        tracNghiemTotal++;
        if (isCorrect) tracNghiemCorrect++;
      } else {
        tuLuanTotal++;
        if (isCorrect) tuLuanCorrect++;
      }

      const cog = q.cognitiveLevel || (q.level === 'advanced' ? 3 : 1);
      if (cog === 1) {
        muc1Total++;
        if (isCorrect) muc1Correct++;
      } else if (cog === 2) {
        muc2Total++;
        if (isCorrect) muc2Correct++;
      } else {
        muc3Total++;
        if (isCorrect) muc3Correct++;
      }

      let displayAnswer = answers[q.id] || '(Chưa làm)';
      if (q.type === 'true_false' && q.trueFalseItems) {
        const itemAnswers = tfAnswers[q.id] || {};
        displayAnswer = q.trueFalseItems.map((it, idx) => `${String.fromCharCode(97 + idx)}: ${itemAnswers[it.id] || '?'}`).join(', ');
      } else if (q.type === 'matching' && q.matchingPairs) {
        const itemPairs = matchingAnswers[q.id] || {};
        displayAnswer = Object.entries(itemPairs).map(([l, r]) => `${l} → ${r}`).join(', ');
      }

      return {
        question: q,
        studentAnswer: displayAnswer,
        isCorrect,
      };
    });

    const total = currentExam.questions.length;
    const score10 = Number(((correctCount / total) * 10).toFixed(1));
    const scoreTracNghiem = tracNghiemTotal > 0 ? Number(((tracNghiemCorrect / tracNghiemTotal) * 6).toFixed(1)) : 0;
    const scoreTuLuan = tuLuanTotal > 0 ? Number(((tuLuanCorrect / tuLuanTotal) * 4).toFixed(1)) : 0;

    let rating = 'Cần cố gắng rèn luyện thêm';
    let ratingBadge = 'bg-rose-100 text-rose-800 border-rose-200';
    let starsEarned = 2;

    if (score10 >= 9) {
      rating = 'Xuất sắc! Con làm bài rất cừ!';
      ratingBadge = 'bg-emerald-100 text-emerald-800 border-emerald-300';
      starsEarned = 10;
    } else if (score10 >= 8) {
      rating = 'Giỏi lắm! Con nắm rất vững kiến thức!';
      ratingBadge = 'bg-sky-100 text-sky-800 border-sky-300';
      starsEarned = 7;
    } else if (score10 >= 6.5) {
      rating = 'Khá tốt! Chăm chỉ ôn thêm chút nữa con nhé!';
      ratingBadge = 'bg-amber-100 text-amber-800 border-amber-300';
      starsEarned = 5;
    }

    return {
      correctCount,
      total,
      score10,
      tracNghiemCorrect,
      tracNghiemTotal,
      scoreTracNghiem,
      tuLuanCorrect,
      tuLuanTotal,
      scoreTuLuan,
      muc1Correct,
      muc1Total,
      muc2Correct,
      muc2Total,
      muc3Correct,
      muc3Total,
      rating,
      ratingBadge,
      starsEarned,
      details,
    };
  }, [currentExam, examState, answers, tfAnswers, matchingAnswers]);

  // Submit test
  const handleAutoSubmit = () => {
    if (examState === 'testing') {
      setExamState('submitted');
      setConfirmSubmitOpen(false);
    }
  };

  const handleConfirmSubmit = () => {
    setConfirmSubmitOpen(false);
    setExamState('submitted');

    // Award gold stars
    if (currentExam) {
      const total = currentExam.questions.length;
      let correctCount = 0;
      currentExam.questions.forEach((q) => {
        if (q.type === 'true_false' && q.trueFalseItems) {
          const itemAnswers = tfAnswers[q.id] || {};
          if (q.trueFalseItems.every((it) => itemAnswers[it.id] === it.answer)) {
            correctCount++;
          }
          return;
        }
        if (q.type === 'matching' && q.matchingPairs) {
          const itemPairs = matchingAnswers[q.id] || {};
          if (q.matchingPairs.every((p) => itemPairs[p.left] === p.right)) {
            correctCount++;
          }
          return;
        }
        const studentAns = (answers[q.id] || '').trim().toLowerCase();
        const expectedAns = q.answer.trim().toLowerCase();
        const acceptable = (q.acceptableAnswers || []).map((a) => a.trim().toLowerCase());
        if (
          studentAns === expectedAns ||
          acceptable.includes(studentAns) ||
          studentAns.replace(/\s+/g, '') === expectedAns.replace(/\s+/g, '') ||
          acceptable.some((a) => a.replace(/\s+/g, '') === studentAns.replace(/\s+/g, ''))
        ) {
          correctCount++;
        }
      });
      const score10 = Number(((correctCount / Math.max(1, total)) * 10).toFixed(1));
      const stars = score10 >= 9 ? 10 : score10 >= 8 ? 7 : score10 >= 6.5 ? 5 : 2;
      onAddStars(stars);
      onCompleteMockExam?.({
        subject: selectedSubject,
        milestoneId: selectedMilestoneId,
        title: currentExam.title,
        correctCount,
        total,
        score10,
        starsEarned: stars,
      });
    }
  };

  // Text to speech for English
  const handleSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  // ================= RENDER =================

  return (
    <div className="space-y-6">
      {/* 1. Academic Calendar Header Banner */}
      <div className="bg-linear-to-r from-sky-700 via-indigo-700 to-purple-800 text-white rounded-3xl p-5 md:p-6 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Khung thời gian năm học {schoolDates.schoolYear} (Chuẩn GDPT)</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              Phòng Thi Thử Đánh Giá Giữa Kỳ & Cuối Kỳ Lớp 4
            </h1>
            <p className="text-xs md:text-sm text-sky-100 max-w-2xl leading-relaxed">
              Tạo đề thi mới ngẫu nhiên không giới hạn, ma trận chuẩn 12 câu (35 phút làm bài). Học sinh được rèn luyện cọ sát áp lực thời gian và tự động nộp bài khi hết giờ.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shrink-0 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center font-bold text-lg font-math shadow-xs">
              Tuần {academicInfo.week}
            </div>
            <div className="text-xs space-y-0.5">
              <p className="font-bold text-white">Lịch học hiện tại: {academicInfo.label}</p>
              <p className="text-sky-200">
                Tuần 1: từ Thứ Hai 07/09/2026 · Tuần 19: từ 11/01/2027
              </p>
              <p className="text-[11px] text-amber-300 font-medium">
                ★ Thi Giữa kỳ: Tuần 9 & 26 | Thi Cuối kỳ: Tuần 18 & 35
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MODE: LOBBY (Selection & Information) */}
      {examState === 'lobby' && (
        <div className="space-y-6">
          {/* Milestone Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXAM_MILESTONES.map((m) => {
              const isSelected = selectedMilestoneId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMilestoneId(m.id)}
                  className={`text-left p-4 md:p-5 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                    isSelected
                      ? 'bg-white border-sky-500 ring-2 ring-sky-500/20 shadow-md'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${m.badgeColor}`}
                      >
                        {m.shortTitle}
                      </span>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{m.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-3">{m.description}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs font-medium text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {m.durationMinutes} phút
                    </span>
                    <span className="flex items-center gap-1 font-math text-sky-700 font-semibold">
                      {m.questionCount} câu hỏi
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subject Switcher & Setup Box */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Chuẩn bị đề thi thử: {currentMilestone.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{currentMilestone.scopeText}</p>
              </div>

              {/* Subject Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setSelectedSubject('math')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    selectedSubject === 'math'
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calculator className="w-4 h-4" />
                  <span>Toán lớp 4</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSubject('vietnamese')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    selectedSubject === 'vietnamese'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  <span>Tiếng Việt lớp 4</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSubject('english')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    selectedSubject === 'english'
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Languages className="w-4 h-4" />
                  <span>Tiếng Anh lớp 4</span>
                </button>
              </div>
            </div>

            {/* Exam Spec Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Clock className="w-4 h-4 text-sky-600" />
                  <span>Thời gian làm bài</span>
                </div>
                <p className="text-base font-bold text-slate-900">35 phút</p>
                <p className="text-[11px] text-slate-500">Tự động nộp bài khi hết 35 phút</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>Số lượng câu hỏi</span>
                </div>
                <p className="text-base font-bold text-slate-900 font-math">
                  {currentMilestone.questionCount} câu hỏi
                </p>
                <p className="text-[11px] text-slate-500">65% cơ bản · 35% tư duy nâng cao</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Phần thưởng khi hoàn thành</span>
                </div>
                <p className="text-base font-bold text-amber-950 font-math">
                  Lên đến +10 Sao vàng
                </p>
                <p className="text-[11px] text-slate-500">Có bảng điểm & giải thích chi tiết</p>
              </div>
            </div>

            {/* Start Button & Print Option */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Mỗi lần bấm nút hệ thống sẽ bốc ngẫu nhiên một đề mới hoàn toàn từ kho {totalBankQuestions.toLocaleString('vi-VN')} câu hỏi Toán, Tiếng Việt &amp; Tiếng Anh.
                </span>
              </p>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleStartExam}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Tạo Đề Thi Mới & Bắt Đầu Làm Bài</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MODE: TESTING (In-Progress Exam Room) */}
      {examState === 'testing' && currentExam && (
        <div className="space-y-6">
          {/* Top Exam Status Bar with Sticky Timer */}
          <div className="sticky top-16 z-30 bg-white border border-slate-200 rounded-2xl p-4 md:px-6 shadow-md flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 text-xs font-bold font-mono shrink-0">
                {currentExam.code}
              </span>
              <div className="truncate">
                <h2 className="text-sm md:text-base font-bold text-slate-900 truncate">
                  {currentExam.title}
                </h2>
                <p className="text-xs text-slate-500">
                  Đã làm: {Object.keys(answers).length}/{currentExam.questions.length} câu
                </p>
              </div>
            </div>

            {/* Timer Clock */}
            <div className="flex items-center gap-4 shrink-0">
              <div
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono font-bold text-sm md:text-base ${
                  secondsRemaining <= 300
                    ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <Timer className="w-4 h-4" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>

              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(true)}
                className="px-4 py-2 text-xs md:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                Nộp bài thi
              </button>
            </div>
          </div>

          {/* Quick Navigator Pill Bar grouped by TT 27 sections */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">Phiếu trả lời câu hỏi theo Thông tư 27:</span>
              <span className="text-[11px] text-slate-500">
                (Xanh lá: Đã làm xong · Xám: Chưa làm)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Part 1 Pills */}
              <div className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="uppercase tracking-wider">Phần I: Trắc nghiệm khách quan</span>
                  <span className="text-[11px] text-slate-500 font-normal">7 câu (~6 điểm)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentExam.questions.slice(0, 7).map((q, idx) => {
                    const isAnswered = Boolean(answers[q.id]);
                    const isActive = activeQuestionIndex === idx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveQuestionIndex(idx)}
                        className={`w-9 h-9 rounded-xl text-xs font-bold font-math transition-all cursor-pointer flex items-center justify-center border ${
                          isActive
                            ? 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-500/20 shadow-xs'
                            : isAnswered
                            ? 'bg-emerald-500 border-emerald-600 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Part 2 Pills */}
              <div className="p-3 bg-sky-50/50 border border-sky-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                  <span className="uppercase tracking-wider">Phần II: Tự luận</span>
                  <span className="text-[11px] text-sky-700 font-normal">5 câu (~4 điểm)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentExam.questions.slice(7).map((q, sIdx) => {
                    const idx = 7 + sIdx;
                    const isAnswered = Boolean(answers[q.id]);
                    const isActive = activeQuestionIndex === idx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveQuestionIndex(idx)}
                        className={`w-9 h-9 rounded-xl text-xs font-bold font-math transition-all cursor-pointer flex items-center justify-center border ${
                          isActive
                            ? 'border-sky-500 bg-sky-100 text-sky-950 ring-2 ring-sky-500/20 shadow-xs'
                            : isAnswered
                            ? 'bg-emerald-500 border-emerald-600 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Active Question Display */}
          {(() => {
            const currentQ = currentExam.questions[activeQuestionIndex];
            if (!currentQ) return null;
            const currentAnswer = answers[currentQ.id] || '';
            const isTracNghiem = activeQuestionIndex < 7 || currentQ.part === 'trac_nghiem';
            const cogLevel = currentQ.cognitiveLevel || (currentQ.level === 'advanced' ? 3 : 1);

            return (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-xs">
                {/* Question Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-sky-600 text-white text-sm font-bold flex items-center justify-center font-math">
                      {activeQuestionIndex + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {isTracNghiem ? 'Phần I: Trắc nghiệm' : 'Phần II: Tự luận'} · Câu {activeQuestionIndex + 1}/{currentExam.questions.length}
                    </span>

                    {/* Circular 27 Cognitive Level Pill */}
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                        cogLevel === 1
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : cogLevel === 2
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-purple-50 text-purple-800 border-purple-200'
                      }`}
                    >
                      {cogLevel === 1 ? 'Mức 1: Nhận biết' : cogLevel === 2 ? 'Mức 2: Kết nối' : 'Mức 3: Vận dụng'}
                    </span>

                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {currentQ.type === 'mcq'
                        ? 'Khoanh đáp án'
                        : currentQ.type === 'true_false'
                        ? 'Đúng / Sai'
                        : currentQ.type === 'matching'
                        ? 'Nối cặp'
                        : currentQ.type === 'fill'
                        ? 'Điền khuyết'
                        : currentQ.type === 'essay_calc'
                        ? 'Đặt tính rồi tính'
                        : currentQ.type === 'essay_problem'
                        ? 'Giải bài toán'
                        : currentQ.type === 'essay_writing'
                        ? 'Viết câu'
                        : 'Sắp xếp'}
                    </span>
                  </div>

                  {currentAnswer && (
                    <button
                      type="button"
                      onClick={() => handleClearAnswer(currentQ.id)}
                      className="text-xs text-rose-600 hover:text-rose-800 font-medium cursor-pointer"
                    >
                      Xóa đáp án đã chọn
                    </button>
                  )}
                </div>

                {/* English Reading Passage if present */}
                {currentQ.passage && (
                  <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-xl text-xs md:text-sm text-slate-800 leading-relaxed font-sans">
                    <p className="font-bold text-sky-900 mb-1">Đọc đoạn văn sau:</p>
                    <p>{currentQ.passage}</p>
                  </div>
                )}

                {/* Question Prompt */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <h3 className="text-base md:text-lg font-bold text-slate-900 flex-1 leading-relaxed">
                      {currentQ.prompt}
                    </h3>
                    {currentQ.speakText && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(currentQ.speakText!)}
                        className="p-2 text-sky-700 hover:bg-sky-50 rounded-xl cursor-pointer shrink-0"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Visual diagram if any */}
                  {currentQ.visual && (
                    <div className="py-2">
                      <MathVisual visual={currentQ.visual} />
                    </div>
                  )}
                </div>

                {/* Answer Input depending on Type */}
                <div className="pt-2">
                  {/* TYPE A: MCQ */}
                  {currentQ.type === 'mcq' && currentQ.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentQ.options.map((opt, oIdx) => {
                        const optLetter = String.fromCharCode(65 + oIdx);
                        const isSelected = currentAnswer === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectMcq(currentQ.id, opt)}
                            className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                              isSelected
                                ? 'bg-sky-50 border-sky-500 text-sky-950 font-bold ring-2 ring-sky-500/20'
                                : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:border-sky-300 hover:bg-slate-100'
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                                isSelected ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
                              }`}
                            >
                              {optLetter}
                            </span>
                            <span className="text-sm flex-1">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* TYPE B: TRUE / FALSE (Đ / S) */}
                  {currentQ.type === 'true_false' && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 italic">
                        Bấm chọn Đúng (Đ) hoặc Sai (S) cho từng nhận định bên dưới:
                      </p>
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                        {(currentQ.trueFalseItems ?? []).map((item, itIdx) => {
                          const currentChoice = tfAnswers[currentQ.id]?.[item.id];
                          const totalItems = (currentQ.trueFalseItems ?? []).length;
                          return (
                            <div
                              key={item.id}
                              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-start gap-2.5 text-sm text-slate-800 font-medium">
                                <span className="font-bold text-sky-700 shrink-0">
                                  {String.fromCharCode(97 + itIdx)})
                                </span>
                                <span>{item.statement}</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                                <button
                                  type="button"
                                  onClick={() => handleSelectTf(currentQ.id, item.id, 'Đ', totalItems)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                    currentChoice === 'Đ'
                                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-2 ring-emerald-300'
                                      : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'
                                  }`}
                                >
                                  Đúng (Đ)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectTf(currentQ.id, item.id, 'S', totalItems)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                    currentChoice === 'S'
                                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs ring-2 ring-rose-300'
                                      : 'bg-white text-slate-700 border-slate-300 hover:bg-rose-50'
                                  }`}
                                >
                                  Sai (S)
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TYPE C: MATCHING (NỐI ĐÔI CỘT A - B) */}
                  {currentQ.type === 'matching' && currentQ.matchingPairs && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 italic">
                        Bấm vào mục ở Cột A (sẽ sáng màu xanh), sau đó bấm vào mục tương ứng ở Cột B để nối đôi.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Cột A */}
                        <div className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-1 border-b">
                            Cột A
                          </div>
                          {currentQ.matchingPairs.map((pair, pIdx) => {
                            const isSelected = selectedLeftPair[currentQ.id] === pair.left;
                            const targetRight = matchingAnswers[currentQ.id]?.[pair.left];
                            return (
                              <button
                                key={pair.left}
                                type="button"
                                onClick={() =>
                                  setSelectedLeftPair((prev) => ({ ...prev, [currentQ.id]: pair.left }))
                                }
                                className={`w-full text-left p-3 rounded-xl border text-sm font-medium transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                  isSelected
                                    ? 'bg-sky-100 border-sky-500 text-sky-950 ring-2 ring-sky-400 font-bold'
                                    : targetRight
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                    : 'bg-white border-slate-200 text-slate-800 hover:border-sky-300'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                                    {pIdx + 1}
                                  </span>
                                  <span>{pair.left}</span>
                                </div>
                                {targetRight && (
                                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                                    → {targetRight}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Cột B */}
                        <div className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-1 border-b">
                            Cột B
                          </div>
                          {currentQ.matchingPairs.map((pair, pIdx) => {
                            const rightItem = pair.right;
                            const matchedLeft = Object.entries(matchingAnswers[currentQ.id] || {}).find(
                              ([, r]) => r === rightItem
                            )?.[0];
                            const activeLeft = selectedLeftPair[currentQ.id];
                            return (
                              <button
                                key={rightItem}
                                type="button"
                                disabled={!activeLeft && !matchedLeft}
                                onClick={() => {
                                  if (activeLeft) {
                                    handleMatchPair(
                                      currentQ.id,
                                      activeLeft,
                                      rightItem,
                                      currentQ.matchingPairs!.length
                                    );
                                  }
                                }}
                                className={`w-full text-left p-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-2 ${
                                  matchedLeft
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                                    : activeLeft
                                    ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100 cursor-pointer animate-pulse'
                                    : 'bg-slate-50/70 border-slate-200 text-slate-600 opacity-80 cursor-default'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                                    {String.fromCharCode(65 + pIdx)}
                                  </span>
                                  <span>{rightItem}</span>
                                </div>
                                {matchedLeft && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUnmatchPair(currentQ.id, matchedLeft);
                                    }}
                                    className="text-xs text-rose-500 hover:text-rose-700 font-bold px-1.5 py-0.5"
                                    title="Hủy ghép"
                                  >
                                    ✕
                                  </button>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TYPE D: ESSAY CALCULATION (ĐẶT TÍNH RỒI TÍNH) */}
                  {currentQ.type === 'essay_calc' && (
                    <div className="space-y-4">
                      {currentQ.calcLayout && (
                        <div className="inline-block p-4 bg-slate-50 border border-slate-300 rounded-2xl font-math text-xl font-bold text-slate-900 tracking-wider shadow-xs">
                          <div className="text-right pr-2">{currentQ.calcLayout.num1}</div>
                          <div className="flex items-center justify-between gap-6 border-b-2 border-slate-800 pb-1">
                            <span className="text-slate-600 text-base">{currentQ.calcLayout.operation}</span>
                            <span>{currentQ.calcLayout.num2}</span>
                          </div>
                          <div className="pt-2 text-right text-sky-700 pr-2">
                            {currentAnswer || '?'}
                          </div>
                        </div>
                      )}
                      <div className="max-w-md space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Nhập kết quả phép tính:
                        </label>
                        <input
                          type="text"
                          value={currentAnswer}
                          onChange={(e) => handleTextChange(currentQ.id, e.target.value)}
                          placeholder="Gõ kết quả số hoặc phân số vào đây..."
                          className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-math"
                        />
                      </div>
                    </div>
                  )}

                  {/* TYPE E: ESSAY PROBLEM (GIẢI TOÁN CÓ LỜI VĂN) */}
                  {currentQ.type === 'essay_problem' && (
                    <div className="space-y-4">
                      <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                        <p className="font-semibold">Mẫu bài giải chuẩn: Lời giải → Phép tính → Đáp số.</p>
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Trình bày các bước bài giải:
                        </label>
                        <textarea
                          rows={4}
                          value={problemWorkings[currentQ.id] || ''}
                          onChange={(e) =>
                            setProblemWorkings((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                          }
                          placeholder="Con có thể nháp hoặc viết các bước giải vào đây..."
                          className="w-full p-3.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none leading-relaxed"
                        />
                      </div>
                      <div className="max-w-md space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Đáp số chính thức:
                        </label>
                        <input
                          type="text"
                          value={currentAnswer}
                          onChange={(e) => handleTextChange(currentQ.id, e.target.value)}
                          placeholder="Ví dụ: 70 và 50 (hoặc 125 kg)..."
                          className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none font-math"
                        />
                      </div>
                    </div>
                  )}

                  {/* TYPE F: ESSAY WRITING (VIẾT CÂU / ĐOẠN VĂN) */}
                  {currentQ.type === 'essay_writing' && (
                    <div className="space-y-3">
                      <label className="block text-xs font-semibold text-slate-700">
                        {currentQ.subject === 'vietnamese'
                          ? 'Viết câu trả lời / đoạn văn hoàn chỉnh bằng Tiếng Việt:'
                          : 'Viết câu trả lời hoàn chỉnh bằng Tiếng Anh:'}
                      </label>
                      <textarea
                        rows={currentQ.subject === 'vietnamese' ? 4 : 3}
                        value={currentAnswer}
                        onChange={(e) => handleTextChange(currentQ.id, e.target.value)}
                        placeholder={
                          currentQ.subject === 'vietnamese'
                            ? 'Nhập câu hoặc đoạn văn tiếng Việt của con vào đây...'
                            : 'Write your answer in a complete sentence...'
                        }
                        className="w-full p-3.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none leading-relaxed"
                      />
                    </div>
                  )}

                  {/* TYPE G: FILL */}
                  {currentQ.type === 'fill' && (
                    <div className="max-w-md space-y-2">
                      <label className="block text-xs font-semibold text-slate-600">
                        Nhập đáp án của con:
                      </label>
                      <input
                        type="text"
                        value={currentAnswer}
                        onChange={(e) => handleTextChange(currentQ.id, e.target.value)}
                        placeholder="Gõ số hoặc chữ đáp án vào đây..."
                        className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-math"
                      />
                    </div>
                  )}

                  {/* TYPE H: REORDER */}
                  {currentQ.type === 'reorder' && currentQ.options && (
                    <div className="space-y-4">
                      <div className="min-h-[50px] p-3 rounded-xl bg-slate-100 border border-slate-300 flex flex-wrap gap-2 items-center">
                        {reorderTokens[currentQ.id]?.length ? (
                          reorderTokens[currentQ.id].map((token, tIdx) => (
                            <span
                              key={`${token}-${tIdx}`}
                              className="px-3 py-1 rounded-lg bg-sky-600 text-white text-sm font-semibold cursor-pointer shadow-xs"
                              onClick={() => handleReorderClick(currentQ.id, token)}
                              title="Bấm để bỏ từ này"
                            >
                              {token}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Bấm vào các từ bên dưới để ghép thành câu...
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {currentQ.options.map((opt, idx) => {
                          const isUsed = (reorderTokens[currentQ.id] || []).includes(opt);
                          return (
                            <button
                              key={`${opt}-${idx}`}
                              type="button"
                              disabled={isUsed}
                              onClick={() => handleReorderClick(currentQ.id, opt)}
                              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                                isUsed
                                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-40'
                                  : 'bg-white text-slate-800 border-slate-300 hover:border-sky-500 hover:bg-sky-50'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Navigation: Prev / Next */}
                <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={activeQuestionIndex === 0}
                    onClick={() => setActiveQuestionIndex((prev) => Math.max(prev - 1, 0))}
                    className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    ← Câu trước
                  </button>

                  <span className="text-xs text-slate-400 font-math">
                    {activeQuestionIndex + 1} / {currentExam.questions.length}
                  </span>

                  {activeQuestionIndex < currentExam.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveQuestionIndex((prev) =>
                          Math.min(prev + 1, currentExam.questions.length - 1)
                        )
                      }
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                    >
                      Câu tiếp theo →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-xs"
                    >
                      Nộp bài ngay
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Confirm Submit Modal */}
          {confirmSubmitOpen && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Xác nhận nộp bài thi?</h3>
                  <p className="text-xs text-slate-600">
                    Con đã hoàn thành{' '}
                    <strong>
                      {Object.keys(answers).length}/{currentExam.questions.length}
                    </strong>{' '}
                    câu hỏi. Thời gian làm bài vẫn còn{' '}
                    <strong>{formatTime(secondsRemaining)}</strong>.
                  </p>
                  {Object.keys(answers).length < currentExam.questions.length && (
                    <p className="text-xs text-rose-600 font-semibold pt-1">
                      ⚠️ Con còn{' '}
                      {currentExam.questions.length - Object.keys(answers).length} câu chưa trả lời!
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setConfirmSubmitOpen(false)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  >
                    Làm tiếp
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSubmit}
                    className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer shadow-xs"
                  >
                    Nộp bài luôn
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. MODE: SUBMITTED (Detailed Results & Solution Review) */}
      {examState === 'submitted' && currentExam && examResult && (
        <div className="space-y-6">
          {/* Score Header Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-md text-center space-y-4 relative overflow-hidden">
            <div className="max-w-md mx-auto space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
                <Trophy className="w-8 h-8 text-amber-600" />
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Kết Quả Bài Thi: {currentExam.title}
              </h2>
              <div className="flex items-center justify-center gap-3">
                <div className="text-4xl md:text-5xl font-black text-sky-700 font-math">
                  {examResult.score10} <span className="text-xl text-slate-400 font-normal">/ 10</span>
                </div>
              </div>
              <p
                className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold border ${examResult.ratingBadge}`}
              >
                {examResult.rating}
              </p>
              <div className="flex items-center justify-center gap-4 text-xs font-medium text-slate-600 pt-2">
                <span className="flex items-center gap-1 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Đúng: {examResult.correctCount}/
                  {examResult.total} câu
                </span>
                <span className="flex items-center gap-1 text-amber-700 font-bold">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" /> +
                  {examResult.starsEarned} Sao vàng thưởng
                </span>
              </div>

              {/* TT 27 Detailed Section & Cognitive Metrics Breakdown */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 pt-3 max-w-2xl mx-auto text-left">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] font-semibold text-slate-500 block uppercase">Phần I: Trắc nghiệm</span>
                  <span className="text-xs font-bold text-slate-800">
                    {examResult.tracNghiemCorrect}/{examResult.tracNghiemTotal} câu ({examResult.scoreTracNghiem}đ)
                  </span>
                </div>
                <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-xl">
                  <span className="text-[10px] font-semibold text-sky-700 block uppercase">Phần II: Tự luận</span>
                  <span className="text-xs font-bold text-sky-900">
                    {examResult.tuLuanCorrect}/{examResult.tuLuanTotal} câu ({examResult.scoreTuLuan}đ)
                  </span>
                </div>
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl">
                  <span className="text-[10px] font-semibold text-blue-700 block uppercase">Mức 1: Nhận biết</span>
                  <span className="text-xs font-bold text-blue-900">
                    {examResult.muc1Correct}/{examResult.muc1Total} câu
                  </span>
                </div>
                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl">
                  <span className="text-[10px] font-semibold text-amber-700 block uppercase">Mức 2: Kết nối</span>
                  <span className="text-xs font-bold text-amber-900">
                    {examResult.muc2Correct}/{examResult.muc2Total} câu
                  </span>
                </div>
                <div className="p-2.5 bg-purple-50 border border-purple-200 rounded-xl col-span-2 md:col-span-1">
                  <span className="text-[10px] font-semibold text-purple-700 block uppercase">Mức 3: Vận dụng</span>
                  <span className="text-xs font-bold text-purple-900">
                    {examResult.muc3Correct}/{examResult.muc3Total} câu
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleStartExam}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Tạo Đề Thi Mới Khác (Bốc ngẫu nhiên)</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenPrintJob(
                    currentExam.title,
                    `${currentExam.code} · ${currentExam.milestone.shortTitle}`,
                    currentExam.questions
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>In đề thi A4 kèm đáp án</span>
              </button>

              <button
                type="button"
                onClick={() => setExamState('lobby')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                Về danh sách kỳ thi
              </button>
            </div>
          </div>

          {/* Detailed Question Review List */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 px-1">
              Chi tiết bài làm & Lời giải chuẩn từng câu:
            </h3>

            {examResult.details.map((item, idx) => {
              const q = item.question;
              const isTracNghiem = idx < 7 || q.part === 'trac_nghiem';
              const cogLevel = q.cognitiveLevel || (q.level === 'advanced' ? 3 : 1);
              return (
                <div
                  key={q.id}
                  className={`p-5 md:p-6 rounded-2xl border bg-white space-y-3 transition-colors ${
                    item.isCorrect ? 'border-emerald-300' : 'border-rose-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center font-math ${
                          item.isCorrect
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        className={`text-xs font-bold flex items-center gap-1 ${
                          item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {item.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> Làm đúng
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" /> Chưa chính xác
                          </>
                        )}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        ({isTracNghiem ? 'Phần I: Trắc nghiệm' : 'Phần II: Tự luận'})
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                          cogLevel === 1
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : cogLevel === 2
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-purple-50 text-purple-800 border-purple-200'
                        }`}
                      >
                        {cogLevel === 1 ? 'Mức 1' : cogLevel === 2 ? 'Mức 2' : 'Mức 3'}
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-slate-400 font-math">
                      {q.topic}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 leading-relaxed">{q.prompt}</p>

                  {q.visual && (
                    <div className="py-2">
                      <MathVisual visual={q.visual} />
                    </div>
                  )}

                  {/* Student Answer vs Expected Answer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 font-medium">Bài làm của con: </span>
                      <span
                        className={`font-bold ${
                          item.isCorrect ? 'text-emerald-700' : 'text-rose-700 font-mono'
                        }`}
                      >
                        {item.studentAnswer}
                      </span>
                    </div>
                    <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                      <span className="text-emerald-900 font-medium">Đáp án chuẩn: </span>
                      <span className="font-bold text-emerald-950 font-mono">{q.answer}</span>
                    </div>
                  </div>

                  {/* Teacher's Step-by-Step Explanation */}
                  <div className="p-3 bg-sky-50/80 rounded-xl border border-sky-200 text-xs text-sky-950 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-sky-900">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Hướng dẫn giải chi tiết của Thầy/Cô AI:</span>
                    </div>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
