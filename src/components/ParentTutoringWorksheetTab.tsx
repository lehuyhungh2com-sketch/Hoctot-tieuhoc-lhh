import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpenCheck,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileImage,
  FileText,
  FolderOpen,
  KeyRound,
  LayoutList,
  Lightbulb,
  Loader2,
  Lock,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  SquareCheck,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { Question, ScannedWorksheet, Subject } from '../types';
import { QuestionCard } from './QuestionCard';
import {
  ACCEPTED_TEACHER_FILE_ATTR,
  PreparedTeacherFile,
  formatFileSize,
  getFileKindLabel,
  parseMultipleFilesOnServer,
  prepareTeacherUploadFile,
} from '../utils/fileUploadHelpers';
import {
  AdultChallenge,
  createAdultChallenge,
  getParentScanUsageToday,
  getSavedParentPin,
  recordParentScanCall,
  saveParentPin,
} from '../utils/parentGate';

interface ParentTutoringWorksheetTabProps {
  worksheets: ScannedWorksheet[];
  completedIds: string[];
  onSaveWorksheet: (ws: ScannedWorksheet) => Promise<boolean> | void;
  onRenameWorksheet: (id: string, newTitle: string) => void;
  onDeleteWorksheet: (id: string) => void;
  onRefreshFromCloud?: () => Promise<void>;
  onRecordAttempt: (params: {
    question: Question;
    studentAnswer: string;
    isCorrect: boolean;
    starsEarned: number;
    usedHint: boolean;
  }) => void;
  onOpenPrint: (title: string, subtitle: string, questions: Question[]) => void;
  onBackToLessons: () => void;
}

const MAX_PAGES_PER_SCAN = 4;

function getSubjectBadge(subject: Subject): { label: string; cls: string } {
  if (subject === 'vietnamese') {
    return { label: 'Tiếng Việt 4', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  }
  if (subject === 'english') {
    return { label: 'Tiếng Anh 4', cls: 'bg-violet-50 text-violet-800 border-violet-200' };
  }
  return { label: 'Toán 4', cls: 'bg-sky-50 text-sky-800 border-sky-200' };
}

function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export const ParentTutoringWorksheetTab: React.FC<ParentTutoringWorksheetTabProps> = ({
  worksheets,
  completedIds,
  onSaveWorksheet,
  onRenameWorksheet,
  onDeleteWorksheet,
  onRefreshFromCloud,
  onRecordAttempt,
  onOpenPrint,
  onBackToLessons,
}) => {
  // Active worksheet & practice view mode
  const [activeWorksheetId, setActiveWorksheetId] = useState<string>(
    () => worksheets[0]?.id || ''
  );
  const [studyMode, setStudyMode] = useState<'single' | 'all'>('single');
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);

  // Parent verification gate state (in-memory only — resets when leaving or locking)
  const [isParentVerified, setIsParentVerified] = useState<boolean>(false);
  const [showVerifyGate, setShowVerifyGate] = useState<boolean>(false);
  const [savedPin, setSavedPin] = useState<string | null>(() => getSavedParentPin());
  const [verifyMode, setVerifyMode] = useState<'pin' | 'math'>(() =>
    getSavedParentPin() ? 'pin' : 'math'
  );
  const [pinInput, setPinInput] = useState<string>('');
  const [challenge, setChallenge] = useState<AdultChallenge>(() => createAdultChallenge());
  const [challengeAnswer, setChallengeAnswer] = useState<string>('');
  const [wantSavePin, setWantSavePin] = useState<boolean>(false);
  const [newPinInput, setNewPinInput] = useState<string>('');
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Parent upload / scan panel state
  const [uploadPanelOpen, setUploadPanelOpen] = useState<boolean>(false);
  const [subjectHint, setSubjectHint] = useState<'auto' | Subject>('auto');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [preparedFiles, setPreparedFiles] = useState<PreparedTeacherFile[]>([]);
  const [isPreparingFiles, setIsPreparingFiles] = useState<boolean>(false);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parsingStage, setParsingStage] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);
  const [quota, setQuota] = useState(() => getParentScanUsageToday());

  // Inline rename / delete / parent question-fix state (parent-only)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editQAnswer, setEditQAnswer] = useState<string>('');
  const [editQHint, setEditQHint] = useState<string>('');
  const [editQExplanation, setEditQExplanation] = useState<string>('');
  const [savingQuestionEdit, setSavingQuestionEdit] = useState<boolean>(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeWorksheet = useMemo(() => {
    if (worksheets.length === 0) return null;
    return worksheets.find((w) => w.id === activeWorksheetId) || worksheets[0];
  }, [worksheets, activeWorksheetId]);

  const activeCompletedCount = useMemo(() => {
    if (!activeWorksheet) return 0;
    return activeWorksheet.questions.filter((q) => completedIds.includes(q.id)).length;
  }, [activeWorksheet, completedIds]);

  const safeQuestionIdx = activeWorksheet
    ? Math.min(activeQuestionIdx, Math.max(0, activeWorksheet.questions.length - 1))
    : 0;

  const openParentGate = () => {
    if (isParentVerified) {
      setUploadPanelOpen((prev) => !prev);
      setSuccessBanner(null);
      return;
    }
    const existingPin = getSavedParentPin();
    setSavedPin(existingPin);
    setVerifyMode(existingPin ? 'pin' : 'math');
    setChallenge(createAdultChallenge());
    setPinInput('');
    setChallengeAnswer('');
    setNewPinInput('');
    setWantSavePin(false);
    setVerifyError(null);
    setShowVerifyGate(true);
  };

  const handleLockParentMode = () => {
    setIsParentVerified(false);
    setUploadPanelOpen(false);
    setShowVerifyGate(false);
    setEditingId(null);
    setConfirmDeleteId(null);
    setEditingQuestionId(null);
    setSuccessBanner(null);
  };

  const handleVerifyParent = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);

    if (verifyMode === 'pin') {
      if (!savedPin || pinInput.trim() !== savedPin) {
        setVerifyError('Mã PIN chưa đúng. Phụ huynh kiểm tra lại hoặc chuyển sang câu hỏi xác nhận.');
        return;
      }
      setIsParentVerified(true);
      setShowVerifyGate(false);
      setUploadPanelOpen(true);
      return;
    }

    const numeric = Number(challengeAnswer.trim().replace(',', '.'));
    if (!challengeAnswer.trim() || Number.isNaN(numeric) || numeric !== challenge.answer) {
      setVerifyError('Kết quả chưa chính xác. Phụ huynh thử tính lại hoặc đổi câu hỏi khác nhé!');
      return;
    }

    if (wantSavePin) {
      const trimmedPin = newPinInput.trim();
      if (!/^\d{4}$/.test(trimmedPin)) {
        setVerifyError('Mã PIN Phụ huynh cần gồm đúng 4 chữ số (ví dụ: 1988).');
        return;
      }
      saveParentPin(trimmedPin);
      setSavedPin(trimmedPin);
    }

    setIsParentVerified(true);
    setShowVerifyGate(false);
    setUploadPanelOpen(true);
  };

  const handleAddFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setSuccessBanner(null);

    const remainingSlots = MAX_PAGES_PER_SCAN - preparedFiles.length;
    if (remainingSlots <= 0) {
      setUploadError(`Mỗi lượt chuẩn hóa hỗ trợ tối đa ${MAX_PAGES_PER_SCAN} trang ảnh hoặc tệp.`);
      return;
    }

    const incoming = Array.from(fileList).slice(0, remainingSlots);
    const ignoredCount = fileList.length - incoming.length;

    setIsPreparingFiles(true);
    try {
      const newlyPrepared: PreparedTeacherFile[] = [];
      for (const file of incoming) {
        const prepared = await prepareTeacherUploadFile(file);
        newlyPrepared.push(prepared);
      }
      setPreparedFiles((prev) => [...prev, ...newlyPrepared]);
      if (ignoredCount > 0) {
        setUploadError(
          `Đã nhận ${incoming.length} tệp đầu tiên (giới hạn tối đa ${MAX_PAGES_PER_SCAN} trang/lượt để tiết kiệm hạn mức AI).`
        );
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Không thể đọc tệp đã chọn.');
    } finally {
      setIsPreparingFiles(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePreparedFile = (index: number) => {
    setPreparedFiles((prev) => prev.filter((_, idx) => idx !== index));
    setUploadError(null);
  };

  const handleParseWorksheet = async () => {
    if (!isParentVerified) {
      openParentGate();
      return;
    }
    if (preparedFiles.length === 0) {
      setUploadError('Phụ huynh hãy chụp ảnh hoặc chọn ít nhất 1 trang phiếu bài tập trước nhé.');
      return;
    }

    const latestQuota = getParentScanUsageToday();
    setQuota(latestQuota);
    if (latestQuota.remaining <= 0) {
      setUploadError(
        `Thiết bị đã dùng hết ${latestQuota.limit} lượt quét phiếu học thêm hôm nay để bảo vệ hạn mức API. Con vẫn có thể làm các phiếu đã lưu không giới hạn nhé!`
      );
      return;
    }

    setIsParsing(true);
    setParsingStage('Đang gửi tài liệu lên máy chủ...');
    setUploadError(null);
    setSuccessBanner(null);

    try {
      const parsed = await parseMultipleFilesOnServer({
        files: preparedFiles,
        subjectHint,
        mode: 'tutoring',
        customTitle: customTitle.trim() || undefined,
        onStage: (stage) => setParsingStage(stage),
      });

      const nextQuota = recordParentScanCall();
      setQuota(nextQuota);

      setParsingStage('Đang lưu và đồng bộ phiếu lên tài khoản đám mây...');
      const synced = await Promise.resolve(onSaveWorksheet(parsed));
      setActiveWorksheetId(parsed.id);
      setActiveQuestionIdx(0);
      setStudyMode('single');
      setPreparedFiles([]);
      setCustomTitle('');
      setUploadPanelOpen(false);
      setSuccessBanner(
        synced === false
          ? `Đã chuẩn hóa xong "${parsed.title}" (${parsed.questions.length} câu) trên máy này, nhưng chưa đồng bộ được lên đám mây. Phụ huynh kiểm tra mạng rồi bấm "Tải lại từ máy khác" để đồng bộ nhé.`
          : `Đã chuẩn hóa & đồng bộ xong "${parsed.title}" (${parsed.questions.length} câu hỏi)! Con có thể làm bài ngay hoặc đăng nhập cùng tài khoản trên máy khác để thấy phiếu này.`
      );
    } catch (err) {
      const msg =
        err instanceof Error && err.message && err.message !== '[object Object]'
          ? err.message
          : typeof err === 'string' && err.trim() && err.trim() !== '[object Object]'
            ? err.trim()
            : 'Chưa thể chuẩn hóa phiếu bài tập. Phụ huynh hãy tải lại trang (Ctrl+F5) hoặc thử lại sau ít giây.';
      setUploadError(msg);
    } finally {
      setIsParsing(false);
      setParsingStage('');
    }
  };

  const handleSelectWorksheet = (wsId: string) => {
    setActiveWorksheetId(wsId);
    setActiveQuestionIdx(0);
    setConfirmDeleteId(null);
  };

  const handleSaveRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameWorksheet(id, trimmed);
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleStartEditQuestion = (q: Question) => {
    setEditingQuestionId(q.id);
    setEditQAnswer(q.answer || '');
    setEditQHint(q.hint || '');
    setEditQExplanation(q.explanation || '');
  };

  const handleSaveQuestionEdit = async (qId: string) => {
    if (!activeWorksheet || savingQuestionEdit) return;
    const trimmedAns = editQAnswer.trim();
    if (!trimmedAns) return;
    setSavingQuestionEdit(true);
    try {
      const updatedWorksheet: ScannedWorksheet = {
        ...activeWorksheet,
        questions: activeWorksheet.questions.map((item) =>
          item.id === qId
            ? {
                ...item,
                answer: trimmedAns,
                acceptableAnswers: [trimmedAns],
                hint: editQHint.trim() || item.hint,
                explanation: editQExplanation.trim() || item.explanation,
              }
            : item
        ),
      };
      await Promise.resolve(onSaveWorksheet(updatedWorksheet));
      setEditingQuestionId(null);
      setSuccessBanner('Đã cập nhật đáp án và đồng bộ phiếu bài tập thành công!');
    } finally {
      setSavingQuestionEdit(false);
    }
  };

  const handleManualCloudSync = async () => {
    if (!onRefreshFromCloud || isSyncingCloud) return;
    setIsSyncingCloud(true);
    try {
      await onRefreshFromCloud();
      setSuccessBanner('Đã đồng bộ danh sách phiếu bài tập mới nhất từ tài khoản đám mây.');
    } catch {
      setUploadError('Chưa thể đồng bộ lúc này. Hãy kiểm tra kết nối mạng rồi thử lại.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToLessons}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-sky-700 bg-slate-100 hover:bg-sky-50 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Về bài học</span>
              </button>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span>Phụ huynh quét phiếu · Con tự làm không lộ đáp án</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                <span>
                  Hôm nay còn <strong className="text-slate-900">{quota.remaining}/{quota.limit}</strong> lượt quét
                </span>
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpenCheck className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>Phiếu Bài Tập Học Thêm Ở Nhà</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              Phụ huynh chụp ảnh phiếu cô giao (tối đa 4 trang/lần) hoặc tải file Word (.docx), PDF (.pdf).
              Phần mềm sẽ chuẩn hóa thành bài tập tương tác có <strong>Gia sư gợi mở từng bước</strong> để con
              tự suy nghĩ và rèn luyện nhiều ngày mà <strong>không tốn thêm hạn mức AI</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isParentVerified ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setUploadPanelOpen((prev) => !prev);
                    setSuccessBanner(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>{uploadPanelOpen ? 'Ẩn khung quét phiếu' : 'Chụp / tải phiếu mới'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLockParentMode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-emerald-700" />
                  <span>Khóa & giao máy cho con</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={openParentGate}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer shadow-xs"
              >
                <Camera className="w-4 h-4" />
                <span>Phụ huynh quét phiếu mới</span>
              </button>
            )}
          </div>
        </div>

        {/* Success Banner after parsing */}
        {successBanner && (
          <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-emerald-950">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successBanner}</span>
            </div>
            {isParentVerified && (
              <button
                type="button"
                onClick={handleLockParentMode}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer shrink-0"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Khóa & giao máy cho con</span>
              </button>
            )}
          </div>
        )}

        {/* Inline Parent Verification Gate */}
        {showVerifyGate && !isParentVerified && (
          <div className="mt-4 bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-amber-950">
                    Xác nhận Phụ huynh trước khi quét phiếu học thêm
                  </h3>
                  <p className="text-xs text-amber-900/90 mt-0.5 leading-relaxed">
                    Bước này giúp kiểm soát hạn mức quét bài AI và tránh việc con tự chụp đề kiểm tra để tìm đáp án.
                    Sau khi chuẩn hóa xong, con có thể tự làm các phiếu đã lưu mà không cần xác nhận lại.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowVerifyGate(false)}
                className="p-1.5 text-amber-800 hover:bg-amber-100 rounded-lg cursor-pointer"
                aria-label="Đóng khung xác nhận phụ huynh"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleVerifyParent} className="space-y-3">
              {verifyMode === 'pin' && savedPin ? (
                <div className="space-y-2.5">
                  <label className="block text-xs font-semibold text-slate-800">
                    Nhập mã PIN 4 số của Phụ huynh (dùng chung với tính năng In đáp án):
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setVerifyError(null);
                      }}
                      placeholder="••••"
                      className="w-36 px-3.5 py-2.5 text-center text-base font-bold tracking-[0.35em] bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer"
                    >
                      <Unlock className="w-4 h-4" />
                      <span>Mở khóa quét phiếu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyMode('math');
                        setChallenge(createAdultChallenge());
                        setChallengeAnswer('');
                        setVerifyError(null);
                      }}
                      className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
                    >
                      Quên mã PIN? Dùng phép tính xác nhận
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-white border border-amber-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-amber-800">
                        Câu hỏi xác nhận dành cho Phụ huynh
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setChallenge(createAdultChallenge());
                          setChallengeAnswer('');
                          setVerifyError(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-700 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Đổi câu khác</span>
                      </button>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-900">
                      {challenge.question}
                    </p>
                    <p className="text-xs text-slate-500">{challenge.hint}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={challengeAnswer}
                      onChange={(e) => {
                        setChallengeAnswer(e.target.value);
                        setVerifyError(null);
                      }}
                      placeholder="Nhập kết quả..."
                      className="w-44 px-3.5 py-2.5 text-sm font-semibold bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer"
                    >
                      <Unlock className="w-4 h-4" />
                      <span>Xác nhận Phụ huynh</span>
                    </button>
                    {savedPin && (
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyMode('pin');
                          setVerifyError(null);
                        }}
                        className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
                      >
                        Dùng mã PIN đã lưu
                      </button>
                    )}
                  </div>

                  <div className="pt-1 border-t border-amber-200/70 space-y-2">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={wantSavePin}
                        onChange={(e) => setWantSavePin(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="inline-flex items-center gap-1">
                        <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                        <span>Đặt / cập nhật mã PIN 4 số của Phụ huynh để mở nhanh lần sau</span>
                      </span>
                    </label>
                    {wantSavePin && (
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={newPinInput}
                        onChange={(e) =>
                          setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="Nhập 4 số PIN mới..."
                        className="block w-48 px-3 py-2 text-sm font-bold tracking-widest bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    )}
                  </div>
                </div>
              )}

              {verifyError && (
                <div className="flex items-start gap-2 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{verifyError}</span>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Parent Multi-Page Upload Panel (Verified Parent Only) */}
        {isParentVerified && uploadPanelOpen && (
          <div className="mt-4 bg-indigo-50/50 border border-indigo-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Đã xác nhận Phụ huynh</span>
                </span>
                <span className="text-xs text-slate-600">
                  Ghép tối đa <strong>{MAX_PAGES_PER_SCAN} trang ảnh / tệp</strong> trong <strong>1 lượt AI duy nhất</strong>
                </span>
              </div>
              <span className="text-xs font-semibold text-indigo-800">
                Đã chọn {preparedFiles.length}/{MAX_PAGES_PER_SCAN} trang
              </span>
            </div>

            {/* Metadata row: Title & Subject Hint */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên phiếu bài tập (không bắt buộc)
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="VD: Phiếu Toán học thêm cô Lan - Tuần 15"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="md:col-span-6">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Môn học của phiếu
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'auto', label: 'Tự nhận diện' },
                      { id: 'math', label: 'Toán 4' },
                      { id: 'vietnamese', label: 'Tiếng Việt 4' },
                      { id: 'english', label: 'Tiếng Anh 4' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSubjectHint(item.id)}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                        subjectHint === item.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Hidden File Inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleAddFiles(e.target.files)}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TEACHER_FILE_ATTR}
              onChange={(e) => handleAddFiles(e.target.files)}
              className="hidden"
            />

            {/* Capture / Upload Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isPreparingFiles || isParsing || preparedFiles.length >= MAX_PAGES_PER_SCAN}
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center justify-center gap-2.5 px-4 py-3.5 bg-white hover:bg-indigo-50 border-2 border-dashed border-indigo-300 rounded-xl text-sm font-bold text-indigo-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Camera className="w-5 h-5 text-indigo-600 shrink-0" />
                <span>
                  {preparedFiles.length > 0
                    ? `Chụp thêm trang tiếp theo (${preparedFiles.length}/${MAX_PAGES_PER_SCAN})`
                    : 'Chụp ảnh phiếu bài tập (Camera)'}
                </span>
              </button>

              <button
                type="button"
                disabled={isPreparingFiles || isParsing || preparedFiles.length >= MAX_PAGES_PER_SCAN}
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2.5 px-4 py-3.5 bg-white hover:bg-sky-50 border-2 border-dashed border-sky-300 rounded-xl text-sm font-bold text-sky-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload className="w-5 h-5 text-sky-600 shrink-0" />
                <span>Chọn ảnh / Word (.docx) / PDF (.pdf)</span>
              </button>
            </div>

            {isPreparingFiles && (
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-800">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang nén ảnh rõ nét và chuẩn bị tệp...</span>
              </div>
            )}

            {/* Selected Pages / Files Preview Grid */}
            {preparedFiles.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-700">
                    Danh sách trang / tệp sẽ gộp vào 1 phiếu bài tập:
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreparedFiles([])}
                    disabled={isParsing}
                    className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Xóa tất cả
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {preparedFiles.map((file, idx) => (
                    <div
                      key={`${file.fileName}-${idx}`}
                      className="relative bg-white border border-slate-200 rounded-xl p-2.5 flex items-center gap-2.5"
                    >
                      {file.thumbUrl ? (
                        <img
                          src={file.thumbUrl}
                          alt={file.fileName}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                          {file.kind === 'image' ? (
                            <FileImage className="w-5 h-5 text-sky-600" />
                          ) : (
                            <FileText className="w-5 h-5 text-sky-600" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1 pr-5">
                        <p className="text-[11px] font-bold text-indigo-700">
                          Trang / Tệp {idx + 1}
                        </p>
                        <p className="text-xs font-semibold text-slate-800 truncate" title={file.fileName}>
                          {file.fileName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {getFileKindLabel(file.kind)} · {formatFileSize(file.fileSize)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePreparedFile(idx)}
                        disabled={isParsing}
                        className="absolute top-2 right-2 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                        aria-label="Gỡ tệp này"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {uploadError && (
              <div className="flex items-start gap-2 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Submit Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-indigo-200/70">
              <p className="text-xs text-slate-600 flex items-start gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  Mẹo: Chụp thẳng góc, đủ sáng. Nếu phiếu có 2 mặt, bấm &ldquo;Chụp thêm trang tiếp theo&rdquo; trước khi chuẩn hóa để tiết kiệm lượt AI.
                </span>
              </p>

              <button
                type="button"
                onClick={handleParseWorksheet}
                disabled={isParsing || isPreparingFiles || preparedFiles.length === 0 || quota.remaining <= 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {isParsing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{parsingStage || 'Đang đọc & chuẩn hóa phiếu...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Chuẩn hóa thành bài làm (1 lượt)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Main Content: Saved Tutoring Worksheets & Interactive Tutor Practice */}
      {worksheets.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto">
            <FolderOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-xl mx-auto">
            <h3 className="text-lg font-bold text-slate-900">
              Chưa có phiếu bài tập học thêm nào
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Khi cô giáo học thêm giao phiếu bài tập giấy hoặc gửi file Word/PDF qua Zalo, Phụ huynh chỉ cần
              quét 1 lần là con có thể tự luyện tập ngay trên phần mềm!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-3xl mx-auto text-left">
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <p className="text-xs font-bold text-indigo-700">Bước 1 · Phụ huynh quét phiếu</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Xác nhận Phụ huynh rồi chụp ảnh 1–4 trang hoặc chọn file Word (.docx), PDF (.pdf).
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <p className="text-xs font-bold text-sky-700">Bước 2 · Chuẩn hóa thành bài tập</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                AI bóc tách từng câu hỏi, đặt tính, giải toán có lời văn kèm gợi ý sư phạm từng bước.
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <p className="text-xs font-bold text-emerald-700">Bước 3 · Con tự làm không lo lộ đáp án</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Con làm bài nhiều ngày liên tiếp, nhận gợi mở từng bước và tích Sao vàng (0 lượt AI phát sinh).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={openParentGate}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Phụ huynh quét phiếu đầu tiên</span>
            </button>
            {onRefreshFromCloud && (
              <button
                type="button"
                onClick={handleManualCloudSync}
                disabled={isSyncingCloud}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncingCloud ? 'animate-spin' : ''}`} />
                <span>{isSyncingCloud ? 'Đang đồng bộ...' : 'Tải lại từ máy khác'}</span>
              </button>
            )}
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Kho phiếu học thêm của con */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-indigo-600" />
                  <span>Kho phiếu học thêm ({worksheets.length})</span>
                </h3>
                <div className="flex items-center gap-2">
                  {onRefreshFromCloud && (
                    <button
                      type="button"
                      onClick={handleManualCloudSync}
                      disabled={isSyncingCloud}
                      title="Đồng bộ phiếu mới từ máy khác"
                      className="p-1 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
                    </button>
                  )}
                  {!isParentVerified && (
                    <button
                      type="button"
                      onClick={openParentGate}
                      className="text-[11px] font-semibold text-indigo-700 hover:underline cursor-pointer"
                    >
                      + Phụ huynh thêm
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-[420px] lg:max-h-[620px] overflow-y-auto pr-0.5">
                {worksheets.map((ws) => {
                  const isActive = activeWorksheet?.id === ws.id;
                  const doneCount = ws.questions.filter((q) => completedIds.includes(q.id)).length;
                  const totalCount = ws.questions.length;
                  const isAllDone = totalCount > 0 && doneCount === totalCount;
                  const badge = getSubjectBadge(ws.subject);
                  const isEditing = editingId === ws.id;
                  const isDeleting = confirmDeleteId === ws.id;

                  return (
                    <div
                      key={ws.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        isActive
                          ? 'bg-indigo-50/70 border-indigo-300'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(ws.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSaveRename(ws.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Lưu tên</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleSelectWorksheet(ws.id)}
                            className="flex-1 min-w-0 text-left cursor-pointer space-y-1.5"
                          >
                            <div className="flex items-start gap-2">
                              {ws.imageThumbnail && (
                                <img
                                  src={ws.imageThumbnail}
                                  alt={ws.title}
                                  className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 mt-0.5"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                                  {ws.title}
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span
                                    className={`inline-flex items-center px-1.5 py-0.5 text-[11px] font-semibold border rounded-md ${badge.cls}`}
                                  >
                                    {badge.label}
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    {formatDateShort(ws.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span
                                className={`font-semibold ${
                                  isAllDone ? 'text-emerald-700' : 'text-slate-600'
                                }`}
                              >
                                {isAllDone ? '✓ Hoàn thành ' : 'Đã làm '}
                                {doneCount}/{totalCount} câu
                              </span>
                              <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    isAllDone ? 'bg-emerald-500' : 'bg-indigo-500'
                                  }`}
                                  style={{
                                    width: `${totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </button>

                          {/* Parent-only Edit & Delete controls */}
                          {isParentVerified && (
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(ws.id);
                                  setEditingTitle(ws.title);
                                  setConfirmDeleteId(null);
                                }}
                                className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-lg cursor-pointer"
                                title="Đổi tên phiếu"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDeleteId((prev) => (prev === ws.id ? null : ws.id))
                                }
                                className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
                                title="Xóa phiếu này"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {isParentVerified && isDeleting && (
                        <div className="mt-2.5 pt-2.5 border-t border-rose-200 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-rose-800">
                            Xóa phiếu này khỏi máy?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteWorksheet(ws.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                            >
                              Xóa luôn
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                            >
                              Thôi
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Column: Active Worksheet Practice Area */}
          <div className="lg:col-span-8 space-y-4">
            {activeWorksheet && (
              <>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold border rounded-md ${
                            getSubjectBadge(activeWorksheet.subject).cls
                          }`}
                        >
                          {getSubjectBadge(activeWorksheet.subject).label}
                        </span>
                        <span className="text-xs text-slate-500">
                          {activeWorksheet.questions.length} câu hỏi
                        </span>
                        {activeWorksheet.sourceFileName && (
                          <span className="text-xs text-slate-400 truncate max-w-[240px]">
                            · Nguồn: {activeWorksheet.sourceFileName}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        {activeWorksheet.title}
                      </h3>
                      {activeWorksheet.summary && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {activeWorksheet.summary}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenPrint(
                            activeWorksheet.title,
                            `Phiếu học thêm · ${getSubjectBadge(activeWorksheet.subject).label} (${activeWorksheet.questions.length} câu)`,
                            activeWorksheet.questions
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>In phiếu A4</span>
                      </button>

                      <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setStudyMode('single')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                            studyMode === 'single'
                              ? 'bg-white text-indigo-700 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <SquareCheck className="w-3.5 h-3.5" />
                          <span>Từng câu</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudyMode('all')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                            studyMode === 'all'
                              ? 'bg-white text-indigo-700 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <LayoutList className="w-3.5 h-3.5" />
                          <span>Cả phiếu</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar & Question Jump Strip */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        Tiến độ làm phiếu: <strong className="text-indigo-700">{activeCompletedCount}/{activeWorksheet.questions.length}</strong> câu đúng
                      </span>
                      <span className="text-slate-500">
                        Bí câu nào con bấm nút &ldquo;Gợi ý từng bước&rdquo; trong thẻ bài nhé!
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            activeWorksheet.questions.length > 0
                              ? Math.round(
                                  (activeCompletedCount / activeWorksheet.questions.length) * 100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>

                    {studyMode === 'single' && activeWorksheet.questions.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {activeWorksheet.questions.map((q, idx) => {
                          const isDone = completedIds.includes(q.id);
                          const isCurrent = idx === safeQuestionIdx;
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => setActiveQuestionIdx(idx)}
                              className={`min-w-[36px] h-8 px-2 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                                isCurrent
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : isDone
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {isDone ? `✓ ${idx + 1}` : idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Question Rendering */}
                {(() => {
                  const renderParentEditBar = (q: Question) => {
                    if (!isParentVerified) return null;
                    const isEditingThis = editingQuestionId === q.id;
                    if (!isEditingThis) {
                      return (
                        <div className="flex justify-end mb-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEditQuestion(q)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                            <span>Phụ huynh sửa đáp án / gợi ý</span>
                          </button>
                        </div>
                      );
                    }
                    return (
                      <div className="mb-2.5 bg-amber-50/90 border border-amber-300 rounded-2xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-amber-950">
                            Chỉnh sửa đáp án chuẩn &amp; hướng dẫn (Chỉ Phụ huynh thấy)
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingQuestionId(null)}
                            className="p-1 text-amber-800 hover:bg-amber-100 rounded-lg cursor-pointer"
                            aria-label="Đóng khung sửa đáp án"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Đáp án chuẩn
                            </label>
                            <input
                              type="text"
                              value={editQAnswer}
                              onChange={(e) => setEditQAnswer(e.target.value)}
                              className="w-full px-3 py-2 text-sm font-semibold bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              placeholder="VD: 315 và 351"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Gợi ý từng bước (không lộ đáp án)
                            </label>
                            <input
                              type="text"
                              value={editQHint}
                              onChange={(e) => setEditQHint(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Lời giải chi tiết
                            </label>
                            <textarea
                              rows={2}
                              value={editQExplanation}
                              onChange={(e) => setEditQExplanation(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingQuestionId(null)}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            disabled={!editQAnswer.trim() || savingQuestionEdit}
                            onClick={() => handleSaveQuestionEdit(q.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer disabled:opacity-50"
                          >
                            {savingQuestionEdit ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Lưu đáp án mới</span>
                          </button>
                        </div>
                      </div>
                    );
                  };

                  return studyMode === 'single' ? (
                    <div className="space-y-3">
                      {activeWorksheet.questions[safeQuestionIdx] && (
                        <div>
                          {renderParentEditBar(activeWorksheet.questions[safeQuestionIdx])}
                          <QuestionCard
                            key={`${activeWorksheet.questions[safeQuestionIdx].id}-${activeWorksheet.questions[safeQuestionIdx].answer}`}
                            question={activeWorksheet.questions[safeQuestionIdx]}
                            index={safeQuestionIdx}
                            isCompleted={completedIds.includes(
                              activeWorksheet.questions[safeQuestionIdx].id
                            )}
                            onRecordAttempt={onRecordAttempt}
                          />
                        </div>
                      )}

                      {activeWorksheet.questions.length > 1 && (
                        <div className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-3">
                          <button
                            type="button"
                            disabled={safeQuestionIdx <= 0}
                            onClick={() => setActiveQuestionIdx((i) => Math.max(0, i - 1))}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Câu trước</span>
                          </button>

                          <span className="text-xs sm:text-sm font-bold text-slate-700">
                            Câu {safeQuestionIdx + 1} / {activeWorksheet.questions.length}
                          </span>

                          <button
                            type="button"
                            disabled={safeQuestionIdx >= activeWorksheet.questions.length - 1}
                            onClick={() =>
                              setActiveQuestionIdx((i) =>
                                Math.min(activeWorksheet.questions.length - 1, i + 1)
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <span>Câu tiếp theo</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeWorksheet.questions.map((q, idx) => (
                        <div key={q.id}>
                          {renderParentEditBar(q)}
                          <QuestionCard
                            key={`${q.id}-${q.answer}`}
                            question={q}
                            index={idx}
                            isCompleted={completedIds.includes(q.id)}
                            onRecordAttempt={onRecordAttempt}
                          />
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
