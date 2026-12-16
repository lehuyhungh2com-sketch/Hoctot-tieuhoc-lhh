import React, { useRef, useState } from 'react';
import {
  Camera,
  FileImage,
  FolderOpen,
  Loader2,
  Printer,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  AlertCircle,
} from 'lucide-react';
import { Question, ScannedWorksheet, Subject } from '../types';
import { QuestionCard } from './QuestionCard';

interface WorksheetScannerTabProps {
  worksheets: ScannedWorksheet[];
  completedIds: string[];
  onSaveWorksheet: (ws: ScannedWorksheet) => void;
  onDeleteWorksheet: (id: string) => void;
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

async function createCompressedImage(file: File): Promise<{ fullBase64: string; mimeType: string; thumbUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ảnh bị lỗi hoặc không đúng định dạng.'));
      img.onload = () => {
        // Resize full image if excessively huge (keep crisp <= 1800px for fast accurate Gemini Vision)
        const maxDim = 1800;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            fullBase64: String(reader.result),
            mimeType: file.type || 'image/jpeg',
            thumbUrl: String(reader.result),
          });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const fullBase64 = canvas.toDataURL('image/jpeg', 0.88);

        // Small thumbnail for localStorage
        const tMax = 240;
        const tRatio = Math.min(1, tMax / Math.max(w, h));
        const tCanvas = document.createElement('canvas');
        tCanvas.width = Math.round(w * tRatio);
        tCanvas.height = Math.round(h * tRatio);
        const tCtx = tCanvas.getContext('2d');
        tCtx?.drawImage(canvas, 0, 0, tCanvas.width, tCanvas.height);
        const thumbUrl = tCanvas.toDataURL('image/jpeg', 0.65);

        resolve({
          fullBase64,
          mimeType: 'image/jpeg',
          thumbUrl,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const WorksheetScannerTab: React.FC<WorksheetScannerTabProps> = ({
  worksheets,
  completedIds,
  onSaveWorksheet,
  onDeleteWorksheet,
  onRecordAttempt,
  onOpenPrint,
}) => {
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | undefined>(undefined);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [subjectHint, setSubjectHint] = useState<'auto' | Subject>('auto');
  const [isDragging, setIsDragging] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [cloningId, setCloningId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeWorksheetId, setActiveWorksheetId] = useState<string | null>(worksheets[0]?.id ?? null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const activeWorksheet = worksheets.find((w) => w.id === activeWorksheetId) || worksheets[0] || null;

  const handleFileChosen = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
    if (file.type && !validTypes.includes(file.type) && !file.type.startsWith('image/')) {
      setErrorMsg('Vui lòng chọn ảnh định dạng JPG, PNG hoặc WEBP.');
      return;
    }
    try {
      const processed = await createCompressedImage(file);
      setSelectedFileUrl(processed.fullBase64);
      setThumbUrl(processed.thumbUrl);
      setMimeType(processed.mimeType);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đọc tệp ảnh.');
    }
  };

  const handleScan = async () => {
    if (!selectedFileUrl || scanning) return;
    setScanning(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/scan-worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedFileUrl,
          mimeType,
          subjectHint,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể số hóa phiếu bài tập.');
      }
      const newWs: ScannedWorksheet = {
        ...data.worksheet,
        imageThumbnail: thumbUrl,
      };
      onSaveWorksheet(newWs);
      setActiveWorksheetId(newWs.id);
      setSelectedFileUrl(null);
      setThumbUrl(undefined);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối AI khi quét phiếu.');
    } finally {
      setScanning(false);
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
      onSaveWorksheet(cloned);
      setActiveWorksheetId(cloned.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối AI khi sinh bộ đề mới.');
    } finally {
      setCloningId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Upload/Scan + Saved Library */}
      <aside className="lg:col-span-4 space-y-5">
        {/* Upload & Scan Box */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Quét phiếu bài tập của cô</h2>
          <p className="text-sm text-slate-600 mb-4">
            Chụp hoặc tải ảnh phiếu Toán / Tiếng Việt / Tiếng Anh để AI biến thành bài tập tương tác trên web.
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
            {selectedFileUrl ? (
              <div className="space-y-3">
                <img
                  src={selectedFileUrl}
                  alt="Ảnh phiếu bài tập đã chọn"
                  className="max-h-52 mx-auto rounded-lg border border-slate-200 object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFileUrl(null);
                    setThumbUrl(undefined);
                  }}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Chọn ảnh khác
                </button>
              </div>
            ) : (
              <div className="py-3 space-y-2">
                <FileImage className="w-9 h-9 text-sky-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-800">Kéo thả ảnh phiếu vào đây</p>
                <p className="text-xs text-slate-500">Hỗ trợ JPG, PNG, WEBP</p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="hidden"
              onChange={(e) => handleFileChosen(e.target.files?.[0])}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFileChosen(e.target.files?.[0])}
            />

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-sky-600" />
                Tải ảnh lên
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
            disabled={!selectedFileUrl || scanning}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>{scanning ? 'AI đang đọc & số hóa phiếu...' : 'Số hóa phiếu bài tập bằng AI'}</span>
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
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-sky-600" />
              Kho phiếu đã lưu ({worksheets.length})
            </h3>
          </div>

          {worksheets.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Chưa có phiếu nào được quét. Hãy tải ảnh phiếu bài tập của cô ở trên nhé!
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
                        onClick={() => setActiveWorksheetId(ws.id)}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <p className="text-sm font-bold text-slate-900 line-clamp-2">{ws.title}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {getSubjectShortLabel(ws.subject)} · {ws.questions.length} câu · {dateStr}
                        </p>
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

      {/* Right Column: Active Scanned Worksheet Interactive Exercises */}
      <section className="lg:col-span-8">
        {activeWorksheet ? (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    {getSubjectShortLabel(activeWorksheet.subject)} lớp 4 ·{' '}
                    {activeWorksheet.questions.length} câu hỏi tương tác
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900">{activeWorksheet.title}</h2>
                  {activeWorksheet.summary && (
                    <p className="text-sm text-slate-600 mt-1">{activeWorksheet.summary}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCloneWorksheet(activeWorksheet)}
                    disabled={cloningId === activeWorksheet.id}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {cloningId === activeWorksheet.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                    )}
                    <span>Sinh thêm bộ đề tương tự từ phiếu này</span>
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
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-4 h-4 text-sky-600" />
                    <span>In phiếu ra giấy</span>
                  </button>
                </div>
              </div>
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
            <h3 className="text-lg font-bold text-slate-900">Biến phiếu giấy thành bài tập tương tác</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              Bố mẹ hoặc cô giáo chụp ảnh phiếu bài tập rồi bấm &ldquo;Số hóa phiếu bài tập bằng AI&rdquo;. Toàn bộ câu
              hỏi sẽ hiện ở đây để con làm trực tiếp, có Thầy/Cô AI gợi ý và chấm chữa từng bước.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
