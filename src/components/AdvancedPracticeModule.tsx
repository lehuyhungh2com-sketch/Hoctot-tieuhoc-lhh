import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Loader2,
  Printer,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Question, WeekLesson } from '../types';
import { QuestionCard } from './QuestionCard';
import { getSubjectLabelVi } from '../utils/advancedLessonBank';

interface AdvancedPracticeModuleProps {
  lesson: WeekLesson;
  questions: Question[];
  completedIds: string[];
  previewMode: boolean;
  showExpertLabels: boolean;
  generatingMore: boolean;
  hasExtraGenerated: boolean;
  bannerMessage?: string | null;
  onDismissBanner?: () => void;
  onGenerateMore: () => void;
  onResetExtras: () => void;
  onOpenPrint: () => void;
  onBackToStandard: () => void;
  onRecordAttempt: (params: {
    question: Question;
    studentAnswer: string;
    isCorrect: boolean;
    starsEarned: number;
    usedHint: boolean;
  }) => void;
}

export const AdvancedPracticeModule: React.FC<AdvancedPracticeModuleProps> = ({
  lesson,
  questions,
  completedIds,
  previewMode,
  showExpertLabels,
  generatingMore,
  hasExtraGenerated,
  bannerMessage,
  onDismissBanner,
  onGenerateMore,
  onResetExtras,
  onOpenPrint,
  onBackToStandard,
  onRecordAttempt,
}) => {
  const [viewMode, setViewMode] = useState<'focus' | 'list'>(() =>
    previewMode ? 'list' : 'focus'
  );
  const [focusIdx, setFocusIdx] = useState<number>(0);

  useEffect(() => {
    if (previewMode) {
      setFocusIdx(0);
      return;
    }
    const firstOpen = questions.findIndex((q) => !completedIds.includes(q.id));
    setFocusIdx(firstOpen >= 0 ? firstOpen : 0);
  }, [lesson.id, previewMode]);

  useEffect(() => {
    if (focusIdx >= questions.length && questions.length > 0) {
      setFocusIdx(questions.length - 1);
    }
  }, [questions.length, focusIdx]);

  const doneCount = previewMode
    ? 0
    : questions.filter((q) => completedIds.includes(q.id)).length;
  const totalCount = questions.length;
  const masteryPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const allConquered = !previewMode && totalCount > 0 && doneCount === totalCount;
  const safeIdx = totalCount > 0 ? Math.min(focusIdx, totalCount - 1) : 0;
  const activeQuestion = questions[safeIdx];

  return (
    <div className="space-y-4">
      {/* Main Advanced Module Header & Progress Deck */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-amber-700">Modul Bài tập nâng cao</span>
              <span aria-hidden="true">·</span>
              <span>{getSubjectLabelVi(lesson.subject)}</span>
              <span aria-hidden="true">·</span>
              <span>Mức độ Vận dụng &amp; Tư duy</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-semibold text-slate-700">
                {totalCount} thử thách
              </span>
            </div>

            <h3 className="text-lg md:text-xl font-bold text-slate-900">
              Chinh phục nâng cao: {lesson.title}
            </h3>

            <p className="text-sm text-slate-600 leading-relaxed">
              Hệ thống bài tập nâng cao bám sát chuyên đề <strong>{lesson.topic}</strong> giúp con
              rèn tư duy suy luận, tính nhanh và diễn đạt sáng tạo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGenerateMore}
              disabled={generatingMore}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs md:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {generatingMore ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-100" />
              )}
              <span>{generatingMore ? 'Đang tạo...' : '+3 thử thách mới'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPrint}
              disabled={totalCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs md:text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>In phiếu nâng cao</span>
            </button>

            {hasExtraGenerated && (
              <button
                type="button"
                onClick={onResetExtras}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar + View Mode Switcher */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {!previewMode ? (
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex-1 max-w-xs bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    allConquered ? 'bg-emerald-600' : 'bg-amber-500'
                  }`}
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <span className="text-xs font-medium text-slate-600 font-mono tabular-nums whitespace-nowrap">
                {doneCount}/{totalCount} hoàn thành ({masteryPct}%)
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              Xem trước toàn bộ thử thách nâng cao của bài học để giao bài hoặc in phiếu cho học sinh.
            </p>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'focus'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Từng thử thách
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Toàn bộ đề
              </button>
            </div>

            <button
              type="button"
              onClick={onBackToStandard}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Bài tập chuẩn</span>
            </button>
          </div>
        </div>

        {/* Challenge Quick Navigator */}
        {totalCount > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 mr-1 shrink-0">
              Chọn thử thách:
            </span>
            {questions.map((q, idx) => {
              const isDone = !previewMode && completedIds.includes(q.id);
              const isActive = viewMode === 'focus' && safeIdx === idx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    if (viewMode === 'focus') {
                      setFocusIdx(idx);
                    } else {
                      document
                        .getElementById(`adv-q-${q.id}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  className={`px-2.5 py-1.5 text-xs font-semibold font-mono tabular-nums rounded-lg border transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-amber-600 text-white border-amber-600'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  <span>Thử thách {idx + 1}</span>
                  {isDone && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        )}

        {bannerMessage && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{bannerMessage}</span>
            </div>
            {onDismissBanner && (
              <button
                type="button"
                onClick={onDismissBanner}
                className="text-amber-700 hover:text-amber-950 px-2 py-0.5 text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mastery Celebration Banner when all advanced questions in this lesson are completed */}
      {allConquered && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Xuất sắc! Con đã chinh phục toàn bộ Modul Nâng cao của {lesson.title}
              </p>
              <p className="text-xs text-emerald-800 mt-0.5">
                Con có thể bấm &ldquo;+3 thử thách mới&rdquo; để luyện thêm biến thể đổi số hoặc
                chuyển sang bài học tiếp theo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGenerateMore}
            disabled={generatingMore}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            <Award className="w-4 h-4" />
            <span>Luyện thêm 3 câu nâng cao</span>
          </button>
        </div>
      )}

      {/* Question Stage */}
      {totalCount === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Chưa có bài tập nâng cao nào được tải cho bài học này.
          </p>
          <button
            type="button"
            onClick={onGenerateMore}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Tạo bộ thử thách nâng cao</span>
          </button>
        </div>
      ) : viewMode === 'focus' && activeQuestion ? (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold text-xs font-mono tabular-nums">
                {safeIdx + 1}/{totalCount}
              </span>
              <span className="text-xs font-semibold text-slate-700">
                Thử thách tư duy nâng cao
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setFocusIdx((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Câu trước</span>
              </button>
              <button
                type="button"
                disabled={safeIdx === totalCount - 1}
                onClick={() => setFocusIdx((p) => Math.min(totalCount - 1, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <span>Câu tiếp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <QuestionCard
            key={activeQuestion.id}
            question={activeQuestion}
            index={safeIdx}
            isCompleted={!previewMode && completedIds.includes(activeQuestion.id)}
            showExpertLabels={previewMode ? true : showExpertLabels}
            onRecordAttempt={onRecordAttempt}
          />

          {!previewMode &&
            completedIds.includes(activeQuestion.id) &&
            safeIdx < totalCount - 1 && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Đã chinh phục thử thách {safeIdx + 1}! Sẵn sàng cho thử thách tiếp theo nhé.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFocusIdx((p) => Math.min(totalCount - 1, p + 1))}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                >
                  Thử thách tiếp theo →
                </button>
              </div>
            )}
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div key={q.id} id={`adv-q-${q.id}`}>
              <QuestionCard
                question={q}
                index={idx}
                isCompleted={!previewMode && completedIds.includes(q.id)}
                showExpertLabels={previewMode ? true : showExpertLabels}
                onRecordAttempt={onRecordAttempt}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
