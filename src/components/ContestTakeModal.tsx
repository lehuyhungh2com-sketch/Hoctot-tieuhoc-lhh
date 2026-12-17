import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  Lock,
  RotateCcw,
  Send,
  Shuffle,
  Sparkles,
  Star,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { addDoc, collection, doc, increment, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { ContestItem, ContestSubmissionRecord, UserAccount } from '../types';
import { formatDateVN } from '../utils/authHelpers';
import {
  checkContestAnswer,
  getAnswerReviewModeShortLabel,
  getExamTypeShortLabel,
  isContestDeadlinePassed,
  prepareShuffledContestQuestions,
} from '../utils/contestHelpers';
import { launchConfettiBurst, playVictoryFanfare } from '../utils/celebration';

interface ContestTakeModalProps {
  contest: ContestItem | null;
  currentUser: UserAccount | null;
  existingSubmissions?: ContestSubmissionRecord[];
  onClose: () => void;
  onSubmissionSaved?: (record: ContestSubmissionRecord, starsEarned: number) => void;
}

export const ContestTakeModal: React.FC<ContestTakeModalProps> = ({
  contest,
  currentUser,
  existingSubmissions = [],
  onClose,
  onSubmissionSaved,
}) => {
  const durationSeconds = (contest?.durationMinutes || 20) * 60;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [staffShowFullAnswers, setStaffShowFullAnswers] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [localAttemptOffset, setLocalAttemptOffset] = useState(0);
  const [resultSummary, setResultSummary] = useState<{
    correctCount: number;
    total: number;
    score10: number;
    starsEarned: number;
    timeSpentSeconds: number;
    attemptNumber: number;
  } | null>(null);

  const shouldShuffleQuestions = contest?.shuffleQuestions !== false;
  const shouldShuffleOptions = contest?.shuffleOptions !== false;

  const preparedQuestions = useMemo(() => {
    if (!contest?.questions) return [];
    return prepareShuffledContestQuestions(
      contest.questions,
      shouldShuffleQuestions,
      shouldShuffleOptions
    );
  }, [contest?.id, shuffleSeed, shouldShuffleQuestions, shouldShuffleOptions]);

  const priorAttemptsCount = useMemo(() => {
    if (!contest || !currentUser || currentUser.role !== 'student') return 0;
    return existingSubmissions.filter(
      (s) => s.contestId === contest.id && s.userId === currentUser.uid
    ).length;
  }, [contest?.id, currentUser?.uid, currentUser?.role, existingSubmissions]);

  const currentAttemptNumber = Math.max(1, priorAttemptsCount + 1 + localAttemptOffset);

  useEffect(() => {
    if (!contest) return;
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft((contest.durationMinutes || 20) * 60);
    setSubmitted(false);
    setStaffShowFullAnswers(false);
    setResultSummary(null);
    setLocalAttemptOffset(0);
    setShuffleSeed((s) => s + 1);
  }, [contest?.id]);

  // Countdown timer while taking exam
  useEffect(() => {
    if (!contest || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [contest?.id, submitted, shuffleSeed]);

  // Auto-submit if time runs out
  useEffect(() => {
    if (contest && !submitted && secondsLeft === 0) {
      handleSubmitExam();
    }
  }, [secondsLeft, contest, submitted]);

  const answeredCount = useMemo(() => {
    return preparedQuestions.filter((q) => (answers[q.id] || '').trim().length > 0).length;
  }, [preparedQuestions, answers]);

  if (!contest) return null;

  const questions = preparedQuestions;
  const activeQ = questions[currentIdx];

  const effectiveReviewMode = contest.answerReviewMode || 'hints_only';
  const deadlineUnlocked = Boolean(
    contest.revealAnswersAfterDeadline && isContestDeadlinePassed(contest.endDate)
  );
  const isStaffPreview = Boolean(currentUser && currentUser.role !== 'student');
  const canSeeFullAnswers =
    effectiveReviewMode === 'full_after_submit' ||
    deadlineUnlocked ||
    (isStaffPreview && staffShowFullAnswers);
  const canSeeHints = effectiveReviewMode === 'hints_only' && !canSeeFullAnswers;

  const handleRetryExam = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft((contest.durationMinutes || 20) * 60);
    setSubmitted(false);
    setResultSummary(null);
    setStaffShowFullAnswers(false);
    setShuffleSeed((s) => s + 1);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSubmitExam = async () => {
    if (submitted || saving) return;
    setSaving(true);

    let correctCount = 0;
    questions.forEach((q) => {
      const userAns = answers[q.id] || '';
      if (checkContestAnswer(q, userAns)) {
        correctCount += 1;
      }
    });

    const total = Math.max(1, questions.length);
    const ratio = correctCount / total;
    const score10 = Math.round(ratio * 100) / 10;
    const starsEarned = ratio >= 0.9 ? 30 : ratio >= 0.75 ? 20 : ratio >= 0.5 ? 12 : 6;
    const timeSpentSeconds = Math.max(1, durationSeconds - secondsLeft);

    const attemptNumber = currentAttemptNumber;

    setResultSummary({
      correctCount,
      total,
      score10,
      starsEarned,
      timeSpentSeconds,
      attemptNumber,
    });
    setSubmitted(true);

    if (ratio >= 0.8) {
      playVictoryFanfare();
      launchConfettiBurst(ratio === 1 ? 80 : 50);
    }

    if (currentUser?.uid && currentUser.role === 'student') {
      const contestPoints = Math.round(correctCount * 12) + 15 + starsEarned * 2;
      const payload: Omit<ContestSubmissionRecord, 'id'> = {
        contestId: contest.id,
        contestTitle: contest.title,
        subject: contest.subject,
        examType: contest.examType,
        userId: currentUser.uid,
        studentName: currentUser.name,
        classId: currentUser.classId || '',
        className: currentUser.className || '',
        score: correctCount,
        total,
        starsEarned,
        timeSpentSeconds,
        attemptNumber,
        submittedAt: new Date().toISOString(),
      };

      try {
        const docRef = await addDoc(collection(db, 'contest_submissions'), payload);
        await updateDoc(doc(db, 'users', currentUser.uid), {
          stars: increment(starsEarned),
          competitionPoints: increment(contestPoints),
          contestsCount: increment(1),
          lastActiveDate: new Date().toISOString().slice(0, 10),
        }).catch(() => {});
        onSubmissionSaved?.({ id: docRef.id, ...payload }, starsEarned);
      } catch {
        // Keep local result visible even if offline
        setLocalAttemptOffset((n) => n + 1);
      }
    }

    setSaving(false);
  };

  const praiseInfo = (() => {
    if (!resultSummary) return null;
    const pct = Math.round((resultSummary.correctCount / resultSummary.total) * 100);
    if (pct >= 90) {
      return {
        emoji: '🏆',
        title: 'Xuất sắc quá con ơi!',
        desc: 'Con đã hoàn thành bài thi cực kỳ ấn tượng! Xứng đáng nhận Huy chương Vàng và 30 Sao thưởng!',
        tone: 'from-amber-400 via-orange-500 to-rose-500',
      };
    }
    if (pct >= 75) {
      return {
        emoji: '🌟',
        title: 'Giỏi lắm! Con làm rất chắc chắn!',
        desc: canSeeFullAnswers
          ? 'Con đã nắm rất tốt phần kiến thức này. Xem lại vài câu còn nhầm để lần sau đạt điểm tuyệt đối nhé!'
          : 'Con đã nắm rất tốt phần kiến thức này. Hãy xem lại các câu còn nhầm, tự suy nghĩ lại để đạt điểm tuyệt đối nhé!',
        tone: 'from-emerald-500 via-teal-500 to-sky-600',
      };
    }
    if (pct >= 50) {
      return {
        emoji: '👏',
        title: 'Con đã rất cố gắng!',
        desc: canSeeFullAnswers
          ? 'Kết quả khá tốt rồi! Hãy xem phần giải thích bên dưới để ghi nhớ thêm kiến thức nhé!'
          : 'Kết quả khá tốt rồi! Hãy xem gợi ý ở các câu chưa đúng rồi tự suy nghĩ làm lại nhé!',
        tone: 'from-sky-500 via-blue-600 to-indigo-600',
      };
    }
    return {
      emoji: '💪',
      title: 'Cố lên nhé chiến binh nhỏ!',
      desc: canSeeFullAnswers
        ? 'Đừng buồn nha, mỗi lần làm bài là một lần con tiến bộ hơn. Xem kỹ lời giải rồi thử sức lại nhé!'
        : 'Đừng buồn nha, mỗi lần làm bài là một lần con tiến bộ hơn. Hãy suy nghĩ lại các câu chưa đúng rồi thử sức lại nhé!',
      tone: 'from-indigo-500 via-violet-500 to-purple-600',
    };
  })();

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-sky-700 px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-white/20 text-[11px] font-bold">
                {getExamTypeShortLabel(contest.examType)}
              </span>
              {(shouldShuffleQuestions || shouldShuffleOptions) && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/30 text-[11px] font-bold text-white">
                  <Shuffle className="w-3 h-3" />
                  Đề đã xáo trộn
                </span>
              )}
              {currentUser?.role === 'student' && (
                <span className="px-2 py-0.5 rounded bg-amber-400/25 text-[11px] font-bold text-amber-100">
                  Lần làm #{submitted && resultSummary ? resultSummary.attemptNumber : currentAttemptNumber}
                </span>
              )}
              {contest.scopeLabel && (
                <span className="text-[11px] text-sky-100 truncate max-w-xs">
                  {contest.scopeLabel}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold truncate">{contest.title}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!submitted && (
              <div
                className={`px-3 py-1.5 rounded-xl font-mono text-sm font-bold flex items-center gap-1.5 ${
                  secondsLeft <= 60 ? 'bg-rose-500 text-white animate-pulse' : 'bg-white/20 text-white'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
              title="Đóng phòng thi"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {contest.isLocked && currentUser?.role === 'student' ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">Kỳ thi này đang được giáo viên tạm khóa</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Thầy/cô đã đóng cổng nộp bài cho đề <strong>{contest.title}</strong>. Con hãy quay lại hoặc liên hệ giáo viên nếu cần mở lại nhé!
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
            >
              Quay lại
            </button>
          </div>
        ) : !submitted ? (
          <>
            {/* Question Progress Dots */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {questions.map((q, idx) => {
                  const hasAns = (answers[q.id] || '').trim().length > 0;
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-600 text-white ring-2 ring-sky-300'
                          : hasAns
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-white text-slate-600 border border-slate-300 hover:border-sky-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-semibold text-slate-600">
                Đã làm: <strong className="text-emerald-700">{answeredCount}</strong>/{questions.length} câu
              </span>
            </div>

            {/* Active Question Card */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {activeQ ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-xl bg-sky-100 text-sky-800 text-xs font-bold">
                      Câu {currentIdx + 1} / {questions.length}
                    </span>
                    <span className="text-xs text-slate-500">
                      Chủ đề: <strong className="text-slate-700">{activeQ.topic}</strong>
                      {activeQ.level === 'advanced' && (
                        <span className="ml-2 px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[11px]">
                          Nâng cao
                        </span>
                      )}
                    </span>
                  </div>

                  {activeQ.passage && (
                    <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                      {activeQ.passage}
                    </div>
                  )}

                  <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                    {activeQ.prompt}
                  </div>

                  {/* Interactive Answer Control */}
                  {activeQ.options && activeQ.options.length > 0 && activeQ.type === 'mcq' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {activeQ.options.map((opt, oIdx) => {
                        const letter = String.fromCharCode(65 + oIdx);
                        const selected = answers[activeQ.id] === opt;
                        return (
                          <button
                            key={`${activeQ.id}-${oIdx}`}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [activeQ.id]: opt,
                              }))
                            }
                            className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                              selected
                                ? 'bg-sky-50 border-sky-600 shadow-xs'
                                : 'bg-white border-slate-200 hover:border-sky-300'
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                                selected
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {letter}
                            </span>
                            <span className="text-sm font-medium text-slate-900 pt-0.5">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : activeQ.type === 'true_false' ? (
                    <div className="flex items-center gap-3 pt-1">
                      {['Đúng', 'Sai'].map((choice) => {
                        const selected = answers[activeQ.id] === choice;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [activeQ.id]: choice,
                              }))
                            }
                            className={`flex-1 py-3.5 px-5 rounded-2xl border-2 text-sm font-bold cursor-pointer ${
                              selected
                                ? 'bg-sky-50 border-sky-600 text-sky-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1">
                      {activeQ.options && activeQ.options.length > 0 && (
                        <p className="text-xs text-slate-500">
                          Gợi ý từ/cụm từ: <strong>{activeQ.options.join(' / ')}</strong>
                        </p>
                      )}
                      <input
                        type="text"
                        value={answers[activeQ.id] || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [activeQ.id]: e.target.value,
                          }))
                        }
                        placeholder="Nhập đáp án của con vào đây..."
                        className="w-full px-4 py-3 text-base bg-white border-2 border-slate-300 rounded-2xl focus:border-sky-600 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500 text-center py-8">Đề thi chưa có câu hỏi.</p>
              )}
            </div>

            {/* Footer Controls */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Câu trước</span>
              </button>

              <div className="flex items-center gap-2">
                {currentIdx < questions.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 px-4 py-2.5 text-xs font-bold text-sky-800 bg-sky-100 hover:bg-sky-200 rounded-xl cursor-pointer"
                  >
                    <span>Câu tiếp</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSubmitExam}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{saving ? 'Đang nộp bài...' : 'Nộp bài & Xem điểm'}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Result & Encouragement Screen */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {resultSummary && praiseInfo && (
              <div
                className={`bg-linear-to-r ${praiseInfo.tone} rounded-3xl p-6 text-white shadow-lg space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-4xl shrink-0">
                      {praiseInfo.emoji}
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold flex items-center gap-2">
                        <span>{praiseInfo.title}</span>
                        <Sparkles className="w-5 h-5 text-amber-200" />
                      </h3>
                      <p className="text-xs sm:text-sm text-white/90 mt-1">{praiseInfo.desc}</p>
                    </div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-xs rounded-2xl px-5 py-3 text-center">
                    <span className="text-[11px] uppercase font-bold block text-white/80">Điểm số</span>
                    <span className="text-3xl font-extrabold font-math">
                      {resultSummary.score10}/10
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/20 text-center">
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <div className="text-[11px] text-white/80">Số câu đúng</div>
                    <div className="text-base font-extrabold font-math">
                      {resultSummary.correctCount}/{resultSummary.total}
                    </div>
                  </div>
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <div className="text-[11px] text-white/80">Sao thưởng</div>
                    <div className="text-base font-extrabold font-math flex items-center justify-center gap-1">
                      <Star className="w-4 h-4 fill-amber-300 text-amber-200" />
                      <span>+{resultSummary.starsEarned} ⭐</span>
                    </div>
                  </div>
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <div className="text-[11px] text-white/80">Thời gian làm</div>
                    <div className="text-base font-extrabold font-math">
                      {formatTimer(resultSummary.timeSpentSeconds)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isStaffPreview && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium flex flex-wrap items-center justify-between gap-2">
                <span>
                  Chế độ xem thử của {currentUser?.role === 'admin' ? 'Admin' : 'Giáo viên'}: kết quả này không lưu vào bảng xếp hạng của học sinh.
                </span>
                {effectiveReviewMode !== 'full_after_submit' && !deadlineUnlocked && (
                  <button
                    type="button"
                    onClick={() => setStaffShowFullAnswers((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 font-bold cursor-pointer"
                  >
                    {staffShowFullAnswers ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Xem đúng như Học sinh</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-sky-600" />
                        <span>Hiện đáp án (Chế độ GV)</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Answer Review */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-sky-600" />
                  <span>
                    {canSeeFullAnswers
                      ? 'Xem lại bài làm & lời giải chi tiết'
                      : canSeeHints
                        ? 'Xem lại kết quả & Gợi ý tự sửa câu sai'
                        : 'Kết quả chấm bài (Đáp án đang được giữ kín)'}
                  </span>
                </h4>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                  {!canSeeFullAnswers && <Lock className="w-3 h-3 text-amber-600" />}
                  <span>
                    {deadlineUnlocked && effectiveReviewMode !== 'full_after_submit'
                      ? 'Đã mở đáp án sau hạn nộp'
                      : getAnswerReviewModeShortLabel(effectiveReviewMode)}
                  </span>
                </span>
              </div>

              {!canSeeFullAnswers && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                    canSeeHints
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-900'
                  }`}
                >
                  {canSeeHints ? (
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    {canSeeHints ? (
                      <p>
                        Thầy/cô đang bật chế độ <strong>Ẩn đáp án — chỉ hiện gợi ý</strong> để con
                        tự suy nghĩ sửa lại câu chưa đúng thay vì nhìn kết quả ngay.
                      </p>
                    ) : (
                      <p>
                        Thầy/cô đang bật chế độ <strong>Bảo mật đề thi</strong>: hệ thống chỉ báo
                        điểm và câu đúng/sai, tạm giữ kín đáp án và lời giải chi tiết.
                      </p>
                    )}
                    {contest.revealAnswersAfterDeadline && contest.endDate && (
                      <p className="mt-1 font-semibold">
                        Đáp án chi tiết sẽ tự động mở sau ngày {formatDateVN(contest.endDate)}.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const userAns = answers[q.id] || '';
                  const ok = checkContestAnswer(q, userAns);
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-2xl border space-y-2 ${
                        ok
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          Câu {idx + 1}: {q.prompt}
                        </p>
                        {ok ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs space-y-1.5">
                        <p className="text-slate-700">
                          Bài làm của con:{' '}
                          <strong className={ok ? 'text-emerald-700' : 'text-rose-700'}>
                            {userAns || '(Chưa trả lời)'}
                          </strong>
                          {ok && (
                            <span className="ml-2 inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                              Chính xác
                            </span>
                          )}
                        </p>

                        {!ok && canSeeFullAnswers && (
                          <p className="text-emerald-800">
                            Đáp án đúng: <strong>{q.answer}</strong>
                          </p>
                        )}

                        {canSeeFullAnswers && q.explanation && (
                          <p className="text-slate-600 bg-white/80 p-2.5 rounded-xl border border-slate-200/70">
                            💡 <strong>Giải thích:</strong> {q.explanation}
                          </p>
                        )}

                        {!ok && canSeeHints && (
                          <div className="bg-amber-50/90 border border-amber-200 text-amber-900 p-2.5 rounded-xl space-y-1">
                            <p className="font-bold flex items-center gap-1.5">
                              <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span>Gợi ý tư duy (chưa hiện đáp án):</span>
                            </p>
                            <p className="leading-relaxed">
                              {q.hint ||
                                'Con hãy đọc kỹ lại yêu cầu đề bài, tính nháp cẩn thận từng bước rồi kiểm tra lại kết quả nhé!'}
                            </p>
                          </div>
                        )}

                        {!ok && !canSeeFullAnswers && !canSeeHints && (
                          <p className="text-slate-600 bg-white/80 p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>Đáp án và lời giải đang được thầy/cô giữ kín.</span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              {!canSeeFullAnswers &&
                resultSummary &&
                resultSummary.correctCount < resultSummary.total && (
                  <button
                    type="button"
                    onClick={handleRetryExam}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Làm lại bài để tự sửa câu sai</span>
                  </button>
                )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer shadow-xs"
              >
                <Trophy className="w-4 h-4" />
                <span>Hoàn thành &amp; Quay lại</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
