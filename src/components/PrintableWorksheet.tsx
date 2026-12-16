import React from 'react';
import { Printer, X, CheckSquare, Square } from 'lucide-react';
import { Question, StudentProfile } from '../types';
import { MathVisual } from './MathVisual';

export interface PrintJob {
  title: string;
  subtitle: string;
  questions: Question[];
  includeAnswerKey: boolean;
}

interface PrintableWorksheetProps {
  profile: StudentProfile;
  job: PrintJob | null;
  onToggleAnswerKey: () => void;
  onClose: () => void;
}

export const PrintableWorksheetOverlay: React.FC<PrintableWorksheetProps> = ({
  profile,
  job,
  onToggleAnswerKey,
  onClose,
}) => {
  if (!job) return null;

  return (
    <>
      {/* Screen Preview Modal (hidden during print) */}
      <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Xem trước bản in khổ A4 (Chuẩn bảng kẻ ô ly)</h2>
              <p className="text-xs text-slate-600">{job.title}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onToggleAnswerKey}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
              >
                {job.includeAnswerKey ? (
                  <CheckSquare className="w-4 h-4 text-sky-600" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
                <span>Kèm trang đáp án cho phụ huynh</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>In phiếu ngay</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200/70 cursor-pointer"
                aria-label="Đóng xem trước"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-slate-100">
            <div className="mx-auto bg-white border border-slate-200 shadow-sm p-8 max-w-[780px] text-slate-900">
              <PrintDocumentBody profile={profile} job={job} isPreview />
            </div>
          </div>
        </div>
      </div>

      {/* Actual Print-Only Document (visible strictly in @media print) */}
      <div className="print-only bg-white text-black">
        <PrintDocumentBody profile={profile} job={job} />
      </div>
    </>
  );
};

const PrintDocumentBody: React.FC<{ profile: StudentProfile; job: PrintJob; isPreview?: boolean }> = ({
  profile,
  job,
  isPreview = false,
}) => {
  // Separate questions into Part I (Trắc nghiệm khách quan) and Part II (Tự luận)
  const tracNghiemQs = job.questions.filter(
    (q, idx) => q.part === 'trac_nghiem' || (q.part !== 'tu_luan' && idx < Math.ceil(job.questions.length * 0.6) && ['mcq', 'true_false', 'matching', 'fill', 'reorder'].includes(q.type))
  );
  const tuLuanQs = job.questions.filter(
    (q, idx) => q.part === 'tu_luan' || !tracNghiemQs.includes(q)
  );

  const renderQuestionItem = (q: Question, globalIdx: number) => {
    const cogLevel = q.cognitiveLevel || (q.level === 'advanced' ? 3 : 1);
    const cogLabel = cogLevel === 1 ? 'Mức 1: Nhận biết' : cogLevel === 2 ? 'Mức 2: Kết nối' : 'Mức 3: Vận dụng';

    return (
      <div key={q.id} className="print-break-inside-avoid border-b border-slate-200 pb-5 mb-4 last:border-b-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <p className="font-bold text-slate-950 text-base">
            Bài {globalIdx + 1}: <span className="font-normal">{q.prompt}</span>
          </p>
          <span className="text-xs font-semibold px-2 py-0.5 rounded border border-slate-300 bg-slate-50 text-slate-700 shrink-0">
            {cogLabel}
          </span>
        </div>

        {q.passage && (
          <div className="mt-2 p-3 bg-slate-50 border border-slate-300 rounded-lg text-sm italic">
            {q.passage}
          </div>
        )}

        {q.visual && (
          <div className="my-3">
            <MathVisual visual={q.visual} compact />
          </div>
        )}

        {/* Multiple Choice */}
        {q.type === 'mcq' && q.options && (
          <div className="mt-2.5 grid grid-cols-2 gap-2 pl-4 text-sm">
            {q.options.map((opt, oIdx) => (
              <div key={`${opt}-${oIdx}`} className="flex items-center gap-2">
                <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                <span>{opt}</span>
              </div>
            ))}
          </div>
        )}

        {/* True / False (Đúng / Sai) */}
        {q.type === 'true_false' && (
          <div className="mt-2.5 pl-4 space-y-2 text-sm">
            {(q.trueFalseItems ?? []).map((item, itIdx) => (
              <div key={item.id} className="flex items-center justify-between gap-4 border-b border-dotted border-slate-300 pb-1.5">
                <span>
                  <strong className="mr-1.5">{String.fromCharCode(97 + itIdx)})</strong>
                  {item.statement}
                </span>
                <span className="shrink-0 font-mono text-xs px-2.5 py-1 border border-slate-400 rounded bg-white">
                  ( Đ / S )
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Matching (Nối Cột A với Cột B) */}
        {q.type === 'matching' && q.matchingPairs && (
          <div className="mt-3 pl-4">
            <p className="text-xs italic text-slate-600 mb-2">Nối mục ở Cột A với kết quả tương ứng ở Cột B:</p>
            <div className="grid grid-cols-2 gap-8 text-sm">
              <div className="space-y-2.5 border-r border-slate-200 pr-4">
                <p className="font-bold text-xs uppercase text-slate-600">Cột A</p>
                {q.matchingPairs.map((p, pIdx) => (
                  <div key={p.left} className="flex items-center justify-between py-1">
                    <span><strong>{pIdx + 1}.</strong> {p.left}</span>
                    <span className="w-3 h-3 rounded-full border border-slate-800 bg-white" />
                  </div>
                ))}
              </div>
              <div className="space-y-2.5 pl-2">
                <p className="font-bold text-xs uppercase text-slate-600">Cột B</p>
                {q.matchingPairs.map((p, pIdx) => (
                  <div key={p.right} className="flex items-center justify-between py-1">
                    <span className="w-3 h-3 rounded-full border border-slate-800 bg-white" />
                    <span><strong>{String.fromCharCode(65 + pIdx)}.</strong> {p.right}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Essay Calculation (Đặt tính rồi tính) - Bảng kẻ ô ly */}
        {q.type === 'essay_calc' && (
          <div className="mt-3 pl-4 space-y-2">
            {q.calcLayout ? (
              <div className="inline-block p-3 border border-slate-400 rounded-lg font-mono text-base font-bold min-w-[140px] bg-white">
                <div className="text-right pr-2">{q.calcLayout.num1}</div>
                <div className="flex justify-between border-b-2 border-slate-900 pb-0.5 px-1">
                  <span>{q.calcLayout.operation}</span>
                  <span>{q.calcLayout.num2}</span>
                </div>
                <div className="print-grid-box h-12 mt-2 w-full" />
              </div>
            ) : (
              <div className="print-grid-box h-24 w-full" />
            )}
          </div>
        )}

        {/* Essay Problem (Giải bài toán có lời văn) - Bảng kẻ ô ly */}
        {q.type === 'essay_problem' && (
          <div className="mt-3 pl-4 space-y-2.5 text-sm">
            <p className="font-bold italic text-slate-800">Bài giải:</p>
            <div className="print-grid-box h-32 w-full p-2" />
            <div className="text-right pt-1 font-semibold">
              Đáp số: ................................................................
            </div>
          </div>
        )}

        {/* Essay Writing & Fill & Reorder */}
        {(q.type === 'essay_writing' || q.type === 'fill' || q.type === 'reorder') && (
          <div className="mt-3 space-y-2.5 pl-4">
            {q.type === 'reorder' && q.options && (
              <div className="text-xs text-slate-700 italic">
                Từ gợi ý: {q.options.join(' / ')}
              </div>
            )}
            <div className="print-grid-box h-20 w-full p-2" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="text-[14px] leading-relaxed text-slate-900">
      {/* Formal A4 Header */}
      <div className="border-b-2 border-slate-800 pb-4 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs font-semibold text-slate-700 mb-3">
          <div>
            <p className="uppercase tracking-wide text-slate-900 font-bold">{profile.schoolName}</p>
            <p className="mt-0.5 font-normal">Phiếu kiểm tra & luyện tập chuẩn Thông tư 27</p>
          </div>
          <div className="sm:text-right">
            <p>
              Học sinh: <span className="font-bold text-slate-950 underline decoration-dotted">{profile.studentName}</span>
            </p>
            <p className="mt-0.5 font-normal">Ngày làm bài: ........ / ........ / 202...</p>
          </div>
        </div>
        <h1 className="text-xl font-bold text-center text-slate-950 mt-2">{job.title}</h1>
        {job.subtitle && <p className="text-xs text-center text-slate-600 mt-1">{job.subtitle}</p>}
      </div>

      {/* Structured into 2 Parts: Phần I (Trắc nghiệm khách quan) and Phần II (Tự luận) */}
      <div className="space-y-6">
        {/* PART I */}
        {tracNghiemQs.length > 0 && (
          <div className="space-y-4">
            <div className="bg-slate-100 border-l-4 border-sky-600 px-3.5 py-2 font-bold text-slate-900 uppercase text-xs tracking-wider">
              PHẦN I: TRẮC NGHIỆM KHÁCH QUAN ({tracNghiemQs.length} câu)
            </div>
            <div className="space-y-4">
              {tracNghiemQs.map((q, idx) => renderQuestionItem(q, idx))}
            </div>
          </div>
        )}

        {/* PART II */}
        {tuLuanQs.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="bg-slate-100 border-l-4 border-indigo-600 px-3.5 py-2 font-bold text-slate-900 uppercase text-xs tracking-wider">
              PHẦN II: TỰ LUẬN ({tuLuanQs.length} câu)
            </div>
            <div className="space-y-4">
              {tuLuanQs.map((q, idx) => renderQuestionItem(q, tracNghiemQs.length + idx))}
            </div>
          </div>
        )}
      </div>

      {/* Optional Parent Answer Key Page */}
      {job.includeAnswerKey && (
        <div className={isPreview ? 'mt-10 pt-6 border-t-2 border-dashed border-slate-400' : 'print-page-break pt-2'}>
          <div className="border-b-2 border-slate-800 pb-3 mb-4">
            <h2 className="text-lg font-bold text-slate-950">TRANG ĐÁP ÁN & HƯỚNG DẪN (DÀNH CHO PHỤ HUYNH)</h2>
            <p className="text-xs text-slate-600">
              {job.title} — Học sinh: {profile.studentName}
            </p>
          </div>
          <div className="space-y-3">
            {job.questions.map((q, idx) => (
              <div key={`ans-${q.id}`} className="print-break-inside-avoid text-sm">
                <p>
                  <span className="font-bold">Bài {idx + 1}:</span>{' '}
                  <span className="font-semibold text-emerald-800">{q.answer}</span>
                </p>
                {q.explanation && <p className="text-xs text-slate-700 pl-4 mt-0.5">{q.explanation}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
