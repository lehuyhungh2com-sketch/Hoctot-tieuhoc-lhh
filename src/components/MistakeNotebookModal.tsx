import React, { useMemo, useState } from 'react';
import { BookMarked, CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { AttemptRecord, Question, Subject } from '../types';
import { QuestionCard } from './QuestionCard';

interface MistakeNotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
  attempts: AttemptRecord[];
  allQuestionsById: Map<string, Question>;
  completedIds: string[];
  onRecordAttempt: (params: {
    question: Question;
    studentAnswer: string;
    isCorrect: boolean;
    starsEarned: number;
    usedHint: boolean;
  }) => void;
}

interface MistakeEntry {
  questionId: string;
  question: Question | null;
  subject: Subject;
  topic: string;
  prompt: string;
  lastWrongAnswer: string;
  wrongCount: number;
  lastTimestamp: string;
  conquered: boolean;
}

export const MistakeNotebookModal: React.FC<MistakeNotebookModalProps> = ({
  isOpen,
  onClose,
  attempts,
  allQuestionsById,
  completedIds,
  onRecordAttempt,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'all' | Subject>('all');
  const [statusFilter, setStatusFilter] = useState<'unresolved' | 'all'>('unresolved');
  const [activeRetryId, setActiveRetryId] = useState<string | null>(null);

  const mistakeEntries = useMemo<MistakeEntry[]>(() => {
    const map = new Map<
      string,
      {
        subject: Subject;
        topic: string;
        prompt: string;
        lastWrongAnswer: string;
        wrongCount: number;
        lastWrongTime: string;
        lastCorrectTime: string;
      }
    >();

    // Process chronologically from oldest to newest
    const sorted = [...attempts].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

    for (const att of sorted) {
      if (!att.questionId || att.source === 'mock_exam' || att.source === 'contest') continue;
      if (!att.isCorrect) {
        const cur = map.get(att.questionId);
        map.set(att.questionId, {
          subject: att.subject,
          topic: att.topic,
          prompt: att.prompt,
          lastWrongAnswer: att.studentAnswer,
          wrongCount: (cur?.wrongCount || 0) + 1,
          lastWrongTime: att.timestamp,
          lastCorrectTime: cur?.lastCorrectTime || '',
        });
      } else {
        const cur = map.get(att.questionId);
        if (cur) {
          cur.lastCorrectTime = att.timestamp;
        }
      }
    }

    const list: MistakeEntry[] = [];
    map.forEach((val, qId) => {
      const conquered =
        Boolean(val.lastCorrectTime && val.lastCorrectTime >= val.lastWrongTime) ||
        completedIds.includes(qId);
      list.push({
        questionId: qId,
        question: allQuestionsById.get(qId) || null,
        subject: val.subject,
        topic: val.topic,
        prompt: val.prompt,
        lastWrongAnswer: val.lastWrongAnswer,
        wrongCount: val.wrongCount,
        lastTimestamp: val.lastWrongTime,
        conquered,
      });
    });

    return list.sort((a, b) => {
      if (a.conquered !== b.conquered) return a.conquered ? 1 : -1;
      return b.lastTimestamp.localeCompare(a.lastTimestamp);
    });
  }, [attempts, allQuestionsById, completedIds]);

  const filteredEntries = useMemo(() => {
    return mistakeEntries.filter((entry) => {
      if (subjectFilter !== 'all' && entry.subject !== subjectFilter) return false;
      if (statusFilter === 'unresolved' && entry.conquered) return false;
      return true;
    });
  }, [mistakeEntries, subjectFilter, statusFilter]);

  if (!isOpen) return null;

  const unresolvedCount = mistakeEntries.filter((e) => !e.conquered).length;
  const conqueredCount = mistakeEntries.filter((e) => e.conquered).length;
  const activeEntry = activeRetryId
    ? mistakeEntries.find((e) => e.questionId === activeRetryId) || null
    : null;

  const getSubjectName = (s: Subject) =>
    s === 'vietnamese' ? 'Tiếng Việt 4' : s === 'english' ? 'Tiếng Anh 4' : 'Toán 4';

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-amber-400" />
              <span>Sổ Tay Ôn Lỗi Sai</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Tự động gom các câu con từng trả lời sai để luyện lại cho chắc kiến thức · Không lộ đáp án sẵn
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Đóng sổ tay lỗi sai"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary & Filters */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span>
              Cần ôn lại: <strong className="text-rose-700 font-mono tabular-nums">{unresolvedCount}</strong> câu
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Đã khắc phục: <strong className="text-emerald-700 font-mono tabular-nums">{conqueredCount}</strong> câu
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {(
                [
                  { id: 'all', label: 'Tất cả môn' },
                  { id: 'math', label: 'Toán' },
                  { id: 'vietnamese', label: 'Tiếng Việt' },
                  { id: 'english', label: 'Tiếng Anh' },
                ] as { id: 'all' | Subject; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSubjectFilter(tab.id);
                    setActiveRetryId(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    subjectFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setStatusFilter('unresolved')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  statusFilter === 'unresolved'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Chưa sửa ({unresolvedCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả ({mistakeEntries.length})
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeEntry && activeEntry.question ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveRetryId(null)}
                  className="text-xs font-bold text-sky-700 hover:underline cursor-pointer"
                >
                  ← Quay lại danh sách câu sai
                </button>
                <span className="text-xs text-slate-500">
                  {getSubjectName(activeEntry.subject)} · {activeEntry.topic}
                </span>
              </div>
              <QuestionCard
                key={`retry-${activeEntry.question.id}`}
                question={activeEntry.question}
                index={0}
                isCompleted={false}
                onRecordAttempt={onRecordAttempt}
              />
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="py-12 text-center space-y-2.5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {statusFilter === 'unresolved'
                  ? 'Tuyệt vời! Con không còn câu sai nào chưa khắc phục.'
                  : 'Chưa có câu làm sai nào trong mục này.'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Mỗi khi làm nhầm bài tập, hệ thống sẽ tự động lưu lại vào sổ tay này để con ôn lại cho thật vững vàng.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.questionId}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    entry.conquered
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-sky-700">{getSubjectName(entry.subject)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>Sai {entry.wrongCount} lần</span>
                      {entry.conquered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã khắc phục
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                      {entry.prompt}
                    </p>
                    <p className="text-xs text-slate-500">
                      Lần trước con chọn:{' '}
                      <span className="font-medium text-rose-700">
                        {entry.lastWrongAnswer || '(Trống)'}
                      </span>
                    </p>
                  </div>

                  <div className="shrink-0">
                    {entry.question ? (
                      <button
                        type="button"
                        onClick={() => setActiveRetryId(entry.questionId)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap ${
                          entry.conquered
                            ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                            : 'bg-sky-600 text-white hover:bg-sky-700'
                        }`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{entry.conquered ? 'Ôn lại lần nữa' : 'Làm lại ngay'}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Câu tạo nhanh</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
