import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckSquare,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  Printer,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import { Question, StudentProfile } from '../types';
import { MathVisual } from './MathVisual';
import {
  createPrintableBlobUrl,
  sanitizePrintFileName,
  triggerSafePrint,
} from '../utils/printHelpers';

export interface PrintJob {
  title: string;
  subtitle: string;
  questions: Question[];
  includeAnswerKey: boolean;
}

interface PrintableWorksheetProps {
  profile: StudentProfile;
  job: PrintJob | null;
  isStaff?: boolean;
  onToggleAnswerKey: () => void;
  onClose: () => void;
}

const PARENT_PIN_STORAGE_KEY = 'hoctot4_parent_print_pin_v1';

interface AdultChallenge {
  question: string;
  answer: number;
  hint: string;
}

function createAdultChallenge(): AdultChallenge {
  const templates: (() => AdultChallenge)[] = [
    () => {
      const pct = [15, 25, 35, 45][Math.floor(Math.random() * 4)];
      const base = [160, 200, 240, 280, 320][Math.floor(Math.random() * 5)];
      const add = 13 + Math.floor(Math.random() * 25);
      return {
        question: `${pct}% của ${base} cộng thêm ${add} bằng bao nhiêu?`,
        answer: (pct * base) / 100 + add,
        hint: 'Tính phần trăm trước rồi cộng thêm.',
      };
    },
    () => {
      const a = 14 + Math.floor(Math.random() * 9); // 14..22
      const b = 13 + Math.floor(Math.random() * 7); // 13..19
      const sub = 19 + Math.floor(Math.random() * 28);
      return {
        question: `Tính giá trị biểu thức: ${a} × ${b} − ${sub} = ?`,
        answer: a * b - sub,
        hint: 'Phép tính dành cho người lớn (nhân trước, trừ sau).',
      };
    },
    () => {
      const yearBirth = 1978 + Math.floor(Math.random() * 19); // 1978..1996
      const targetYear = 2026;
      const bonus = 7 + Math.floor(Math.random() * 12);
      return {
        question: `Một người sinh năm ${yearBirth}, đến năm ${targetYear} bao nhiêu tuổi? Cộng thêm ${bonus} được bao nhiêu?`,
        answer: targetYear - yearBirth + bonus,
        hint: `Lấy ${targetYear} trừ ${yearBirth} rồi cộng ${bonus}.`,
      };
    },
    () => {
      const price = [45, 65, 85, 125][Math.floor(Math.random() * 4)];
      const qty = 3 + Math.floor(Math.random() * 4);
      const discount = 15 + Math.floor(Math.random() * 20);
      return {
        question: `Mua ${qty} món giá ${price}.000đ/món, giảm ${discount}.000đ thì còn bao nhiêu nghìn đồng? (chỉ nhập số nghìn)`,
        answer: price * qty - discount,
        hint: `Tính (${price} × ${qty}) − ${discount}.`,
      };
    },
  ];
  return templates[Math.floor(Math.random() * templates.length)]();
}

function getSavedParentPin(): string | null {
  try {
    const raw = localStorage.getItem(PARENT_PIN_STORAGE_KEY);
    return raw && /^\d{4}$/.test(raw) ? raw : null;
  } catch {
    return null;
  }
}

export const PrintableWorksheetOverlay: React.FC<PrintableWorksheetProps> = ({
  profile,
  job,
  isStaff = false,
  onToggleAnswerKey,
  onClose,
}) => {
  const [parentVerified, setParentVerified] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [savedPin, setSavedPin] = useState<string | null>(() => getSavedParentPin());
  const [useAdultChallenge, setUseAdultChallenge] = useState(false);
  const [challenge, setChallenge] = useState<AdultChallenge>(() => createAdultChallenge());
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');

  // Optional parent PIN setup right after verifying
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');
  const [printBlocked, setPrintBlocked] = useState(false);
  const [printableUrl, setPrintableUrl] = useState<string | null>(null);
  const printDocRef = useRef<HTMLDivElement>(null);

  // Reset verification every time a new print preview opens so students can't reuse a past unlock
  useEffect(() => {
    if (!job) return;
    setParentVerified(isStaff);
    setGateOpen(false);
    setSavedPin(getSavedParentPin());
    setUseAdultChallenge(false);
    setChallenge(createAdultChallenge());
    setGateInput('');
    setGateError('');
    setShowPinSetup(false);
    setNewPinInput('');
    setPinSavedMsg('');
    setPrintBlocked(false);
  }, [job?.title, isStaff]);

  const canShowAnswers = Boolean(job?.includeAnswerKey && (isStaff || parentVerified));

  useEffect(() => {
    if (!job) {
      setPrintableUrl(null);
      return;
    }
    let active = true;
    let createdUrl: string | null = null;
    const timer = window.setTimeout(() => {
      if (!active || !printDocRef.current) return;
      createdUrl = createPrintableBlobUrl(job.title, printDocRef.current);
      setPrintableUrl(createdUrl);
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [job, canShowAnswers, profile.studentName, profile.schoolName]);

  if (!job) return null;

  const downloadFileName = sanitizePrintFileName(job.title);

  const handlePrintClick = () => {
    setPrintBlocked(false);
    triggerSafePrint(() => {
      setPrintBlocked(true);
    });
  };

  const handleClickAnswerKeyToggle = () => {
    // Turning OFF is always allowed immediately
    if (job.includeAnswerKey) {
      onToggleAnswerKey();
      return;
    }
    // Teachers / Admins or already verified parents can toggle directly
    if (isStaff || parentVerified) {
      onToggleAnswerKey();
      return;
    }
    // Student mode: require Parent Verification before showing/printing answers
    setSavedPin(getSavedParentPin());
    setChallenge(createAdultChallenge());
    setGateInput('');
    setGateError('');
    setGateOpen(true);
  };

  const handleVerifyParent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = gateInput.trim();
    if (!cleaned) {
      setGateError('Vui lòng nhập thông tin xác nhận.');
      return;
    }

    const usingPinMode = Boolean(savedPin) && !useAdultChallenge;
    if (usingPinMode) {
      if (cleaned === savedPin) {
        setParentVerified(true);
        setGateOpen(false);
        setGateError('');
        if (!job.includeAnswerKey) onToggleAnswerKey();
      } else {
        setGateError('Mã PIN Phụ huynh chưa chính xác. Vui lòng thử lại!');
      }
      return;
    }

    const numeric = Number(cleaned.replace(/[^\d-]/g, ''));
    if (!Number.isNaN(numeric) && numeric === challenge.answer) {
      setParentVerified(true);
      setGateOpen(false);
      setGateError('');
      if (!job.includeAnswerKey) onToggleAnswerKey();
    } else {
      setGateError('Kết quả chưa chính xác. Vui lòng nhờ bố/mẹ xác nhận lại nhé!');
      setChallenge(createAdultChallenge());
      setGateInput('');
    }
  };

  const handleSaveParentPin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPinInput.trim();
    if (!/^\d{4}$/.test(trimmed)) {
      setPinSavedMsg('Mã PIN cần gồm đúng 4 chữ số (ví dụ: 1988).');
      return;
    }
    try {
      localStorage.setItem(PARENT_PIN_STORAGE_KEY, trimmed);
      setSavedPin(trimmed);
      setShowPinSetup(false);
      setNewPinInput('');
      setPinSavedMsg('Đã lưu mã PIN Phụ huynh 4 số! Lần sau bố/mẹ chỉ cần nhập PIN này.');
    } catch {
      setPinSavedMsg('Không thể lưu PIN trên trình duyệt này.');
    }
  };

  return (
    <>
      {/* Screen Preview Modal (hidden during print) */}
      <div className="no-print fixed inset-0 z-[70] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
        <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
          {/* Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Xem trước bản in khổ A4 (Chuẩn bảng kẻ ô ly)
              </h2>
              <p className="text-xs text-slate-600 truncate">
                {job.title} · Mặc định chỉ in đề bài (không kèm đáp án)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleClickAnswerKeyToggle}
                className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  canShowAnswers
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {canShowAnswers ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                ) : !isStaff && !parentVerified ? (
                  <Lock className="w-4 h-4 text-amber-600" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
                <span>
                  {canShowAnswers
                    ? 'Đang kèm trang đáp án'
                    : isStaff
                      ? 'Kèm trang đáp án cho GV'
                      : 'Kèm trang đáp án (Khóa Phụ huynh)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrintClick}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>In phiếu ngay</span>
              </button>

              {printableUrl && (
                <a
                  href={printableUrl}
                  download={downloadFileName}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 whitespace-nowrap shrink-0"
                  title="Tải file phiếu A4 để mở in trên bất kỳ trình duyệt nào"
                >
                  <Download className="w-4 h-4 text-sky-600" />
                  <span>Tải bản A4</span>
                </a>
              )}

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

          {/* Blocked Print Fallback Banner (shown when sandboxed iframe / WebView blocks window.print) */}
          {printBlocked && (
            <div className="px-5 py-3.5 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 leading-relaxed">
                  <p className="font-bold">
                    Khung xem trước hoặc trình duyệt hiện tại đang chặn hộp thoại in trực tiếp.
                  </p>
                  <p className="text-amber-900/90 mt-0.5">
                    Bố/mẹ bấm <strong>&ldquo;Mở tab ngoài để in&rdquo;</strong> hoặc{' '}
                    <strong>&ldquo;Tải file A4 (.html)&rdquo;</strong> bên cạnh, sau đó nhấn In (Ctrl+P / Cmd+P) hoặc Lưu thành PDF nhé!
                  </p>
                </div>
              </div>
              {printableUrl && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={printableUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Mở tab ngoài để in</span>
                  </a>
                  <a
                    href={printableUrl}
                    download={downloadFileName}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-950 bg-white border border-amber-300 hover:bg-amber-100 rounded-xl whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải file A4 (.html)</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Parent Verification Gate Panel (shown when student tries to turn on Answer Key) */}
          {gateOpen && !isStaff && !parentVerified && (
            <div className="px-5 py-4 bg-amber-50 border-b border-amber-200">
              <form onSubmit={handleVerifyParent} className="max-w-2xl space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold text-amber-950">
                        Xác nhận Phụ huynh trước khi mở &amp; in trang đáp án
                      </h3>
                      <p className="text-xs text-amber-900/85 mt-0.5">
                        Mặc định hệ thống ẩn trang đáp án để con tự làm bài trung thực. Bố/mẹ vui lòng xác nhận để mở trang đáp án chấm bài.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGateOpen(false)}
                    className="p-1 text-amber-700 hover:text-amber-950 cursor-pointer"
                    aria-label="Đóng khung xác nhận"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {savedPin && !useAdultChallenge ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800">
                      Nhập mã PIN Phụ huynh (4 chữ số bố/mẹ đã cài đặt):
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        autoFocus
                        value={gateInput}
                        onChange={(e) => {
                          setGateInput(e.target.value.replace(/\D/g, ''));
                          setGateError('');
                        }}
                        placeholder="••••"
                        className="w-36 px-3.5 py-2 text-sm font-mono tracking-widest bg-white border border-amber-300 rounded-xl focus:border-sky-600 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
                      >
                        Mở trang đáp án
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUseAdultChallenge(true);
                          setGateInput('');
                          setGateError('');
                          setChallenge(createAdultChallenge());
                        }}
                        className="text-xs font-semibold text-amber-900 hover:underline cursor-pointer"
                      >
                        Quên mã PIN? Xác nhận bằng phép tính người lớn
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 bg-white border border-amber-200 rounded-xl text-sm font-semibold text-slate-900">
                      {challenge.question}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        autoFocus
                        value={gateInput}
                        onChange={(e) => {
                          setGateInput(e.target.value);
                          setGateError('');
                        }}
                        placeholder="Nhập đáp số..."
                        className="w-44 px-3.5 py-2 text-sm font-mono bg-white border border-amber-300 rounded-xl focus:border-sky-600 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
                      >
                        Xác nhận Phụ huynh
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setChallenge(createAdultChallenge());
                          setGateInput('');
                          setGateError('');
                        }}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Đổi câu khác
                      </button>
                    </div>
                  </div>
                )}

                {gateError && <p className="text-xs font-semibold text-rose-700">{gateError}</p>}
              </form>
            </div>
          )}

          {/* Optional Parent PIN Setup Banner once verified (only for student device) */}
          {!isStaff && parentVerified && canShowAnswers && (
            <div className="px-5 py-2.5 bg-emerald-50 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {pinSavedMsg ||
                    'Đã xác nhận Phụ huynh cho phiên in này (tự động khóa lại khi đóng cửa sổ).'}
                </span>
              </div>
              {!showPinSetup ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowPinSetup(true);
                    setPinSavedMsg('');
                  }}
                  className="inline-flex items-center gap-1 font-bold text-emerald-800 hover:underline cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{savedPin ? 'Đổi mã PIN Phụ huynh' : 'Đặt mã PIN Phụ huynh 4 số'}</span>
                </button>
              ) : (
                <form onSubmit={handleSaveParentPin} className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 chữ số"
                    className="w-24 px-2.5 py-1 text-xs font-mono bg-white border border-emerald-300 rounded-lg focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                  >
                    Lưu PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPinSetup(false)}
                    className="text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Hủy
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100">
            <div className="mx-auto bg-white border border-slate-200 shadow-sm p-6 sm:p-8 max-w-[780px] text-slate-900">
              <PrintDocumentBody
                profile={profile}
                job={{ ...job, includeAnswerKey: canShowAnswers }}
                isPreview
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actual Print-Only Document (visible strictly in @media print) */}
      <div ref={printDocRef} className="print-only bg-white text-black">
        <PrintDocumentBody
          profile={profile}
          job={{ ...job, includeAnswerKey: canShowAnswers }}
        />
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
    (q, idx) =>
      q.part === 'trac_nghiem' ||
      (q.part !== 'tu_luan' &&
        idx < Math.ceil(job.questions.length * 0.6) &&
        ['mcq', 'true_false', 'matching', 'fill', 'reorder'].includes(q.type))
  );
  const tuLuanQs = job.questions.filter((q) => q.part === 'tu_luan' || !tracNghiemQs.includes(q));

  const renderQuestionItem = (q: Question, globalIdx: number) => {
    const cogLevel = q.cognitiveLevel || (q.level === 'advanced' ? 3 : 1);
    const cogLabel =
      cogLevel === 1 ? 'Mức 1: Nhận biết' : cogLevel === 2 ? 'Mức 2: Kết nối' : 'Mức 3: Vận dụng';

    return (
      <div key={q.id} className="print-break-inside-avoid border-b border-slate-200 pb-5 mb-4 last:border-b-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
          <p className="font-bold text-slate-950 text-base">
            Bài {globalIdx + 1}: <span className="font-normal">{q.prompt}</span>
          </p>
          <span className="text-xs font-medium text-slate-500 shrink-0">{cogLabel}</span>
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
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 border-b border-dotted border-slate-300 pb-1.5"
              >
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
            <p className="text-xs italic text-slate-600 mb-2">
              Nối mục ở Cột A với kết quả tương ứng ở Cột B:
            </p>
            <div className="grid grid-cols-2 gap-8 text-sm">
              <div className="space-y-2.5 border-r border-slate-200 pr-4">
                <p className="font-bold text-xs text-slate-600">Cột A</p>
                {q.matchingPairs.map((p, pIdx) => (
                  <div key={p.left} className="flex items-center justify-between py-1">
                    <span>
                      <strong>{pIdx + 1}.</strong> {p.left}
                    </span>
                    <span className="w-3 h-3 rounded-full border border-slate-800 bg-white" />
                  </div>
                ))}
              </div>
              <div className="space-y-2.5 pl-2">
                <p className="font-bold text-xs text-slate-600">Cột B</p>
                {q.matchingPairs.map((p, pIdx) => (
                  <div key={p.right} className="flex items-center justify-between py-1">
                    <span className="w-3 h-3 rounded-full border border-slate-800 bg-white" />
                    <span>
                      <strong>{String.fromCharCode(65 + pIdx)}.</strong> {p.right}
                    </span>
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
            <p className="text-slate-900 font-bold">{profile.schoolName}</p>
            <p className="mt-0.5 font-normal">Phiếu kiểm tra &amp; luyện tập chuẩn Thông tư 27</p>
          </div>
          <div className="sm:text-right">
            <p>
              Học sinh:{' '}
              <span className="font-bold text-slate-950 underline decoration-dotted">
                {profile.studentName}
              </span>
            </p>
            <p className="mt-0.5 font-normal">Ngày làm bài: ........ / ........ / 202...</p>
          </div>
        </div>
        <h1 className="text-xl font-bold text-center text-slate-950 mt-2">{job.title}</h1>
        {job.subtitle && <p className="text-xs text-center text-slate-600 mt-1">{job.subtitle}</p>}
      </div>

      {/* Structured into 2 Parts: Phần I (Trắc nghiệm khách quan) and Phần II (Tự luận) */}
      {job.questions.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-300 rounded-xl">
          Phiếu hiện chưa có câu hỏi nào để hiển thị bản in.
        </div>
      ) : (
        <div className="space-y-6">
          {/* PART I */}
          {tracNghiemQs.length > 0 && (
            <div className="space-y-4">
              <div className="bg-slate-100 border border-slate-300 rounded-lg px-3.5 py-2 font-bold text-slate-900 text-xs">
                Phần I: Trắc nghiệm khách quan ({tracNghiemQs.length} câu)
              </div>
              <div className="space-y-4">
                {tracNghiemQs.map((q, idx) => renderQuestionItem(q, idx))}
              </div>
            </div>
          )}

          {/* PART II */}
          {tuLuanQs.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="bg-slate-100 border border-slate-300 rounded-lg px-3.5 py-2 font-bold text-slate-900 text-xs">
                Phần II: Tự luận ({tuLuanQs.length} câu)
              </div>
              <div className="space-y-4">
                {tuLuanQs.map((q, idx) => renderQuestionItem(q, tracNghiemQs.length + idx))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Optional Parent Answer Key Page (strictly gated) */}
      {job.includeAnswerKey && (
        <div
          className={
            isPreview ? 'mt-10 pt-6 border-t-2 border-dashed border-slate-400' : 'print-page-break pt-2'
          }
        >
          <div className="border-b-2 border-slate-800 pb-3 mb-4">
            <h2 className="text-lg font-bold text-slate-950">
              Trang Đáp án &amp; Hướng dẫn (Dành riêng cho Phụ huynh / Giáo viên)
            </h2>
            <p className="text-xs text-slate-600">
              {job.title} · Học sinh: {profile.studentName}
            </p>
          </div>
          <div className="space-y-3">
            {job.questions.map((q, idx) => (
              <div key={`ans-${q.id}`} className="print-break-inside-avoid text-sm">
                <p>
                  <span className="font-bold">Bài {idx + 1}:</span>{' '}
                  <span className="font-semibold text-emerald-800">{q.answer}</span>
                </p>
                {q.explanation && (
                  <p className="text-xs text-slate-700 pl-4 mt-0.5">{q.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Quiet Print Footer */}
      <div className="mt-8 pt-3 border-t border-slate-300 text-center text-[11px] text-slate-500">
        Phiếu bài tập từ phần mềm <strong>Học Tốt 4</strong> · Bản quyền tác giả: Lê Huy Hùng – GV Trường THCS Lê Hữu Lập
      </div>
    </div>
  );
};
