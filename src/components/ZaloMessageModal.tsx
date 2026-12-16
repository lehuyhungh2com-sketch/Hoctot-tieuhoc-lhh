import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, MessageSquareShare, Users, X } from 'lucide-react';
import { ContestItem, ContestSubmissionRecord, UserAccount } from '../types';
import {
  getAnswerReviewModeShortLabel,
  getAssignTargetSummary,
  getSubjectDisplayName,
} from '../utils/contestHelpers';
import { formatDateVN } from '../utils/authHelpers';

export type ZaloTemplateMode = 'announce' | 'remind_missing';

interface ZaloMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  contest: ContestItem | null;
  initialMode?: ZaloTemplateMode;
  assignedStudents?: UserAccount[];
  submissions?: ContestSubmissionRecord[];
}

export const ZaloMessageModal: React.FC<ZaloMessageModalProps> = ({
  isOpen,
  onClose,
  contest,
  initialMode = 'announce',
  assignedStudents = [],
  submissions = [],
}) => {
  const [mode, setMode] = useState<ZaloTemplateMode>(initialMode);
  const [includeLoginGuide, setIncludeLoginGuide] = useState(true);
  const [includeMissingNames, setIncludeMissingNames] = useState(true);
  const [teacherNote, setTeacherNote] = useState(
    'Phụ huynh nhắc con tự giác suy nghĩ làm bài, không xem trước đáp án để rèn tư duy nhé!'
  );
  const [customText, setCustomText] = useState('');
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, contest?.id, isOpen]);

  const submissionStats = useMemo(() => {
    if (!contest) return { submittedCount: 0, missingStudents: [] as UserAccount[] };
    const submittedUserIds = new Set(
      submissions.filter((s) => s.contestId === contest.id).map((s) => s.userId)
    );
    const missingStudents = assignedStudents.filter((st) => !submittedUserIds.has(st.uid));
    return {
      submittedCount: submittedUserIds.size,
      missingStudents,
    };
  }, [contest, assignedStudents, submissions]);

  const generatedMessage = useMemo(() => {
    if (!contest) return '';
    const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const subjectName = getSubjectDisplayName(contest.subject);
    const targetText = getAssignTargetSummary(contest);
    const dueStr = formatDateVN(contest.endDate);
    const reviewLabel = getAnswerReviewModeShortLabel(contest.answerReviewMode);

    if (mode === 'remind_missing') {
      const missingCount = submissionStats.missingStudents.length;
      const lines = [
        `⏰ NHẮC NHỞ HOÀN THÀNH BÀI TẬP — HỌC TỐT LỚP 4`,
        ``,
        `Kính gửi Quý Phụ huynh ${targetText},`,
        `Cô xin nhắc lại bài tập/kỳ thi đang mở:`,
        `📌 Bài: ${contest.title}`,
        `📚 Môn: ${subjectName} (${contest.questions.length} câu · ${contest.durationMinutes || 20} phút)`,
        `📅 Hạn nộp: ${dueStr}`,
        `✅ Hiện đã có ${submissionStats.submittedCount} em hoàn thành bài.`,
      ];

      if (assignedStudents.length > 0) {
        if (missingCount === 0) {
          lines.push(`🎉 Chúc mừng cả lớp! 100% học sinh trong danh sách đã nộp bài đầy đủ.`);
        } else {
          lines.push(`⏳ Còn ${missingCount} em chưa nộp bài.`);
          if (includeMissingNames) {
            lines.push(
              `Danh sách các em chưa hoàn thành:`,
              ...submissionStats.missingStudents.map((st, idx) => `  ${idx + 1}. ${st.name}`)
            );
          }
        }
      }

      if (teacherNote.trim()) {
        lines.push(``, `💬 Lời nhắn của cô: ${teacherNote.trim()}`);
      }
      if (appUrl) {
        lines.push(``, `🔗 Link vào làm bài: ${appUrl}`);
      }
      lines.push(`Trân trọng cảm ơn Quý Phụ huynh đã phối hợp cùng cô giáo! 🌷`);
      return lines.join('\n');
    }

    // Default: Announce new assignment
    const lines = [
      `📢 THÔNG BÁO GIAO BÀI TẬP / KỲ THI — HỌC TỐT LỚP 4`,
      ``,
      `Kính gửi Quý Phụ huynh và các em học sinh,`,
      `Cô vừa giao bài tập mới trên phần mềm Học Tốt 4:`,
      ``,
      `📌 Tên bài: ${contest.title}`,
      `📚 Môn học: ${subjectName}`,
      contest.scopeLabel ? `🎯 Phạm vi: ${contest.scopeLabel}` : '',
      `📝 Nội dung: ${contest.questions.length} câu hỏi · Thời gian ${contest.durationMinutes || 20} phút`,
      `👥 Đối tượng: ${targetText}`,
      `📅 Hạn hoàn thành: ${dueStr}`,
      `🛡️ Chế độ chấm: ${reviewLabel}`,
    ].filter(Boolean);

    if (teacherNote.trim()) {
      lines.push(``, `💬 Dặn dò của cô: ${teacherNote.trim()}`);
    }

    if (appUrl) {
      lines.push(``, `🔗 Link vào làm bài: ${appUrl}`);
    }

    if (includeLoginGuide) {
      lines.push(
        `👉 Cách vào làm bài: Đăng nhập bằng Tên đăng nhập cô đã cấp → Bấm thông báo màu vàng "Vào làm ngay" (hoặc mục "Bài cô giao").`
      );
    }

    lines.push(``, `Chúc các con làm bài thật tốt và giành nhiều Sao vàng! 🌟`);
    return lines.join('\n');
  }, [
    contest,
    mode,
    includeLoginGuide,
    includeMissingNames,
    teacherNote,
    submissionStats,
    assignedStudents.length,
  ]);

  useEffect(() => {
    setCustomText(generatedMessage);
    setCopied(false);
  }, [generatedMessage]);

  if (!isOpen || !contest) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(customText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.select();
        try {
          document.execCommand('copy');
          setCopied(true);
          setTimeout(() => setCopied(false), 3000);
        } catch {
          // User can press Ctrl+C manually since text is selected
        }
      }
    }
  };

  return (
    <div className="no-print fixed inset-0 z-[60] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-sky-700 px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <MessageSquareShare className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold truncate">
                Tạo Tin Nhắn Gửi Nhóm Zalo Phụ Huynh
              </h3>
              <p className="text-[11px] text-sky-100 truncate">{contest.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('announce')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              mode === 'announce'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-sky-300'
            }`}
          >
            📢 Thông báo giao bài mới
          </button>
          <button
            type="button"
            onClick={() => setMode('remind_missing')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
              mode === 'remind_missing'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>
              ⏰ Nhắc các em chưa nộp ({submissionStats.missingStudents.length})
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Quick Options */}
          <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Lời dặn thêm của thầy/cô (tùy chọn):
              </label>
              <input
                type="text"
                value={teacherNote}
                onChange={(e) => setTeacherNote(e.target.value)}
                placeholder="VD: Các con hoàn thành trước 20h tối nay nhé!"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
              />
            </div>

            {mode === 'announce' ? (
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLoginGuide}
                  onChange={(e) => setIncludeLoginGuide(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600"
                />
                <span>Kèm hướng dẫn đăng nhập &amp; vào làm bài cho phụ huynh</span>
              </label>
            ) : (
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMissingNames}
                  onChange={(e) => setIncludeMissingNames(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600"
                />
                <span>
                  Liệt kê tên {submissionStats.missingStudents.length} học sinh chưa nộp trong tin nhắn (bỏ tích nếu chỉ muốn báo số lượng)
                </span>
              </label>
            )}
          </div>

          {/* Editable Preview */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Nội dung tin nhắn (Thầy/cô có thể chỉnh sửa trực tiếp trước khi sao chép):
            </label>
            <textarea
              ref={textareaRef}
              rows={11}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full p-3.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-2xl text-slate-800 leading-relaxed focus:border-sky-600 focus:outline-none font-sans"
            />
          </div>

          {copied && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Đã sao chép tin nhắn! Thầy/cô mở nhóm Zalo lớp và bấm Dán (Ctrl+V / Dán) để gửi ngay nhé.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Đã sao chép xong!' : 'Sao chép tin nhắn gửi Zalo'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
