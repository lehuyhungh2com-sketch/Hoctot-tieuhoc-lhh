import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  FileImage,
  FileSpreadsheet,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { Question, Subject } from '../types';
import {
  ACCEPTED_TEACHER_FILE_ATTR,
  PreparedTeacherFile,
  formatFileSize,
  getFileKindLabel,
  parseTeacherFileOnServer,
  prepareTeacherUploadFile,
} from '../utils/fileUploadHelpers';

interface FileExamQuestionEditorProps {
  subject: Subject;
  questions: Question[];
  sourceFileNames: string[];
  onChangeQuestions: (questions: Question[]) => void;
  onChangeSourceFileNames: (names: string[]) => void;
  onAutoFillMetadata?: (meta: { title?: string; subject?: Subject }) => void;
}

export const FileExamQuestionEditor: React.FC<FileExamQuestionEditorProps> = ({
  subject,
  questions,
  sourceFileNames,
  onChangeQuestions,
  onChangeSourceFileNames,
  onAutoFillMetadata,
}) => {
  const [preparedFile, setPreparedFile] = useState<PreparedTeacherFile | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const handleChooseFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const prepared = await prepareTeacherUploadFile(file);
      setPreparedFile(prepared);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đọc file đã chọn.');
    }
  };

  const handleParseFile = async (appendMode: boolean) => {
    if (!preparedFile || parsing) return;
    setParsing(true);
    setErrorMsg(null);
    try {
      const parsed = await parseTeacherFileOnServer({
        prepared: preparedFile,
        subjectHint: subject,
        mode: 'exam',
      });

      const incoming = parsed.questions.map((q, idx) => ({
        ...q,
        id: `exam-file-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      }));

      if (appendMode && questions.length > 0) {
        onChangeQuestions([...questions, ...incoming].slice(0, 40));
        onChangeSourceFileNames(
          Array.from(new Set([...sourceFileNames, preparedFile.fileName]))
        );
      } else {
        onChangeQuestions(incoming);
        onChangeSourceFileNames([preparedFile.fileName]);
        onAutoFillMetadata?.({
          title: parsed.title,
          subject: parsed.subject,
        });
      }

      setPreparedFile(null);
      setEditingIndex(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối AI khi phân tích file.');
    } finally {
      setParsing(false);
    }
  };

  const handleUpdateQuestion = (index: number, patch: Partial<Question>) => {
    const next = questions.map((q, i) => (i === index ? { ...q, ...patch } : q));
    onChangeQuestions(next);
  };

  const handleChangeQuestionType = (index: number, nextType: 'mcq' | 'fill') => {
    const current = questions[index];
    if (!current) return;
    if (nextType === 'mcq') {
      const baseOpts =
        current.options && current.options.length >= 2
          ? current.options
          : [current.answer || 'Đáp án A', 'Phương án B', 'Phương án C', 'Phương án D'];
      handleUpdateQuestion(index, {
        type: 'mcq',
        part: 'trac_nghiem',
        options: baseOpts,
        answer: baseOpts.includes(current.answer) ? current.answer : baseOpts[0],
      });
    } else {
      handleUpdateQuestion(index, {
        type: 'fill',
        part: 'tu_luan',
        options: undefined,
      });
    }
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, value: string) => {
    const current = questions[qIndex];
    if (!current || !current.options) return;
    const oldVal = current.options[optIndex];
    const nextOpts = current.options.map((o, idx) => (idx === optIndex ? value : o));
    const nextAnswer = current.answer === oldVal ? value : current.answer;
    handleUpdateQuestion(qIndex, { options: nextOpts, answer: nextAnswer });
  };

  const handleDeleteQuestion = (index: number) => {
    const next = questions.filter((_, i) => i !== index);
    onChangeQuestions(next);
    if (editingIndex === index) setEditingIndex(null);
    else if (editingIndex !== null && editingIndex > index) setEditingIndex(editingIndex - 1);
  };

  const handleAddManualQuestion = () => {
    const newQ: Question = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      subject,
      topic: 'Câu hỏi cô bổ sung',
      level: 'basic',
      cognitiveLevel: 2,
      part: 'trac_nghiem',
      type: 'mcq',
      prompt: 'Nhập nội dung câu hỏi mới tại đây...',
      options: ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'],
      answer: 'Phương án A',
      hint: 'Con đọc kỹ đề bài và kiểm tra lại kết quả nhé.',
      explanation: '',
      isAiGenerated: false,
    };
    const next = [...questions, newQ];
    onChangeQuestions(next);
    setEditingIndex(next.length - 1);
  };

  const mcqCount = questions.filter((q) => q.type === 'mcq').length;
  const fillCount = questions.length - mcqCount;

  return (
    <div className="space-y-4">
      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleChooseFile(e.dataTransfer.files?.[0]);
        }}
        className={`border-2 border-dashed rounded-2xl p-4 text-center transition-colors ${
          isDragging ? 'border-sky-500 bg-sky-50' : 'border-slate-300 bg-slate-50/70'
        }`}
      >
        {preparedFile ? (
          <div className="space-y-3">
            {preparedFile.previewImageUrl ? (
              <img
                src={preparedFile.previewImageUrl}
                alt="Xem trước ảnh đề thi"
                className="max-h-44 mx-auto rounded-xl border border-slate-200 object-contain bg-white"
              />
            ) : (
              <div className="mx-auto max-w-md bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3 text-left">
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

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={parsing}
                onClick={() => handleParseFile(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer disabled:opacity-50"
              >
                {parsing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                <span>
                  {parsing
                    ? 'AI đang đọc & tách câu hỏi...'
                    : questions.length > 0
                      ? 'Trích xuất thay thế bộ câu hỏi'
                      : 'Đọc file & Tách câu hỏi bằng AI'}
                </span>
              </button>

              {questions.length > 0 && (
                <button
                  type="button"
                  disabled={parsing}
                  onClick={() => handleParseFile(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nối thêm vào bộ câu hỏi hiện tại</span>
                </button>
              )}

              <button
                type="button"
                disabled={parsing}
                onClick={() => setPreparedFile(null)}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
              >
                Đổi file khác
              </button>
            </div>
          </div>
        ) : (
          <div className="py-2 space-y-2.5">
            <div className="flex items-center justify-center gap-2 text-sky-600">
              <FileText className="w-6 h-6" />
              <FileImage className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">
                Kéo thả đề Word (.docx), PDF (.pdf), TXT hoặc ảnh đề thi của cô vào đây
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Hỗ trợ file tối đa 15MB · Có thể tải thêm trang 2, trang 3 để nối vào cùng 1 đề thi
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-sky-600" />
                <span>Chọn file DOCX / PDF / Ảnh</span>
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-600" />
                <span>Chụp ảnh đề giấy</span>
              </button>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TEACHER_FILE_ATTR}
          className="hidden"
          onChange={(e) => {
            handleChooseFile(e.target.files?.[0]);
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
            handleChooseFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Parsed Questions Preview & Quick Editor */}
      {questions.length > 0 && (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">
                Danh sách câu hỏi đã trích xuất ({questions.length} câu · {mcqCount} trắc nghiệm, {fillCount} điền đáp án)
              </p>
              {sourceFileNames.length > 0 && (
                <p className="text-[11px] text-slate-500">
                  Nguồn file: <span className="font-medium text-slate-700">{sourceFileNames.join(', ')}</span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddManualQuestion}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-sky-800 bg-sky-100 hover:bg-sky-200 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm câu thủ công</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeQuestions([]);
                  onChangeSourceFileNames([]);
                  setEditingIndex(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tất cả</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {questions.map((q, idx) => {
              const isEditing = editingIndex === idx;
              return (
                <div key={q.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-sky-800">Câu {idx + 1}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {q.type === 'mcq' ? 'Trắc nghiệm' : 'Điền đáp án / Tự luận'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            q.level === 'advanced'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {q.level === 'advanced' ? 'Nâng cao' : 'Cơ bản'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-900 font-medium whitespace-pre-line leading-relaxed">
                        {q.prompt}
                      </p>
                      {q.type === 'mcq' && q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
                          {q.options.map((opt, oIdx) => {
                            const isAns = opt === q.answer;
                            const letter = String.fromCharCode(65 + oIdx);
                            return (
                              <div
                                key={`${q.id}-opt-${oIdx}`}
                                className={`text-[11px] px-2 py-1 rounded-lg border ${
                                  isAns
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                                    : 'bg-slate-50 border-slate-200 text-slate-600'
                                }`}
                              >
                                {letter}. {opt} {isAns ? '✓' : ''}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {q.type !== 'mcq' && (
                        <p className="text-[11px] text-emerald-800 font-semibold">
                          Đáp án đúng: <span className="font-mono bg-emerald-50 px-1.5 py-0.5 rounded">{q.answer || '(Chưa nhập)'}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingIndex(isEditing ? null : idx)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg cursor-pointer"
                      >
                        {isEditing ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Thu gọn</span>
                          </>
                        ) : (
                          <>
                            <Pencil className="w-3 h-3" />
                            <span>Sửa</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Xóa câu hỏi này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Inline Editor */}
                  {isEditing && (
                    <div className="mt-2 p-3 bg-sky-50/60 border border-sky-200 rounded-xl space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Dạng câu hỏi
                          </label>
                          <select
                            value={q.type === 'mcq' ? 'mcq' : 'fill'}
                            onChange={(e) =>
                              handleChangeQuestionType(idx, e.target.value as 'mcq' | 'fill')
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                          >
                            <option value="mcq">Trắc nghiệm (A, B, C, D)</option>
                            <option value="fill">Điền đáp án / Tự luận ngắn</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Mức độ
                          </label>
                          <select
                            value={q.level}
                            onChange={(e) =>
                              handleUpdateQuestion(idx, {
                                level: e.target.value as 'basic' | 'advanced',
                                cognitiveLevel: e.target.value === 'advanced' ? 3 : 2,
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                          >
                            <option value="basic">Cơ bản</option>
                            <option value="advanced">Nâng cao</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Nội dung câu hỏi
                        </label>
                        <textarea
                          rows={2}
                          value={q.prompt}
                          onChange={(e) => handleUpdateQuestion(idx, { prompt: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                        />
                      </div>

                      {q.type === 'mcq' && q.options ? (
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Các lựa chọn (Bấm nút ✓ để chọn đáp án đúng)
                          </label>
                          {q.options.map((opt, oIdx) => {
                            const isAns = opt === q.answer;
                            return (
                              <div key={`${q.id}-edit-opt-${oIdx}`} className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuestion(idx, { answer: opt })}
                                  className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                                    isAns
                                      ? 'bg-emerald-600 text-white border-emerald-700'
                                      : 'bg-white text-slate-400 border-slate-300 hover:border-emerald-400'
                                  }`}
                                  title="Đặt làm đáp án đúng"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => handleUpdateOption(idx, oIdx, e.target.value)}
                                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Đáp án đúng chuẩn (để hệ thống tự chấm)
                          </label>
                          <input
                            type="text"
                            value={q.answer}
                            onChange={(e) => handleUpdateQuestion(idx, { answer: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Gợi ý cho học sinh
                          </label>
                          <input
                            type="text"
                            value={q.hint}
                            onChange={(e) => handleUpdateQuestion(idx, { hint: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Giải thích đáp án
                          </label>
                          <input
                            type="text"
                            value={q.explanation}
                            onChange={(e) => handleUpdateQuestion(idx, { explanation: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingIndex(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
                        >
                          <ChevronDown className="w-3.5 h-3.5 rotate-180" />
                          <span>Xong câu {idx + 1}</span>
                        </button>
                      </div>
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
