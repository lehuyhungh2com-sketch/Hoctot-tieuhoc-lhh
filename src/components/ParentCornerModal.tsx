import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Check,
  Download,
  Edit3,
  ExternalLink,
  Lock,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
  UserCog,
  X,
} from 'lucide-react';
import { AppBackupData, AttemptRecord, Question, ScannedWorksheet, StudentProfile, Subject } from '../types';
import { buildBackupPayload, parseAndValidateBackup } from '../utils/storage';
import {
  createPrintableBlobUrl,
  sanitizePrintFileName,
  triggerSafePrint,
} from '../utils/printHelpers';

function getSubjectLabel(subject: Subject): string {
  if (subject === 'vietnamese') return 'Tiếng Việt';
  if (subject === 'english') return 'Tiếng Anh';
  return 'Toán';
}

interface ParentCornerModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  completedIds: string[];
  attempts: AttemptRecord[];
  worksheets: ScannedWorksheet[];
  showExpertLabels: boolean;
  onUpdateExpertLabels: (val: boolean) => void;
  onUpdateProfile: (next: Partial<StudentProfile>) => void;
  onRenameWorksheet: (id: string, newTitle: string) => void;
  onDeleteWorksheet: (id: string) => void;
  onImportBackup: (data: AppBackupData) => void;
  onOpenPrint: (title: string, subtitle: string, questions: Question[]) => void;
}

function makeChallenge() {
  const a = 6 + Math.floor(Math.random() * 4); // 6..9
  const b = 4 + Math.floor(Math.random() * 6); // 4..9
  return { a, b };
}

export const ParentCornerModal: React.FC<ParentCornerModalProps> = ({
  isOpen,
  onClose,
  profile,
  completedIds,
  attempts,
  worksheets,
  showExpertLabels,
  onUpdateExpertLabels,
  onUpdateProfile,
  onRenameWorksheet,
  onDeleteWorksheet,
  onImportBackup,
  onOpenPrint,
}) => {
  const [challenge, setChallenge] = useState(makeChallenge);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const [parentTab, setParentTab] = useState<'overview' | 'weekly_report' | 'settings'>('overview');
  const [studentNameDraft, setStudentNameDraft] = useState(profile.studentName);
  const [schoolNameDraft, setSchoolNameDraft] = useState(profile.schoolName);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const [editingWsId, setEditingWsId] = useState<string | null>(null);
  const [wsTitleDraft, setWsTitleDraft] = useState('');
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);
  const weeklyReportPrintRef = useRef<HTMLDivElement | null>(null);
  const [reportPrintBlocked, setReportPrintBlocked] = useState(false);
  const [reportPrintableUrl, setReportPrintableUrl] = useState<string | null>(null);

  const topicStats = useMemo(() => {
    const map = new Map<string, { subject: Subject; topic: string; total: number; correct: number }>();
    for (const att of attempts) {
      const key = `${att.subject}::${att.topic}`;
      const cur = map.get(key) || { subject: att.subject, topic: att.topic, total: 0, correct: 0 };
      cur.total += 1;
      if (att.isCorrect) cur.correct += 1;
      map.set(key, cur);
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        accuracy: Math.round((item.correct / Math.max(1, item.total)) * 100),
      }))
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [attempts]);

  const recentMistakes = useMemo(
    () => attempts.filter((a) => !a.isCorrect).slice(0, 8),
    [attempts]
  );

  const reportTitle = `Báo cáo học tập tuần - ${profile.studentName}`;

  useEffect(() => {
    if (!isOpen || !unlocked || parentTab !== 'weekly_report') {
      setReportPrintableUrl(null);
      setReportPrintBlocked(false);
      return;
    }
    let active = true;
    let createdUrl: string | null = null;
    const timer = window.setTimeout(() => {
      if (!active || !weeklyReportPrintRef.current) return;
      createdUrl = createPrintableBlobUrl(reportTitle, weeklyReportPrintRef.current);
      setReportPrintableUrl(createdUrl);
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [isOpen, unlocked, parentTab, reportTitle, profile.stars, profile.streakDays, attempts.length, worksheets.length]);

  if (!isOpen) return null;

  const handleClose = () => {
    setUnlocked(false);
    setGateInput('');
    setGateError('');
    setBackupNotice(null);
    setReportPrintBlocked(false);
    onClose();
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(gateInput.trim()) === challenge.a * challenge.b) {
      setUnlocked(true);
      setGateError('');
      setStudentNameDraft(profile.studentName);
      setSchoolNameDraft(profile.schoolName);
    } else {
      setGateError('Phép tính chưa đúng. Vui lòng thử lại!');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      studentName: studentNameDraft.trim() || profile.studentName,
      schoolName: schoolNameDraft.trim() || profile.schoolName,
    });
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 2500);
  };

  const handleExportJson = () => {
    const payload = buildBackupPayload(profile, completedIds, attempts, worksheets);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hoctot4-saoluu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ type: 'ok', text: 'Đã xuất file sao lưu JSON thành công!' });
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseAndValidateBackup(text);
      onImportBackup(parsed);
      setStudentNameDraft(parsed.profile.studentName);
      setSchoolNameDraft(parsed.profile.schoolName);
      setBackupNotice({
        type: 'ok',
        text: `Đã khôi phục dữ liệu của ${parsed.profile.studentName} (${parsed.worksheets.length} phiếu, ${parsed.attempts.length} lượt làm bài).`,
      });
    } catch (err) {
      setBackupNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'File JSON không hợp lệ.',
      });
    }
  };

  const reportFileName = sanitizePrintFileName(reportTitle);

  return (
    <>
      <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <UserCog className="w-5 h-5 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">Góc Phụ Huynh & Giáo Viên</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200/70 cursor-pointer"
            aria-label="Đóng Góc Phụ Huynh"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="max-w-md mx-auto py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6 text-sky-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Xác nhận dành cho Phụ huynh / Cô giáo</h3>
              <p className="text-sm text-slate-600">
                Vui lòng giải phép tính nhân dưới đây để mở khóa phần thống kê, chỉnh sửa hồ sơ và sao lưu dữ liệu:
              </p>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl inline-flex items-center gap-3">
                <span className="text-2xl font-bold text-slate-900 font-math">
                  {challenge.a} × {challenge.b} =
                </span>
                <input
                  type="number"
                  autoFocus
                  value={gateInput}
                  onChange={(e) => setGateInput(e.target.value)}
                  placeholder="?"
                  className="w-24 px-3 py-2 text-xl font-bold text-center bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none font-math"
                />
                <button
                  type="button"
                  onClick={() => {
                    setChallenge(makeChallenge());
                    setGateInput('');
                    setGateError('');
                  }}
                  className="p-2 text-slate-500 hover:text-slate-800 cursor-pointer"
                  title="Đổi phép tính khác"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {gateError && <p className="text-sm font-medium text-rose-600">{gateError}</p>}

              <div>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
                >
                  Mở khóa Góc Phụ Huynh
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Sub-tab Navigation */}
              <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
                {[
                  { id: 'overview' as const, label: '📊 Thống kê & Chuyên đề' },
                  { id: 'weekly_report' as const, label: '📝 Báo cáo tuần (Weekly Report)' },
                  { id: 'settings' as const, label: '⚙️ Cài đặt & Sao lưu' },
                ].map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => setParentTab(tb.id)}
                    className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      parentTab === tb.id
                        ? 'bg-white text-sky-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tb.label}
                  </button>
                ))}
              </div>

              {parentTab === 'overview' && (
                <div className="space-y-6">
                  {/* Topic Accuracy & Weak Areas */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="border border-slate-200 rounded-2xl p-5">
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
                        <BarChart3 className="w-4 h-4 text-sky-600" />
                        Tỷ lệ làm đúng theo chuyên đề
                      </h3>
                      {topicStats.length === 0 ? (
                        <p className="text-sm text-slate-500 py-4">Con chưa có lượt nộp bài nào.</p>
                      ) : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                          {topicStats.map((st) => (
                            <div key={`${st.subject}-${st.topic}`} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-800 truncate max-w-[70%]">
                                  {getSubjectLabel(st.subject)} · {st.topic}
                                </span>
                                <span className="font-math font-bold text-slate-700">
                                  {st.correct}/{st.total} ({st.accuracy}%)
                                </span>
                              </div>
                              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    st.accuracy >= 80 ? 'bg-emerald-500' : st.accuracy >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${st.accuracy}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="border border-slate-200 rounded-2xl p-5">
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Dạng bài con cần ôn lại gần đây
                      </h3>
                      {recentMistakes.length === 0 ? (
                        <p className="text-sm text-slate-500 py-4">Chưa ghi nhận câu làm sai nào. Tuyệt vời!</p>
                      ) : (
                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {recentMistakes.map((m) => (
                            <div key={m.id} className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl text-xs space-y-1">
                              <p className="font-semibold text-slate-900 line-clamp-2">{m.prompt}</p>
                              <p className="text-slate-600">
                                Chuyên đề: {m.topic} · Con trả lời: <span className="text-rose-700 font-semibold">{m.studentAnswer}</span> · Đúng:{' '}
                                <span className="text-emerald-700 font-semibold">{m.expectedAnswer}</span>
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Saved Worksheets Management */}
                  <div className="border border-slate-200 rounded-2xl p-5">
                    <h3 className="text-base font-bold text-slate-900 mb-3">
                      Quản lý Kho phiếu đã lưu ({worksheets.length})
                    </h3>
                    {worksheets.length === 0 ? (
                      <p className="text-sm text-slate-500">Chưa có phiếu bài tập nào được quét hoặc lưu.</p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {worksheets.map((ws) => (
                          <div key={ws.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex-1 min-w-[200px]">
                              {editingWsId === ws.id ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={wsTitleDraft}
                                    onChange={(e) => setWsTitleDraft(e.target.value)}
                                    className="flex-1 px-3 py-1.5 text-sm border border-sky-400 rounded-lg focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (wsTitleDraft.trim()) {
                                        onRenameWorksheet(ws.id, wsTitleDraft.trim());
                                      }
                                      setEditingWsId(null);
                                    }}
                                    className="p-1.5 text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <p className="text-sm font-bold text-slate-900">{ws.title}</p>
                                  <p className="text-xs text-slate-500">
                                    {getSubjectLabel(ws.subject)} · {ws.questions.length} câu ·{' '}
                                    {new Date(ws.createdAt).toLocaleDateString('vi-VN')}
                                  </p>
                                </>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingWsId(ws.id);
                                  setWsTitleDraft(ws.title);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                Đổi tên
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleClose();
                                  onOpenPrint(
                                    ws.title,
                                    `${getSubjectLabel(ws.subject)} · Phiếu luyện tập`,
                                    ws.questions
                                  );
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 rounded-lg hover:bg-sky-100 cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                In
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteWorksheet(ws.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 rounded-lg hover:bg-rose-100 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Xóa
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {parentTab === 'weekly_report' && (
                <div className="space-y-4">
                  {reportPrintBlocked && (
                    <div className="px-4 py-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-950 leading-relaxed">
                          <p className="font-bold">
                            Trình duyệt hoặc khung xem trước đang chặn lệnh in trực tiếp.
                          </p>
                          <p className="text-amber-900/90 mt-0.5">
                            Bố/mẹ bấm <strong>&ldquo;Mở tab ngoài để in&rdquo;</strong> hoặc{' '}
                            <strong>&ldquo;Tải báo cáo (.html)&rdquo;</strong> để in hoặc lưu PDF nhé!
                          </p>
                        </div>
                      </div>
                      {reportPrintableUrl && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <a
                            href={reportPrintableUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Mở tab ngoài để in</span>
                          </a>
                          <a
                            href={reportPrintableUrl}
                            download={reportFileName}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-950 bg-white border border-amber-300 hover:bg-amber-100 rounded-xl whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Tải báo cáo (.html)</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-6 bg-slate-50 border border-slate-200 rounded-3xl p-6 md:p-8">
                    {/* Weekly Report Card Header */}
                    <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold text-sky-700 uppercase tracking-wider">Học Tốt 4 · Báo cáo học tập định kỳ</p>
                        <h3 className="text-xl font-bold text-slate-900 mt-0.5">Phiếu Nhận Xét &amp; Tiến Độ Hàng Tuần</h3>
                        <p className="text-xs text-slate-600 mt-1">
                          Học sinh: <strong className="text-slate-900">{profile.studentName}</strong> ({profile.schoolName})
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setReportPrintBlocked(false);
                            triggerSafePrint(() => setReportPrintBlocked(true));
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          In báo cáo tuần
                        </button>
                        {reportPrintableUrl && (
                          <a
                            href={reportPrintableUrl}
                            download={reportFileName}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100"
                          >
                            <Download className="w-3.5 h-3.5 text-sky-600" />
                            <span>Tải bản in</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Summary Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
                        <span className="text-xs text-slate-500 font-medium">Tổng lượt làm bài</span>
                        <p className="text-xl font-bold text-slate-900 font-math">{attempts.length} lượt</p>
                      </div>
                      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
                        <span className="text-xs text-amber-700 font-medium">Sao vàng tích lũy</span>
                        <p className="text-xl font-bold text-amber-950 font-math">{profile.stars} ⭐</p>
                      </div>
                      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
                        <span className="text-xs text-emerald-700 font-medium">Chuỗi ngày học</span>
                        <p className="text-xl font-bold text-emerald-950 font-math">{profile.streakDays} ngày 🔥</p>
                      </div>
                      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
                        <span className="text-xs text-indigo-700 font-medium">Phiếu bài tập đã quét</span>
                        <p className="text-xl font-bold text-indigo-950 font-math">{worksheets.length} phiếu</p>
                      </div>
                    </div>

                    {/* Subject Breakdown & Evaluation */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                      <h4 className="text-sm font-bold text-slate-900">Đánh giá chung của Thầy/Cô AI:</h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        Học sinh <strong>{profile.studentName}</strong> đã thể hiện tinh thần học tập tích cực, duy trì chuỗi {profile.streakDays} ngày chăm chỉ. Em nắm vững kiến thức cơ bản các bài học trong tuần, hoàn thành tốt các dạng bài trắc nghiệm và đặt tính. Phụ huynh nên tiếp tục khích lệ em ôn tập thêm các bài tập nâng cao tư duy để đạt kết quả xuất sắc nhất trong các kỳ thi sắp tới.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {parentTab === 'settings' && (
                <div className="space-y-6">
                  {/* 1. Edit Profile + Expert Mode Toggle */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <form onSubmit={handleSaveProfile} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <h3 className="text-base font-bold text-slate-900">Thông tin học sinh</h3>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên học sinh</label>
                        <input
                          type="text"
                          value={studentNameDraft}
                          onChange={(e) => setStudentNameDraft(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Tên trường học</label>
                        <textarea
                          rows={2}
                          value={schoolNameDraft}
                          onChange={(e) => setSchoolNameDraft(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
                        >
                          Lưu thông tin
                        </button>
                        {profileSavedNotice && (
                          <span className="text-xs font-semibold text-emerald-700">Đã lưu thay đổi!</span>
                        )}
                      </div>
                    </form>

                    {/* Expert Mode Toggle for Teachers / Parents */}
                    <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <h3 className="text-base font-bold text-slate-900">Cài đặt giao diện &amp; Chuyên môn</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Mặc định giao diện được tối ưu đơn giản, sinh động cho học sinh tiểu học. Bật tính năng này nếu quý phụ huynh hoặc giáo viên muốn hiển thị các nhãn chuyên môn (Thông tư 27, mức độ nhận thức).
                      </p>
                      <label className="flex items-center gap-3 pt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showExpertLabels}
                          onChange={(e) => onUpdateExpertLabels(e.target.checked)}
                          className="w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500 cursor-pointer"
                        />
                        <span className="text-xs font-bold text-slate-800">
                          Hiển thị nhãn Chuyên môn &amp; Thông tư 27 trên giao diện học sinh
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Backup & Restore JSON */}
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <h3 className="text-base font-bold text-slate-900">Sao lưu & Chuyển đổi thiết bị (JSON)</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Dữ liệu được lưu cục bộ trên trình duyệt này. Xuất file JSON để chuyển sang máy của bố, mẹ, cô giáo hoặc laptop khác.
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Xuất file sao lưu JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => importRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-sky-600" />
                        Nhập file sao lưu JSON
                      </button>
                      <input
                        ref={importRef}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={(e) => handleImportFile(e.target.files?.[0])}
                      />
                    </div>
                    {backupNotice && (
                      <p
                        className={`text-xs font-medium ${
                          backupNotice.type === 'ok' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {backupNotice.text}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Print-only copy of Weekly Report so native window.print() does not print blank */}
      {unlocked && parentTab === 'weekly_report' && (
        <div ref={weeklyReportPrintRef} className="print-only bg-white text-black p-6 space-y-6">
          <div className="border-b-2 border-slate-800 pb-4">
            <p className="text-xs font-bold text-sky-700 uppercase tracking-wider">
              Học Tốt 4 · Báo cáo học tập định kỳ
            </p>
            <h1 className="text-xl font-bold text-slate-950 mt-1">
              Phiếu Nhận Xét &amp; Tiến Độ Hàng Tuần
            </h1>
            <p className="text-xs text-slate-700 mt-1">
              Học sinh: <strong>{profile.studentName}</strong> ({profile.schoolName})
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-slate-300">
              <span className="text-xs text-slate-600 block">Tổng lượt làm bài</span>
              <strong className="text-lg text-slate-950">{attempts.length} lượt</strong>
            </div>
            <div className="p-3 rounded-xl border border-slate-300">
              <span className="text-xs text-slate-600 block">Sao vàng tích lũy</span>
              <strong className="text-lg text-slate-950">{profile.stars} ⭐</strong>
            </div>
            <div className="p-3 rounded-xl border border-slate-300">
              <span className="text-xs text-slate-600 block">Chuỗi ngày học</span>
              <strong className="text-lg text-slate-950">{profile.streakDays} ngày 🔥</strong>
            </div>
            <div className="p-3 rounded-xl border border-slate-300">
              <span className="text-xs text-slate-600 block">Phiếu đã quét</span>
              <strong className="text-lg text-slate-950">{worksheets.length} phiếu</strong>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-slate-300 space-y-2">
            <h2 className="text-sm font-bold text-slate-950">Đánh giá chung:</h2>
            <p className="text-sm text-slate-800 leading-relaxed">
              Học sinh <strong>{profile.studentName}</strong> đã thể hiện tinh thần học tập tích cực,
              duy trì chuỗi {profile.streakDays} ngày chăm chỉ. Em nắm vững kiến thức cơ bản các bài
              học trong tuần, hoàn thành tốt các dạng bài trắc nghiệm và đặt tính. Phụ huynh nên tiếp
              tục khích lệ em ôn tập thêm các bài tập nâng cao tư duy để đạt kết quả xuất sắc nhất
              trong các kỳ thi sắp tới.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-300 text-center text-[11px] text-slate-500">
            Báo cáo từ phần mềm <strong>Học Tốt 4</strong> · Bản quyền tác giả: Lê Huy Hùng – GV Trường THCS Lê Hữu Lập
          </div>
        </div>
      )}
    </>
  );
};

