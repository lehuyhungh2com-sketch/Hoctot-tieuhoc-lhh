import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  HelpCircle,
  Lightbulb,
  Lock,
  Mic,
  MicOff,
  RefreshCw,
  RotateCcw,
  Volume2,
  XCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Question, Subject } from '../types';
import { MathVisual } from './MathVisual';
import {
  PronunciationEvaluation,
  buildPronunciationTarget,
  extractSpeakableEnglish,
  isSpeechRecognitionSupported,
  speakEnglish,
  startEnglishSpeechCheck,
} from '../utils/speech';
import {
  canUseStudentAi,
  getCachedAiHint,
  getStudentAiUsageToday,
  recordStudentAiCall,
  setCachedAiHint,
} from '../utils/aiQuota';
import { playCorrectChime, playSoftErrorTone } from '../utils/celebration';

interface QuestionCardProps {
  question: Question;
  index: number;
  isCompleted: boolean;
  showExpertLabels?: boolean;
  onRecordAttempt: (params: {
    question: Question;
    studentAnswer: string;
    isCorrect: boolean;
    starsEarned: number;
    usedHint: boolean;
  }) => void;
}

function normalizeAnswer(val: string, subject: Subject): string {
  const trimmed = val.trim().replace(/\s+/g, ' ');
  if (subject === 'math') {
    const compact = trimmed.replace(/\s+/g, '').replace(/,/g, '.').toLowerCase();
    // Ignore thousands separator dots in pure Vietnamese integers (e.g. "100.000" === "100000")
    if (/^\d{1,3}(\.\d{3})+$/.test(compact)) {
      return compact.replace(/\./g, '');
    }
    return compact;
  }
  return trimmed
    .replace(/\s+([?.!,;:])/g, '$1')
    .replace(/[.!?]+$/g, '')
    .toLowerCase();
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  isCompleted,
  showExpertLabels = false,
  onRecordAttempt,
}) => {
  const [selectedMcq, setSelectedMcq] = useState<string>('');
  const [fillValue, setFillValue] = useState<string>('');
  const [reorderTokens, setReorderTokens] = useState<{ id: number; text: string }[]>([]);
  const [availableTokens, setAvailableTokens] = useState<{ id: number; text: string }[]>(() =>
    (question.options ?? []).map((text, i) => ({ id: i, text }))
  );

  // TT 27/2020 Question Format States
  const [tfAnswers, setTfAnswers] = useState<Record<string, 'Đ' | 'S'>>({});
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [calcResult, setCalcResult] = useState<string>('');
  const [problemSolution, setProblemSolution] = useState<string>('');
  const [problemAnswer, setProblemAnswer] = useState<string>('');
  const [essayText, setEssayText] = useState<string>('');

  const [usedHint, setUsedHint] = useState(false);
  const [showBuiltInHint, setShowBuiltInHint] = useState(false);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);

  const [checking, setChecking] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealedSolution, setRevealedSolution] = useState(false);
  const [resultState, setResultState] = useState<{
    status: 'idle' | 'correct' | 'wrong';
    message: string;
    starsJustEarned?: number;
  }>({ status: 'idle', message: '' });

  const [apiError, setApiError] = useState<string | null>(null);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [similarQuestions, setSimilarQuestions] = useState<Question[]>([]);

  // English Listening & Speaking (0 API cost via Web Speech API)
  const [listeningHidePrompt, setListeningHidePrompt] = useState(false);
  const [isRecordingSpeech, setIsRecordingSpeech] = useState(false);
  const [speechEval, setSpeechEval] = useState<PronunciationEvaluation | null>(null);
  const [speechMicError, setSpeechMicError] = useState<string | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);
  const micSupported = React.useMemo(() => isSpeechRecognitionSupported(), []);

  // Stable randomized right items for matching
  const shuffledRights = React.useMemo(() => {
    if (!question.matchingPairs) return [];
    return [...question.matchingPairs.map((p) => p.right)].sort((a, b) => b.localeCompare(a));
  }, [question.matchingPairs]);

  const currentAnswer = React.useMemo(() => {
    switch (question.type) {
      case 'mcq':
        return selectedMcq;
      case 'reorder':
        return reorderTokens.map((t) => t.text).join(' ');
      case 'true_false': {
        const items = question.trueFalseItems ?? [];
        if (items.length === 0) return '';
        if (Object.keys(tfAnswers).length < items.length) return '';
        return items.map((it, idx) => `${String.fromCharCode(97 + idx)}: ${tfAnswers[it.id] || '?'}`).join('; ');
      }
      case 'matching': {
        const pairs = question.matchingPairs ?? [];
        if (pairs.length === 0) return '';
        if (Object.keys(matchedPairs).length < pairs.length) return '';
        return Object.entries(matchedPairs).map(([l, r]) => `${l} ↔ ${r}`).join('; ');
      }
      case 'essay_calc':
        return calcResult.trim();
      case 'essay_problem':
        return problemAnswer.trim() || problemSolution.trim();
      case 'essay_writing':
        return essayText.trim();
      case 'fill':
      default:
        return fillValue.trim();
    }
  }, [
    question.type,
    question.trueFalseItems,
    question.matchingPairs,
    selectedMcq,
    reorderTokens,
    tfAnswers,
    matchedPairs,
    calcResult,
    problemAnswer,
    problemSolution,
    essayText,
    fillValue,
  ]);

  const handlePickToken = (token: { id: number; text: string }) => {
    if (resultState.status === 'correct') return;
    setAvailableTokens((prev) => prev.filter((t) => t.id !== token.id));
    setReorderTokens((prev) => [...prev, token]);
    if (resultState.status === 'wrong') {
      setResultState({ status: 'idle', message: '' });
    }
  };

  const handleRemoveToken = (token: { id: number; text: string }) => {
    if (resultState.status === 'correct') return;
    setReorderTokens((prev) => prev.filter((t) => t.id !== token.id));
    setAvailableTokens((prev) => [...prev, token]);
    if (resultState.status === 'wrong') {
      setResultState({ status: 'idle', message: '' });
    }
  };

  const handleResetReorder = () => {
    setReorderTokens([]);
    setAvailableTokens((question.options ?? []).map((text, i) => ({ id: i, text })));
    setResultState({ status: 'idle', message: '' });
  };

  const handleRequestHint = async (forceAi = false) => {
    if (loadingHint) return;
    setUsedHint(true);
    setApiError(null);

    // 1. Prioritize built-in curriculum hint (0 Gemini API calls!)
    if (!forceAi && question.hint && question.hint.trim() && !showBuiltInHint) {
      setShowBuiltInHint(true);
      return;
    }

    // 2. Check browser hint cache before calling Gemini API
    const cacheKey = `${question.subject}::${question.id}::${question.prompt.trim().slice(0, 120)}`;
    const cached = getCachedAiHint(cacheKey);
    if (cached) {
      setAiHint(cached);
      return;
    }

    // 3. Respect daily student AI quota to avoid exhausting API limits
    if (!canUseStudentAi(false)) {
      if (question.hint && question.hint.trim()) {
        setShowBuiltInHint(true);
      } else {
        const quota = getStudentAiUsageToday();
        setApiError(
          `Hôm nay con đã dùng hết ${quota.limit} lượt hỏi AI chuyên sâu. Con hãy đọc kỹ lại đề bài và tự thử sức nhé!`
        );
      }
      return;
    }

    setLoadingHint(true);
    try {
      const res = await fetch('/api/ai/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: question.subject,
          topic: question.topic,
          prompt: question.prompt,
          options: question.options,
          passage: question.passage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể tải gợi ý từ Thầy/Cô AI.');
      }
      if (typeof data.hint === 'string' && data.hint.trim()) {
        setAiHint(data.hint);
        setCachedAiHint(cacheKey, data.hint);
        if (!data.cached) {
          recordStudentAiCall(false);
        }
      }
    } catch (err) {
      if (question.hint && question.hint.trim()) {
        setShowBuiltInHint(true);
      } else {
        setApiError(err instanceof Error ? err.message : 'Lỗi kết nối Thầy/Cô AI.');
      }
    } finally {
      setLoadingHint(false);
    }
  };

  const handleSubmit = async () => {
    const answerText = currentAnswer.trim();
    if (!answerText || checking) return;
    setApiError(null);

    // 1. Direct validation for specialized types
    let isExactMatch = false;
    if (question.type === 'true_false' && question.trueFalseItems) {
      isExactMatch = question.trueFalseItems.every((it) => tfAnswers[it.id] === it.answer);
    } else if (question.type === 'matching' && question.matchingPairs) {
      isExactMatch = question.matchingPairs.every((p) => matchedPairs[p.left] === p.right);
    } else {
      const normUser = normalizeAnswer(answerText, question.subject);
      const candidates = [question.answer, ...(question.acceptableAnswers ?? [])];
      isExactMatch = candidates.some((c) => normalizeAnswer(c, question.subject) === normUser);
    }

    if (isExactMatch) {
      if (revealedSolution) {
        setResultState({
          status: 'correct',
          message:
            'Con đã điền đúng kết quả sau khi xem đáp án. Vì đã mở đáp án trước đó nên câu này không cộng Sao vàng — con hãy bấm "Làm câu tương tự đổi số" bên dưới để tự chinh phục và nhận Sao nhé!',
          starsJustEarned: 0,
        });
        return;
      }
      const stars = isCompleted ? 0 : usedHint || wrongAttempts > 0 ? 5 : 10;
      const congrats =
        stars > 0
          ? `Hoan hô con! Con làm hoàn toàn chính xác và nhận được +${stars} Sao vàng. 🌟`
          : 'Tuyệt vời! Con đã trả lời chính xác câu hỏi này.';
      playCorrectChime();
      setResultState({
        status: 'correct',
        message: `${congrats} ${question.explanation}`,
        starsJustEarned: stars,
      });
      onRecordAttempt({
        question,
        studentAnswer: answerText,
        isCorrect: true,
        starsEarned: stars,
        usedHint,
      });
      return;
    }

    const recordWrongAndBuildFeedback = (aiFeedback?: string) => {
      playSoftErrorTone();
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      if (nextWrong >= 2) {
        setUsedHint(true);
      }

      const defaultGentleMsg =
        nextWrong === 1
          ? 'Kết quả của con chưa chính xác lắm. Con hãy đọc kỹ lại đề bài, kiểm tra lại phép tính hoặc từ khóa quan trọng rồi tự làm lại nhé!'
          : nextWrong === 2
            ? 'Vẫn chưa đúng rồi, nhưng con sắp tìm ra đấy! Thầy/Cô đã mở Gợi ý từng bước bên dưới để con tự suy nghĩ và tính lại nhé.'
            : 'Con đã thử 3 lần câu này! Nếu vẫn còn phân vân, con có thể bấm "Xem hướng dẫn & đáp án" để học cách làm, sau đó làm câu tương tự đổi số để nhận Sao vàng nhé.';

      setResultState({
        status: 'wrong',
        message: aiFeedback && aiFeedback.trim() ? aiFeedback.trim() : defaultGentleMsg,
      });
      onRecordAttempt({
        question,
        studentAnswer: answerText,
        isCorrect: false,
        starsEarned: 0,
        usedHint: usedHint || nextWrong >= 2,
      });
    };

    // Zero-API local grading for all structured/objective question types (saves ~85-90% Gemini API quota!)
    const needsSemanticAiCheck =
      question.type === 'essay_writing' ||
      (question.type === 'essay_problem' && problemSolution.trim().length > 8);

    if (!needsSemanticAiCheck || !canUseStudentAi(false)) {
      recordWrongAndBuildFeedback();
      return;
    }

    // Open-ended essay answer: send to Gemini AI Tutor for semantic check with 8s timeout and anti-leak fallback
    setChecking(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const res = await fetch('/api/ai/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: question.subject,
          topic: question.topic,
          prompt: question.prompt,
          expectedAnswer: question.answer,
          studentAnswer: answerText,
          explanation: question.explanation,
          passage: question.passage,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Thầy/Cô AI chưa chấm được bài.');
      }
      if (!data.cached) {
        recordStudentAiCall(false);
      }

      if (data.isCorrect) {
        if (revealedSolution) {
          setResultState({
            status: 'correct',
            message:
              'Con đã điền đúng kết quả sau khi xem đáp án. Hãy bấm "Làm câu tương tự đổi số" để tự giải và nhận Sao vàng nhé!',
            starsJustEarned: 0,
          });
        } else {
          const stars = isCompleted ? 0 : usedHint || wrongAttempts > 0 ? 5 : 10;
          playCorrectChime();
          setResultState({
            status: 'correct',
            message: `${data.feedback}${stars > 0 ? ` (+${stars} Sao vàng 🌟)` : ''}`,
            starsJustEarned: stars,
          });
          onRecordAttempt({
            question,
            studentAnswer: answerText,
            isCorrect: true,
            starsEarned: stars,
            usedHint,
          });
        }
      } else {
        recordWrongAndBuildFeedback(typeof data.feedback === 'string' ? data.feedback : undefined);
      }
    } catch {
      // Safe fallback when AI check times out or rate-limits: NEVER leak question.answer!
      const normUser = normalizeAnswer(answerText, question.subject);
      const normExpected = normalizeAnswer(question.answer, question.subject);
      const isClose =
        normExpected.length > 0 &&
        (normUser === normExpected ||
          (question.type === 'essay_problem' && normUser.includes(normExpected)));

      if (isClose) {
        if (revealedSolution) {
          setResultState({
            status: 'correct',
            message:
              'Con đã điền đúng sau khi xem đáp án. Hãy thử sức với câu tương tự đổi số bên dưới để nhận Sao vàng nhé!',
            starsJustEarned: 0,
          });
        } else {
          const stars = isCompleted ? 0 : usedHint || wrongAttempts > 0 ? 5 : 10;
          setResultState({
            status: 'correct',
            message: `Tuyệt vời! Đáp án của con rất chính xác. ${question.explanation} 🌟`,
            starsJustEarned: stars,
          });
          onRecordAttempt({
            question,
            studentAnswer: answerText,
            isCorrect: true,
            starsEarned: stars,
            usedHint,
          });
        }
      } else {
        recordWrongAndBuildFeedback();
      }
    } finally {
      setChecking(false);
    }
  };

  const handleGenerateSimilar = async () => {
    if (loadingSimilar) return;
    setApiError(null);

    if (!canUseStudentAi(false)) {
      const quota = getStudentAiUsageToday();
      setApiError(
        `Hôm nay con đã dùng hết ${quota.limit} lượt tạo bài AI mới. Con hãy tiếp tục luyện các bài trong SGK hoặc quay lại vào ngày mai nhé!`
      );
      return;
    }

    setLoadingSimilar(true);
    try {
      const res = await fetch('/api/ai/similar-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: question.subject,
          topic: question.topic,
          prompt: question.prompt,
          answer: question.answer,
          level: question.level,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể tạo bài tương tự.');
      }
      if (data.question) {
        recordStudentAiCall(false);
        setSimilarQuestions((prev) => [data.question, ...prev]);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Lỗi kết nối Thầy/Cô AI.');
    } finally {
      setLoadingSimilar(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentAnswer.trim()) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const speechSource =
    question.subject === 'english' ? extractSpeakableEnglish(question) : question.speakText || question.prompt;
  const pronunciationTarget =
    question.subject === 'english' ? buildPronunciationTarget(question) : speechSource;

  const handleTogglePronunciationMic = () => {
    setSpeechMicError(null);
    if (isRecordingSpeech) {
      stopMicRef.current?.();
      stopMicRef.current = null;
      setIsRecordingSpeech(false);
      return;
    }
    stopMicRef.current = startEnglishSpeechCheck(pronunciationTarget, {
      onStart: () => setIsRecordingSpeech(true),
      onResult: (evaluation) => setSpeechEval(evaluation),
      onError: (msg) => setSpeechMicError(msg),
      onEnd: () => {
        setIsRecordingSpeech(false);
        stopMicRef.current = null;
      },
    });
  };

  return (
    <div
      id={`q-${question.id}`}
      className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 transition-colors duration-150 hover:border-sky-300 scroll-mt-24 shadow-xs"
      onKeyDown={
        question.type !== 'fill' && question.type !== 'essay_problem' && question.type !== 'essay_writing'
          ? handleKeyDown
          : undefined
      }
    >
      {/* Question Meta Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          <span className="font-bold text-sky-700">Câu {index + 1}</span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
          <span aria-hidden="true">·</span>
          {showExpertLabels ? (
            <>
              <span>{question.level === 'advanced' ? 'Thử thách nâng cao' : 'Cơ bản chuẩn SGK'}</span>
              {question.cognitiveLevel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                      question.cognitiveLevel === 1
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : question.cognitiveLevel === 2
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-purple-50 text-purple-800 border-purple-200'
                    }`}
                  >
                    {question.cognitiveLevel === 1
                      ? 'Mức 1: Nhận biết'
                      : question.cognitiveLevel === 2
                      ? 'Mức 2: Kết nối'
                      : 'Mức 3: Vận dụng'}
                  </span>
                </>
              )}
            </>
          ) : (
            <span className="text-amber-700 font-bold">
              {question.level === 'advanced' ? '⭐⭐⭐ Thử thách' : '⭐ Bài cơ bản'}
            </span>
          )}

          {showExpertLabels && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium border border-slate-200">
                {question.type === 'mcq'
                  ? 'Trắc nghiệm'
                  : question.type === 'true_false'
                  ? 'Đúng / Sai'
                  : question.type === 'matching'
                  ? 'Nối cột'
                  : question.type === 'fill'
                  ? 'Điền khuyết'
                  : question.type === 'reorder'
                  ? 'Sắp xếp'
                  : 'Tự luận'}
              </span>
            </>
          )}

          {showExpertLabels && question.isAiGenerated && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-600 font-semibold">AI</span>
            </>
          )}
        </div>

        {(isCompleted || resultState.status === 'correct') && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Đã hoàn thành</span>
          </div>
        )}
      </div>

      {/* Reading Passage for Comprehension */}
      {question.passage && (
        <div className="mb-4 p-4 bg-sky-50/70 border border-sky-200 rounded-xl">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-xs font-semibold text-sky-800">Đoạn văn đọc hiểu</span>
            {question.subject === 'english' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglish(question.passage!, 'normal')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-sky-800 bg-white border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Nghe đoạn văn
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(question.passage!, 'slow')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-amber-800 bg-white border border-amber-200 rounded-lg hover:bg-amber-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Nghe chậm
                </button>
              </div>
            )}
          </div>
          <p className="text-base leading-relaxed text-slate-800 whitespace-pre-line">{question.passage}</p>
        </div>
      )}

      {/* Question Prompt + English Listening & Speaking Controls */}
      <div className="mb-4">
        {question.subject === 'english' && listeningHidePrompt && resultState.status !== 'correct' ? (
          <div className="p-4 rounded-xl bg-indigo-50/80 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-indigo-950">
              <Headphones className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>Chế độ Luyện nghe đang bật — hãy bấm nghe tiếng Anh để trả lời câu hỏi nhé!</span>
            </div>
            <button
              type="button"
              onClick={() => setListeningHidePrompt(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-800 bg-white border border-indigo-300 rounded-lg hover:bg-indigo-100 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Hiện chữ đề bài</span>
            </button>
          </div>
        ) : (
          <p className="text-lg md:text-[19px] font-semibold text-slate-900 leading-relaxed">{question.prompt}</p>
        )}

        {question.subject === 'english' && (
          <div className="mt-3 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speakEnglish(speechSource, 'normal')}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-xl hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                Đọc bình thường
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(speechSource, 'slow')}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                Đọc chậm rõ từng từ
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !listeningHidePrompt;
                  setListeningHidePrompt(next);
                  if (next) speakEnglish(speechSource, 'normal');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  listeningHidePrompt
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                {listeningHidePrompt ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>{listeningHidePrompt ? 'Hiện lại chữ' : 'Luyện nghe (Ẩn chữ)'}</span>
              </button>
              {micSupported && (
                <button
                  type="button"
                  onClick={handleTogglePronunciationMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isRecordingSpeech
                      ? 'bg-rose-600 text-white border-rose-700 animate-pulse'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {isRecordingSpeech ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecordingSpeech ? 'Đang nghe con đọc...' : 'Luyện đọc (Mic)'}</span>
                </button>
              )}
            </div>

            {speechMicError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {speechMicError}
              </div>
            )}

            {speechEval && (
              <div
                className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  speechEval.level === 'great'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : speechEval.level === 'good'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="space-y-0.5">
                  <p>
                    Con vừa đọc: <strong>&ldquo;{speechEval.spokenText}&rdquo;</strong>
                    <span className="text-slate-500 ml-1.5">
                      (Câu mẫu: {pronunciationTarget})
                    </span>
                  </p>
                  <p className="font-medium">{speechEval.feedback}</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white font-extrabold font-mono text-xs border border-current/20 shrink-0">
                  {speechEval.score}% chuẩn
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Visual SVG Diagram if present */}
      {question.visual && (
        <div className="mb-5">
          <MathVisual visual={question.visual} />
        </div>
      )}

      {/* Interactive Answer Input Area */}
      <div className="mb-5">
        {question.type === 'mcq' && question.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={`Lựa chọn cho câu ${index + 1}`}>
            {question.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selectedMcq === opt;
              const isSuccessSelected = isSelected && resultState.status === 'correct';
              const isWrongSelected = isSelected && resultState.status === 'wrong';

              return (
                <button
                  key={`${opt}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (resultState.status === 'correct') return;
                    setSelectedMcq(opt);
                    if (resultState.status === 'wrong') {
                      setResultState({ status: 'idle', message: '' });
                    }
                  }}
                  className={`flex items-center gap-3 text-left px-4 py-3.5 rounded-xl border text-base font-medium transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    isSuccessSelected
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isWrongSelected
                        ? 'bg-rose-50 border-rose-400 text-rose-900'
                        : isSelected
                          ? 'bg-sky-50 border-sky-600 text-sky-950 shadow-xs'
                          : 'bg-slate-50/60 border-slate-200 text-slate-800 hover:bg-sky-50/60 hover:border-sky-300'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                      isSuccessSelected
                        ? 'bg-emerald-600 text-white'
                        : isWrongSelected
                          ? 'bg-rose-600 text-white'
                          : isSelected
                            ? 'bg-sky-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {question.type === 'fill' && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={fillValue}
              disabled={resultState.status === 'correct'}
              onChange={(e) => {
                setFillValue(e.target.value);
                if (resultState.status === 'wrong') {
                  setResultState({ status: 'idle', message: '' });
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                question.subject === 'math'
                  ? 'Nhập đáp án (ví dụ: 46 hoặc 3/4) rồi nhấn Enter...'
                  : question.subject === 'vietnamese'
                    ? 'Nhập từ hoặc cụm từ đáp án rồi nhấn Enter...'
                    : 'Nhập từ còn thiếu rồi nhấn Enter...'
              }
              className="flex-1 px-4 py-3 text-base md:text-lg font-medium bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:outline-none font-math"
            />
          </div>
        )}

        {/* TYPE: REORDER (SẮP XẾP TỪ / CỤM TỪ THÀNH CÂU) */}
        {question.type === 'reorder' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500 italic">
                Con bấm lần lượt vào các thẻ từ bên dưới để ghép thành câu hoàn chỉnh:
              </p>
              {reorderTokens.length > 0 && resultState.status !== 'correct' && (
                <button
                  type="button"
                  onClick={handleResetReorder}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Xếp lại
                </button>
              )}
            </div>

            <div className="min-h-[56px] p-3 rounded-xl bg-slate-100 border border-slate-300 flex flex-wrap gap-2 items-center">
              {reorderTokens.length > 0 ? (
                reorderTokens.map((token) => (
                  <button
                    key={token.id}
                    type="button"
                    disabled={resultState.status === 'correct'}
                    onClick={() => handleRemoveToken(token)}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer shadow-xs"
                    title="Bấm để bỏ thẻ này ra"
                  >
                    {token.text}
                  </button>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">
                  Câu con ghép sẽ hiện ở đây...
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {availableTokens.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  disabled={resultState.status === 'correct'}
                  onClick={() => handlePickToken(token)}
                  className="px-3 py-1.5 rounded-lg bg-white text-slate-800 text-sm font-semibold border border-slate-300 hover:border-sky-500 hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  {token.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TYPE: TRUE / FALSE (Đ / S) */}
        {question.type === 'true_false' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 italic">
              Con hãy bấm chọn Đúng (Đ) hoặc Sai (S) cho từng ý bên dưới:
            </p>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              {(question.trueFalseItems ?? []).map((item, idx) => {
                const currentChoice = tfAnswers[item.id];
                return (
                  <div
                    key={item.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="flex items-start gap-2.5 text-sm text-slate-800 font-medium">
                      <span className="font-bold text-sky-700 shrink-0">
                        {String.fromCharCode(97 + idx)})
                      </span>
                      <span>{item.statement}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        type="button"
                        disabled={resultState.status === 'correct'}
                        onClick={() => {
                          setTfAnswers((prev) => ({ ...prev, [item.id]: 'Đ' }));
                          if (resultState.status === 'wrong') setResultState({ status: 'idle', message: '' });
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          currentChoice === 'Đ'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-2 ring-emerald-300'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-500 hover:bg-emerald-50'
                        }`}
                      >
                        Đúng (Đ)
                      </button>
                      <button
                        type="button"
                        disabled={resultState.status === 'correct'}
                        onClick={() => {
                          setTfAnswers((prev) => ({ ...prev, [item.id]: 'S' }));
                          if (resultState.status === 'wrong') setResultState({ status: 'idle', message: '' });
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          currentChoice === 'S'
                            ? 'bg-rose-600 text-white border-rose-600 shadow-xs ring-2 ring-rose-300'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-rose-500 hover:bg-rose-50'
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

        {/* TYPE: MATCHING (NỐI CỘT A - CỘT B) */}
        {question.type === 'matching' && question.matchingPairs && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 italic">
              Hướng dẫn: Bấm vào một mục ở Cột A (sẽ sáng màu xanh), sau đó bấm vào mục tương ứng ở Cột B để ghép đôi.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Column A */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-1 border-b">
                  Cột A (Vế đề bài)
                </div>
                {question.matchingPairs.map((pair, idx) => {
                  const isSelected = selectedLeft === pair.left;
                  const targetRight = matchedPairs[pair.left];
                  return (
                    <button
                      key={pair.left}
                      type="button"
                      disabled={resultState.status === 'correct'}
                      onClick={() => {
                        if (resultState.status === 'correct') return;
                        setSelectedLeft(pair.left);
                      }}
                      className={`w-full text-left p-3 rounded-xl border text-sm font-medium transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-sky-100 border-sky-500 text-sky-950 ring-2 ring-sky-400 font-bold'
                          : targetRight
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-sky-300 hover:bg-sky-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{pair.left}</span>
                      </div>
                      {targetRight && (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0">
                          → {targetRight}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Column B */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-1 border-b">
                  Cột B (Kết quả / Ý nghĩa)
                </div>
                {shuffledRights.map((rightItem, idx) => {
                  const matchedLeft = Object.entries(matchedPairs).find(([, r]) => r === rightItem)?.[0];
                  return (
                    <button
                      key={rightItem}
                      type="button"
                      disabled={resultState.status === 'correct' || (!selectedLeft && !matchedLeft)}
                      onClick={() => {
                        if (!selectedLeft || resultState.status === 'correct') return;
                        setMatchedPairs((prev) => ({ ...prev, [selectedLeft]: rightItem }));
                        setSelectedLeft(null);
                        if (resultState.status === 'wrong') setResultState({ status: 'idle', message: '' });
                      }}
                      className={`w-full text-left p-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-2 ${
                        matchedLeft
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-semibold'
                          : selectedLeft
                          ? 'bg-amber-50/80 border-amber-300 text-amber-950 hover:bg-amber-100 cursor-pointer animate-pulse'
                          : 'bg-slate-50/60 border-slate-200 text-slate-700 opacity-80 cursor-default'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{rightItem}</span>
                      </div>
                      {matchedLeft && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMatchedPairs((prev) => {
                              const next = { ...prev };
                              delete next[matchedLeft];
                              return next;
                            });
                          }}
                          className="text-xs text-rose-500 hover:text-rose-700 font-bold px-2 py-0.5 rounded-md hover:bg-rose-50 cursor-pointer"
                          title="Hủy nối đôi này"
                        >
                          ✕ Hủy
                        </button>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            {Object.keys(matchedPairs).length > 0 && resultState.status !== 'correct' && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setMatchedPairs({});
                    setSelectedLeft(null);
                    setResultState({ status: 'idle', message: '' });
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Xóa nối lại từ đầu
                </button>
              </div>
            )}
          </div>
        )}

        {/* TYPE: ESSAY CALCULATION (ĐẶT TÍNH RỒI TÍNH) */}
        {question.type === 'essay_calc' && (
          <div className="space-y-4">
            {question.calcLayout && (
              <div className="inline-block p-4 bg-slate-50 border border-slate-300 rounded-2xl font-math text-xl font-bold text-slate-900 tracking-wider shadow-xs">
                <div className="text-right pr-2">{question.calcLayout.num1}</div>
                <div className="flex items-center justify-between gap-6 border-b-2 border-slate-800 pb-1">
                  <span className="text-slate-600 text-base">{question.calcLayout.operation}</span>
                  <span>{question.calcLayout.num2}</span>
                </div>
                <div className="pt-2 text-right text-sky-700 pr-2">
                  {calcResult || '?'}
                </div>
              </div>
            )}
            <div className="max-w-md space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Nhập kết quả phép tính của con:
              </label>
              <input
                type="text"
                value={calcResult}
                disabled={resultState.status === 'correct'}
                onChange={(e) => {
                  setCalcResult(e.target.value);
                  if (resultState.status === 'wrong') setResultState({ status: 'idle', message: '' });
                }}
                onKeyDown={handleKeyDown}
                placeholder="Gõ kết quả phép tính rồi nhấn Enter..."
                className="w-full px-4 py-3 text-base md:text-lg font-medium bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:outline-none font-math"
              />
            </div>
          </div>
        )}

        {/* TYPE: ESSAY PROBLEM (GIẢI BÀI TOÁN CÓ LỜI VĂN) */}
        {question.type === 'essay_problem' && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
              <p className="font-semibold">Mẫu trình bày bài giải chuẩn tiểu học:</p>
              <p className="font-mono text-[11px] text-amber-800">
                • Câu lời giải: ...<br />
                • Phép tính (đơn vị): ...<br />
                • Đáp số: ...
              </p>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Trình bày bài giải chi tiết (không bắt buộc nhưng giúp Thầy/Cô AI chấm chuẩn):
              </label>
              <textarea
                rows={4}
                value={problemSolution}
                disabled={resultState.status === 'correct'}
                onChange={(e) => setProblemSolution(e.target.value)}
                placeholder="Con hãy viết các bước giải vào đây..."
                className="w-full p-3.5 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:outline-none leading-relaxed"
              />
            </div>
            <div className="max-w-md space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Đáp số chính (kết quả cuối cùng):
              </label>
              <input
                type="text"
                value={problemAnswer}
                disabled={resultState.status === 'correct'}
                onChange={(e) => {
                  setProblemAnswer(e.target.value);
                  if (resultState.status === 'wrong') setResultState({ status: 'idle', message: '' });
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ví dụ: 70 và 50 (hoặc 125 kg)..."
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:outline-none font-math"
              />
            </div>
          </div>
        )}

        {/* TYPE: ESSAY WRITING (VIẾT CÂU / ĐOẠN VĂN TIẾNG VIỆT HOẶC TIẾNG ANH) */}
        {question.type === 'essay_writing' && (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              {question.subject === 'vietnamese'
                ? 'Câu trả lời / Viết câu, đoạn văn Tiếng Việt của con:'
                : 'Câu trả lời / Viết câu của con bằng Tiếng Anh:'}
            </label>
            <textarea
              rows={question.subject === 'vietnamese' ? 4 : 3}
              value={essayText}
              disabled={resultState.status === 'correct'}
              onChange={(e) => {
                setEssayText(e.target.value);
                if (resultState.status === 'wrong') setResultState({ status: 'idle', message: '' });
              }}
              placeholder={
                question.subject === 'vietnamese'
                  ? 'Con hãy viết câu hoặc đoạn văn tiếng Việt hoàn chỉnh vào đây...'
                  : "Type your complete English sentence here (e.g., I get up at six o'clock)..."
              }
              className="w-full p-3.5 text-base bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:outline-none leading-relaxed"
            />
          </div>
        )}
      </div>

      {/* 3 Practice Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleRequestHint(false)}
          disabled={loadingHint}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {loadingHint ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4 text-amber-600" />}
          <span>💡 Gợi ý từng bước</span>
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!currentAnswer.trim() || checking || resultState.status === 'correct'}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>✅ Nộp bài &amp; Kiểm tra</span>
        </button>

        <button
          type="button"
          onClick={handleGenerateSimilar}
          disabled={loadingSimilar}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {loadingSimilar ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 text-indigo-600" />}
          <span>🔄 Tạo bài tương tự</span>
        </button>
      </div>

      {/* API Error Alert */}
      {apiError && (
        <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-sm text-rose-800">
          <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{apiError}</span>
        </div>
      )}

      {/* Progressive Step-by-Step Hint Box (built-in hint first — 0 API calls; optional AI deeper hint) */}
      {(aiHint ||
        (showBuiltInHint && question.hint) ||
        (wrongAttempts >= 2 && resultState.status !== 'correct' && question.hint)) && (
        <div className="mt-4 p-4 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>
                {aiHint
                  ? 'Thầy/Cô AI gợi ý chi tiết cho con (không lộ đáp án · tự làm đúng nhận +5 Sao):'
                  : wrongAttempts >= 2 && !showBuiltInHint
                    ? 'Gợi ý từng bước (tự động mở sau lần thử 2 — con tự tính lại nhé):'
                    : 'Gợi ý từng bước chuẩn bài học (không lộ đáp án · tự làm đúng nhận +5 Sao):'}
              </span>
            </div>
            {!aiHint && (
              <button
                type="button"
                onClick={() => handleRequestHint(true)}
                disabled={loadingHint}
                className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer disabled:opacity-50"
              >
                {loadingHint ? 'Đang hỏi AI...' : 'Cần giải thích thêm? Hỏi Thầy/Cô AI'}
              </button>
            )}
          </div>
          <p className="text-sm md:text-base text-amber-950 leading-relaxed whitespace-pre-line">
            {aiHint || question.hint}
          </p>
        </div>
      )}

      {/* Grading & Feedback Box */}
      {resultState.status !== 'idle' && (
        <div
          className={`mt-4 p-4 rounded-xl border space-y-3 ${
            resultState.status === 'correct'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {resultState.status === 'correct' ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-800">Chính xác rồi! — Nhận xét của Thầy/Cô AI</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span className="text-rose-800">Chưa đúng lắm, con tự suy nghĩ sửa lại nhé!</span>
                </>
              )}
            </div>
            {resultState.status === 'wrong' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/80 border border-rose-200 text-[11px] font-bold text-rose-800">
                <Lock className="w-3 h-3" />
                {wrongAttempts < 3
                  ? `Đáp án đang khóa · Lần thử ${wrongAttempts}/3`
                  : 'Đã thử 3 lần · Có thể xem hướng dẫn'}
              </span>
            )}
          </div>

          <p className="text-sm md:text-base leading-relaxed whitespace-pre-line">{resultState.message}</p>

          {/* Anti-answer-peek progressive unlock after 3 wrong tries */}
          {resultState.status === 'wrong' && wrongAttempts >= 3 && !revealedSolution && (
            <div className="pt-2 border-t border-rose-200/80 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealedSolution(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-900 bg-white border border-rose-300 hover:bg-rose-100 rounded-xl cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Xem hướng dẫn &amp; đáp án (sẽ không cộng Sao câu này)</span>
              </button>
              <button
                type="button"
                onClick={handleGenerateSimilar}
                disabled={loadingSimilar}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer disabled:opacity-50"
              >
                {loadingSimilar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>Làm câu tương tự đổi số</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Revealed Solution Box (only shown if student explicitly unlocked after 3 wrong tries) */}
      {revealedSolution && (
        <div className="mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-indigo-600" />
              <span>Hướng dẫn cách làm &amp; Đáp án chuẩn</span>
            </span>
            <span className="text-[11px] font-semibold text-indigo-700">
              Hãy làm câu tương tự đổi số để tự chinh phục &amp; nhận Sao vàng!
            </span>
          </div>
          <p className="text-sm font-bold text-slate-900">
            Đáp án chuẩn: <span className="text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">{question.answer}</span>
          </p>
          {question.explanation && (
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{question.explanation}</p>
          )}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleGenerateSimilar}
              disabled={loadingSimilar}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer disabled:opacity-50"
            >
              {loadingSimilar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>🔄 Làm câu tương tự đổi số để nhận Sao vàng</span>
            </button>
          </div>
        </div>
      )}

      {/* Generated Similar Practice Questions */}
      {similarQuestions.length > 0 && (
        <div className="mt-5 pt-5 border-t border-slate-200 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-indigo-800">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Bài luyện tập tương tự do Thầy/Cô AI tạo cho con ({similarQuestions.length})</span>
          </div>
          {similarQuestions.map((sq, sIdx) => (
            <QuestionCard
              key={sq.id}
              question={sq}
              index={sIdx}
              isCompleted={false}
              onRecordAttempt={onRecordAttempt}
            />
          ))}
        </div>
      )}
    </div>
  );
};
