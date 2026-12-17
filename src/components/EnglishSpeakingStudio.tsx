import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Headphones, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { WeekLesson } from '../types';
import {
  PronunciationEvaluation,
  buildPronunciationTarget,
  isSpeechRecognitionSupported,
  speakEnglish,
  startEnglishSpeechCheck,
} from '../utils/speech';

interface EnglishSpeakingStudioProps {
  lesson: WeekLesson;
}

export const EnglishSpeakingStudio: React.FC<EnglishSpeakingStudioProps> = ({ lesson }) => {
  const [expanded, setExpanded] = useState(false);
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [resultsByIdx, setResultsByIdx] = useState<Record<number, PronunciationEvaluation>>({});
  const [micError, setMicError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  // Extract up to 6 unique, crisp English phrases/sentences from the current Unit
  const drillPhrases = useMemo(() => {
    const seen = new Set<string>();
    const list: { phrase: string; topic: string }[] = [];
    for (const q of lesson.questions) {
      const candidate = buildPronunciationTarget(q).trim();
      if (!candidate || candidate.length < 3 || candidate.length > 120) continue;
      const key = candidate.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ phrase: candidate, topic: q.topic });
      if (list.length >= 6) break;
    }
    return list;
  }, [lesson.id, lesson.questions]);

  if (drillPhrases.length === 0) return null;

  const handleToggleMic = (idx: number, phrase: string) => {
    setMicError(null);
    if (recordingIdx === idx) {
      stopRef.current?.();
      stopRef.current = null;
      setRecordingIdx(null);
      return;
    }
    stopRef.current?.();
    stopRef.current = startEnglishSpeechCheck(phrase, {
      onStart: () => setRecordingIdx(idx),
      onResult: (evaluation) => {
        setResultsByIdx((prev) => ({ ...prev, [idx]: evaluation }));
      },
      onError: (msg) => setMicError(msg),
      onEnd: () => {
        setRecordingIdx(null);
        stopRef.current = null;
      },
    });
  };

  const practicedCount = Object.values(resultsByIdx).filter((r) => r.score >= 70).length;

  return (
    <div className="bg-linear-to-r from-indigo-50 via-sky-50 to-teal-50 border border-sky-200 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Headphones className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
              <span>Phòng Luyện Nghe – Nói Nhanh ({drillPhrases.length} mẫu câu chuẩn)</span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Miễn phí 100%
              </span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Nghe giọng chuẩn Anh – Mỹ và luyện phát âm trực tiếp qua Micro cho {lesson.title}.
              {practicedCount > 0 && (
                <strong className="text-emerald-700 ml-1">
                  (Đã đọc chuẩn {practicedCount}/{drillPhrases.length} câu!)
                </strong>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-sky-900 bg-white hover:bg-sky-100 border border-sky-300 rounded-xl cursor-pointer shrink-0 shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>{expanded ? 'Thu gọn phòng luyện' : 'Mở luyện Nghe – Nói'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="space-y-2.5 pt-2 border-t border-sky-200/70">
          {micError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {micError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {drillPhrases.map((item, idx) => {
              const isRec = recordingIdx === idx;
              const evalRes = resultsByIdx[idx];
              return (
                <div
                  key={`${lesson.id}-drill-${idx}`}
                  className="p-3 bg-white border border-slate-200 rounded-xl space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-sky-700">Mẫu câu {idx + 1}</span>
                      <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {item.phrase}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.phrase, 'normal')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe mẫu</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.phrase, 'slow')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                      >
                        <span>Chậm</span>
                      </button>
                      {micSupported && (
                        <button
                          type="button"
                          onClick={() => handleToggleMic(idx, item.phrase)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
                            isRec
                              ? 'bg-rose-600 text-white border-rose-700 animate-pulse'
                              : 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                          }`}
                        >
                          {isRec ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                          <span>{isRec ? 'Đang nghe...' : 'Đọc theo'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {evalRes && (
                    <div
                      className={`p-2.5 rounded-lg text-xs border flex flex-wrap items-center justify-between gap-2 ${
                        evalRes.level === 'great'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : evalRes.level === 'good'
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p>
                          Con vừa đọc: <strong>&ldquo;{evalRes.spokenText}&rdquo;</strong>
                        </p>
                        <p>{evalRes.feedback}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-white font-extrabold font-mono text-xs border border-current/20">
                        {evalRes.score}% chuẩn
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
