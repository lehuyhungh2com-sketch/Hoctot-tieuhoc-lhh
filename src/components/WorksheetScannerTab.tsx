import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Loader2,
  Printer,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Classroom, ContestItem, Question, ScannedWorksheet, Subject, UserAccount } from '../types';
import { QuestionCard } from './QuestionCard';
import {
  ACCEPTED_TEACHER_FILE_ATTR,
  PreparedTeacherFile,
  formatFileSize,
  getFileKindLabel,
  parseTeacherFileOnServer,
  prepareTeacherUploadFile,
} from '../utils/fileUploadHelpers';
import { syncPublicContestAnnouncement } from '../utils/announcementSync';

interface WorksheetScannerTabProps {
  worksheets: ScannedWorksheet[];
  completedIds: string[];
  currentUser?: UserAccount | null;
  onSaveWorksheet: (ws: ScannedWorksheet) => Promise<boolean> | void;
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
}

function getSubjectShortLabel(subject: Subject): string {
  if (subject === 'vietnamese') return 'Tiếng Việt';
  if (subject === 'english') return 'Tiếng Anh';
  return 'Toán';
}

export const WorksheetScannerTab: React.FC<WorksheetScannerTabProps> = ({
  worksheets,
  completedIds,
  currentUser,
  onSaveWorksheet,
  onDeleteWorksheet,
  onRefreshFromCloud,
  onRecordAttempt,
  onOpenPrint,
}) => {
  const canAssignToClass = currentUser?.role === 'teacher' || currentUser?.role === 'admin';

  const [preparedFile, setPreparedFile] = useState<PreparedTeacherFile | null>(null);
  const [subjectHint, setSubjectHint] = useState<'auto' | Subject>('auto');
  const [isDragging, setIsDragging] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [cloningId, setCloningId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [activeWorksheetId, setActiveWorksheetId] = useState<string | null>(worksheets[0]?.id ?? null);

  // Quick publish worksheet to class contest state (for Teacher / Admin)
  const [showPublishBox, setShowPublishBox] = useState(false);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [publishClassId, setPublishClassId] = useState<string>('all');
  const [publishDuration, setPublishDuration] = useState<number>(20);
  const [publishEndDate, setPublishEndDate] = useState<string>(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const activeWorksheet = worksheets.find((w) => w.id === activeWorksheetId) || worksheets[0] || null;

  const handleFileChosen = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const prepared = await prepareTeacherUploadFile(file);
      setPreparedFile(prepared);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đọc tệp đã chọn.');
    }
  };

  const handleScan = async () => {
    if (!preparedFile || scanning) return;
    setScanning(true);
    setErrorMsg(null);
    setSyncNotice(null);
    try {
      const newWs = await parseTeacherFileOnServer({
        prepared: preparedFile,
        subjectHint,
        mode: 'worksheet',
      });
      const synced = await Promise.resolve(onSaveWorksheet(newWs));
      setActiveWorksheetId(newWs.id);
      setPreparedFile(null);
      setPublishNotice(null);
      setShowPublishBox(false);
      setSyncNotice(
        synced === false
          ? 'Đã tạo phiếu trên máy này nhưng chưa đồng bộ lên đám mây.'
          : 'Đã lưu & đồng bộ phiếu lên tài khoản đám mây để mở trên máy khác.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối AI khi phân tích file.');
    } finally {
      setScanning(false);
    }
  };

  const handleManualSync = async () => {
    if (!onRefreshFromCloud || syncingCloud) return;
    setSyncingCloud(true);
    setErrorMsg(null);
    try {
      await onRefreshFromCloud();
      setSyncNotice('Đã cập nhật danh sách phiếu mới nhất từ tài khoản đám mây.');
    } catch {
      setErrorMsg('Chưa thể đồng bộ lúc này. Vui lòng thử lại.');
    } finally {
      setSyncingCloud(false);
    }
  };

  const handleCloneWorksheet = async (ws: ScannedWorksheet) => {
    if (cloningId) return;
    setCloningId(ws.id);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/clone-worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: ws.title,
          subject: ws.subject,
          questions: ws.questions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể sinh bộ đề tương tự.');
      }
      const cloned: ScannedWorksheet = data.worksheet;
      await Promise.resolve(onSaveWorksheet(cloned));
      setActiveWorksheetId(cloned.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối AI khi sinh bộ đề mới.');
    } finally {
      setCloningId(null);
    }
  };

  const handleOpenPublishBox = async () => {
    setPublishNotice(null);
    if (!showPublishBox && classes.length === 0 && currentUser) {
      try {
        const snap = await getDocs(collection(db, 'classes'));
        const list: Classroom[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as Omit<Classroom, 'id'>) }));
        const scoped =
          currentUser.role === 'admin'
            ? list
            : list.filter((cl) => cl.teacherId === currentUser.uid);
        setClasses(scoped);
        if (scoped.length > 0) setPublishClassId(scoped[0].id);
      } catch {
        // Fallback to 'all' if classes cannot be fetched
      }
    }
    setShowPublishBox((prev) => !prev);
  };

  const handlePublishAsContest = async (ws: ScannedWorksheet) => {
    if (!currentUser || publishing || ws.questions.length === 0) return;
    setPublishing(true);
    setErrorMsg(null);
    setPublishNotice(null);
    try {
      const targetClass = classes.find((cl) => cl.id === publishClassId);
      const isSpecificClass = Boolean(targetClass && publishClassId !== 'all');
      const cleanQuestions = JSON.parse(JSON.stringify(ws.questions)) as Question[];

      const newContest: Omit<ContestItem, 'id'> = {
        title: ws.title,
        subject: ws.subject,
        examType: 'from_file',
        scopeLabel: ws.sourceFileName
          ? `Đề từ file: ${ws.sourceFileName}`
          : 'Phiếu bài tập số hóa của cô',
        ...(ws.sourceFileName ? { sourceFileName: ws.sourceFileName } : {}),
        difficultyFilter: 'all',
        durationMinutes: publishDuration,
        answerReviewMode: 'hints_only',
        revealAnswersAfterDeadline: true,
        teacherId: currentUser.uid,
        teacherName: currentUser.name,
        assignTargetType: isSpecificClass ? 'class' : 'all',
        classId: isSpecificClass && targetClass ? targetClass.id : 'all',
        className: isSpecificClass && targetClass ? targetClass.name : 'Toàn trường (Mọi lớp)',
        assignedStudentIds: [],
        assignedStudentNames: [],
        startDate: new Date().toISOString().slice(0, 10),
        endDate: publishEndDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        questions: cleanQuestions,
        participantsCount: 0,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'contests'), newContest);
      await syncPublicContestAnnouncement({ id: docRef.id, ...newContest });
      setShowPublishBox(false);
      setPublishNotice(
        `Đã giao "${ws.title}" (${cleanQuestions.length} câu · ${publishDuration} phút · Chế độ ẩn đáp án) cho ${newContest.className}!`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể phát đề lên kỳ thi lúc này.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Upload/Parse File + Saved Library */}
      <aside className="lg:col-span-4 space-y-5">
        {/* Upload & Parse Box */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Tạo bài tập từ File của cô</h2>
          <p className="text-sm text-slate-600 mb-4">
            Tải file Word (.docx), PDF, TXT hoặc chụp ảnh phiếu bài tập Toán / Tiếng Việt / Tiếng Anh để AI chuyển thành bài tập tương tác có chấm chữa.
          </p>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileChosen(e.dataTransfer.files?.[0]);
            }}
            className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
              isDragging ? 'border-sky-500 bg-sky-50' : 'border-slate-300 bg-slate-50/70'
            }`}
          >
            {preparedFile ? (
              <div className="space-y-3">
                {preparedFile.previewImageUrl ? (
                  <img
                    src={preparedFile.previewImageUrl}
                    alt="Ảnh phiếu bài tập đã chọn"
                    className="max-h-52 mx-auto rounded-lg border border-slate-200 object-contain"
                  />
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3 text-left">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                      {preparedFile.kind === 'docx' ? (
                        <FileText className="w-5 h-5 text-sky-700" />
                      ) : preparedFile.kind === 'pdf' ? (
                        <FileSpreadsheet className="w-5 h-5 text-rose-600" />
                      ) : (
                        <FileText className="w-5 h-5 text-slate-600" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{preparedFile.fileName}</p>
                      <p className="text-[11px] text-slate-500">
                        {getFileKindLabel(preparedFile.kind)} · {formatFileSize(preparedFile.fileSize)}
                      </p>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setPreparedFile(null)}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Chọn file khác
                </button>
              </div>
            ) : (
              <div className="py-3 space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <FileText className="w-8 h-8 text-sky-600" />
                  <FileImage className="w-8 h-8 text-emerald-600" />
                </div>
                <p className="text-sm font-semibold text-slate-800">Kéo thả file phiếu vào đây</p>
                <p className="text-xs text-slate-500">Hỗ trợ DOCX, PDF, TXT, JPG, PNG, WEBP (tối đa 15MB)</p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_TEACHER_FILE_ATTR}
              className="hidden"
              onChange={(e) => {
                handleFileChosen(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                handleFileChosen(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-sky-600" />
                Chọn File / Ảnh
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-600" />
                Chụp trực tiếp
              </button>
            </div>
          </div>

          {/* Subject Hint */}
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Môn học của phiếu</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {[
                { id: 'auto' as const, label: 'Tự nhận diện' },
                { id: 'math' as const, label: 'Toán' },
                { id: 'vietnamese' as const, label: 'Tiếng Việt' },
                { id: 'english' as const, label: 'Tiếng Anh' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSubjectHint(opt.id)}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    subjectHint === opt.id
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleScan}
            disabled={!preparedFile || scanning}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>{scanning ? 'AI đang đọc & tạo bài tập...' : 'Tạo bài tập tương tác từ File'}</span>
          </button>

          {errorMsg && (
            <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Saved Worksheets Library */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-sky-600" />
              Kho phiếu đã lưu ({worksheets.length})
            </h3>
            {onRefreshFromCloud && (
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncingCloud}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg cursor-pointer disabled:opacity-60"
                title="Đồng bộ phiếu đã tải lên từ máy khác"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingCloud ? 'animate-spin' : ''}`} />
                <span>{syncingCloud ? 'Đang đồng bộ...' : 'Đồng bộ'}</span>
              </button>
            )}
          </div>

          {syncNotice && (
            <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{syncNotice}</span>
            </div>
          )}

          {worksheets.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Chưa có phiếu nào được tạo. Hãy tải file DOCX, PDF hoặc ảnh phiếu bài tập của cô ở trên nhé!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {worksheets.map((ws) => {
                const isActive = activeWorksheet?.id === ws.id;
                const dateStr = new Date(ws.createdAt).toLocaleDateString('vi-VN');
                return (
                  <div
                    key={ws.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      isActive ? 'bg-sky-50 border-sky-400' : 'bg-slate-50/70 border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveWorksheetId(ws.id);
                          setShowPublishBox(false);
                          setPublishNotice(null);
                        }}
                        className="text-left flex-1 cursor-pointer min-w-0"
                      >
                        <p className="text-sm font-bold text-slate-900 line-clamp-2">{ws.title}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {getSubjectShortLabel(ws.subject)} · {ws.questions.length} câu · {dateStr}
                        </p>
                        {ws.sourceFileName && (
                          <p className="text-[11px] text-sky-700 truncate mt-0.5">{ws.sourceFileName}</p>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWorksheet(ws.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer shrink-0"
                        aria-label="Xóa phiếu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>

      {/* Right Column: Active Worksheet Interactive Exercises */}
      <section className="lg:col-span-8">
        {activeWorksheet ? (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    {getSubjectShortLabel(activeWorksheet.subject)} lớp 4 ·{' '}
                    {activeWorksheet.questions.length} câu hỏi tương tác
                    {activeWorksheet.sourceFileName ? ` · Nguồn: ${activeWorksheet.sourceFileName}` : ''}
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900">{activeWorksheet.title}</h2>
                  {activeWorksheet.summary && (
                    <p className="text-sm text-slate-600 mt-1">{activeWorksheet.summary}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {canAssignToClass && (
                    <button
                      type="button"
                      onClick={handleOpenPublishBox}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>Giao làm Kỳ thi lớp</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCloneWorksheet(activeWorksheet)}
                    disabled={cloningId === activeWorksheet.id}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {cloningId === activeWorksheet.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                    )}
                    <span>Sinh thêm đề tương tự</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenPrint(
                        activeWorksheet.title,
                        `Môn ${getSubjectShortLabel(activeWorksheet.subject)} · Phiếu luyện tập`,
                        activeWorksheet.questions
                      )
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-4 h-4 text-sky-600" />
                    <span>In phiếu A4</span>
                  </button>
                </div>
              </div>

              {publishNotice && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2 text-xs text-emerald-900 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{publishNotice}</span>
                </div>
              )}

              {/* Teacher Quick Publish to Class Contest Panel */}
              {canAssignToClass && showPublishBox && (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
                  <div className="text-xs font-bold text-emerald-950">
                    Phát phiếu này thành Kỳ thi trực tuyến cho học sinh làm &amp; tự chấm điểm:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Giao cho lớp
                      </label>
                      <select
                        value={publishClassId}
                        onChange={(e) => setPublishClassId(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                      >
                        <option value="all">Toàn trường (Mọi lớp)</option>
                        {classes.map((cl) => (
                          <option key={cl.id} value={cl.id}>
                            {cl.name} ({cl.classCode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Thời gian làm bài
                      </label>
                      <select
                        value={publishDuration}
                        onChange={(e) => setPublishDuration(Number(e.target.value))}
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                      >
                        {[10, 15, 20, 30, 40, 45, 60].map((m) => (
                          <option key={m} value={m}>
                            {m} phút
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Hạn nộp bài
                      </label>
                      <input
                        type="date"
                        value={publishEndDate}
                        onChange={(e) => setPublishEndDate(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPublishBox(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white rounded-lg cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={() => handlePublishAsContest(activeWorksheet)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      <span>{publishing ? 'Đang phát đề...' : 'Xác nhận phát đề ngay'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {activeWorksheet.questions.map((q, idx) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={idx}
                  isCompleted={completedIds.includes(q.id)}
                  onRecordAttempt={onRecordAttempt}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <Wand2 className="w-12 h-12 text-sky-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">Biến file Word, PDF, Ảnh thành bài tập tương tác</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              Thầy/cô hoặc phụ huynh tải lên file Word (.docx), PDF, TXT hoặc chụp ảnh phiếu bài tập rồi bấm &ldquo;Tạo bài tập tương tác từ File&rdquo;. Toàn bộ câu hỏi sẽ hiện ở đây để học sinh làm trực tiếp, có Thầy/Cô AI gợi ý, chấm chữa từng bước và có thể giao ngay thành Kỳ thi lớp.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
