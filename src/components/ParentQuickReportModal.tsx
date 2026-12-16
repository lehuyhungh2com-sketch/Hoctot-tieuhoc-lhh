import React, { useMemo, useState } from 'react';
import { Check, Copy, FileText, X } from 'lucide-react';
import { ContestSubmissionRecord, UserAccount } from '../types';
import { formatDateVN } from '../utils/authHelpers';

interface ParentQuickReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: UserAccount | null;
  teacherName: string;
  submissions: ContestSubmissionRecord[];
}

export const ParentQuickReportModal: React.FC<ParentQuickReportModalProps> = ({
  isOpen,
  onClose,
  student,
  teacherName,
  submissions,
}) => {
  const [teacherNote, setTeacherNote] = useState('');
  const [copied, setCopied] = useState(false);

  const studentSubs = useMemo(() => {
    if (!student) return [];
    return submissions
      .filter((s) => s.userId === student.uid)
      .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
  }, [student, submissions]);

  const stats = useMemo(() => {
    const totalAttempts = student?.totalAttempts || 0;
    const correctAttempts = student?.correctAttempts || 0;
    const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
    const avgScore10 =
      studentSubs.length > 0
        ? (
            studentSubs.reduce((sum, s) => sum + (s.score / Math.max(1, s.total)) * 10, 0) /
            studentSubs.length
          ).toFixed(1)
        : null;

    return { totalAttempts, correctAttempts, accuracy, avgScore10 };
  }, [student, studentSubs]);

  const defaultMessage = useMemo(() => {
    if (!student) return '';
    const todayVN = formatDateVN(new Date().toISOString().slice(0, 10));
    const recentExamsText =
      studentSubs.length > 0
        ? studentSubs
            .slice(0, 4)
            .map((s) => {
              const s10 = ((s.score / Math.max(1, s.total)) * 10).toFixed(1);
              return `  • ${s.contestTitle || 'Bài kiểm tra'}: ${s.score}/${s.total} câu (${s10}/10 điểm)`;
            })
            .join('\n')
        : '  • Chưa nộp bài kiểm tra/kỳ thi nào trong tuần này.';

    const autoAdvice =
      stats.accuracy >= 85 && stats.totalAttempts >= 5
        ? 'Con nắm bài rất chắc, làm bài cẩn thận và tiến bộ đều. Gia đình tiếp tục động viên con giữ vững phong độ nhé!'
        : stats.totalAttempts > 0
          ? 'Con đã tích cực luyện tập. Gia đình nhắc con mở mục "Sổ tay ôn lỗi sai" để làm lại các câu còn nhầm cho thật vững kiến thức nhé!'
          : 'Tuần này con chưa làm nhiều bài trên phần mềm. Gia đình nhắc con dành 15 phút mỗi tối vào ôn tập Toán, Tiếng Việt, Tiếng Anh nhé!';

    return [
      `📋 PHIẾU BÁO CÁO HỌC TẬP TUẦN (${todayVN})`,
      `👧👦 Học sinh: ${student.name}${student.className ? ` — ${student.className}` : ''}`,
      `🏫 Trường: ${student.schoolName || 'Tiểu học'}`,
      ``,
      `📊 Kết quả tích lũy trên phần mềm Học Tốt 4:`,
      `• Điểm thi đua: ${student.competitionPoints || 0} điểm | Sao vàng: ${student.stars || 0} ⭐`,
      `• Số lượt luyện tập: ${stats.totalAttempts} câu (Đúng ${stats.accuracy}%)`,
      `• Kỳ thi đã hoàn thành: ${studentSubs.length} bài${stats.avgScore10 ? ` (Điểm TB: ${stats.avgScore10}/10)` : ''}`,
      ``,
      `📝 Kết quả các bài kiểm tra gần đây:`,
      recentExamsText,
      ``,
      `💬 Nhận xét của thầy/cô ${teacherName}:`,
      teacherNote.trim() || autoAdvice,
    ].join('\n');
  }, [student, studentSubs, stats, teacherName, teacherNote]);

  if (!isOpen || !student) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(defaultMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = defaultMessage;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-sky-700 text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-200" />
              <span>Phiếu Báo Cáo Tuần Gửi Phụ Huynh</span>
            </h2>
            <p className="text-xs text-sky-100 mt-0.5">
              {student.name} {student.className ? `· ${student.className}` : ''} · Sao chép gửi nhanh qua Zalo phụ huynh
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-center">
              <div className="text-xs text-sky-800">Điểm thi đua</div>
              <div className="text-lg font-bold text-sky-950 font-mono tabular-nums mt-0.5">
                {student.competitionPoints || 0}
              </div>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center">
              <div className="text-xs text-amber-800">Tỷ lệ làm đúng</div>
              <div className="text-lg font-bold text-amber-950 font-mono tabular-nums mt-0.5">
                {stats.accuracy}%
              </div>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <div className="text-xs text-emerald-800">Điểm TB kỳ thi</div>
              <div className="text-lg font-bold text-emerald-950 font-mono tabular-nums mt-0.5">
                {stats.avgScore10 ? `${stats.avgScore10}/10` : '—'}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Lời nhận xét riêng của thầy/cô (để trống sẽ tự điền nhận xét gợi ý):
            </label>
            <input
              type="text"
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
              placeholder="VD: Tuần này con rất tiến bộ môn Toán, chú ý ôn thêm phần phân số..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Nội dung tin nhắn báo cáo sẵn sàng gửi Zalo Phụ huynh:
            </label>
            <textarea
              readOnly
              rows={11}
              value={defaultMessage}
              className="w-full p-3.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 leading-relaxed font-sans focus:outline-none"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Đã sao chép báo cáo!' : 'Sao chép gửi Zalo Phụ huynh'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
