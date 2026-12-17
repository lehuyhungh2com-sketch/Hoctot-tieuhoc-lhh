import React, { useState } from 'react';
import { Bell, Calendar, CheckCircle2, Clock, Play, Sparkles, X } from 'lucide-react';
import { ContestItem, ContestSubmissionRecord } from '../types';
import {
  getDeadlineBadgeInfo,
  getExamTypeShortLabel,
  getSubjectDisplayName,
} from '../utils/contestHelpers';
import { formatDateVN } from '../utils/authHelpers';

interface StudentAssignmentBannerProps {
  pendingContests: ContestItem[];
  onStartContest: (contest: ContestItem) => void;
  onOpenAllContests: () => void;
}

export const StudentAssignmentBanner: React.FC<StudentAssignmentBannerProps> = ({
  pendingContests,
  onStartContest,
  onOpenAllContests,
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || pendingContests.length === 0) return null;

  const previewList = pendingContests.slice(0, 3);

  return (
    <div className="no-print mb-6 bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 md:p-5 shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm md:text-base font-extrabold text-amber-950 flex items-center gap-1.5 flex-wrap">
              <span>Thầy/cô vừa giao cho con {pendingContests.length} bài tập / kỳ thi chưa làm!</span>
              <Sparkles className="w-4 h-4 text-amber-600" />
            </h2>
            <p className="text-xs text-amber-900/80 mt-0.5">
              Hoàn thành sớm để nhận thêm Sao vàng và ghi tên lên Bảng Xếp Hạng thi đua lớp nhé!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1.5 text-amber-700/70 hover:text-amber-950 hover:bg-amber-200/60 rounded-lg cursor-pointer shrink-0"
          title="Ẩn nhắc nhở tạm thời"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {previewList.map((contest) => {
          const due = getDeadlineBadgeInfo(contest.endDate);
          return (
            <div
              key={contest.id}
              className="bg-white border border-amber-200 rounded-xl p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-sky-100 text-sky-800">
                    {getSubjectDisplayName(contest.subject)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      due.expired
                        ? 'bg-slate-200 text-slate-600'
                        : due.urgent
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {due.label}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 line-clamp-2">{contest.title}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span>GV: {contest.teacherName}</span>
                  <span>·</span>
                  <span>{contest.questions.length} câu</span>
                  <span>·</span>
                  <span>Hạn: {formatDateVN(contest.endDate)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartContest(contest)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Vào làm ngay</span>
              </button>
            </div>
          );
        })}
      </div>

      {pendingContests.length > 3 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onOpenAllContests}
            className="text-xs font-bold text-amber-900 hover:underline cursor-pointer"
          >
            Xem tất cả {pendingContests.length} bài thầy/cô giao →
          </button>
        </div>
      )}
    </div>
  );
};

interface StudentNotificationBellProps {
  pendingContests: ContestItem[];
  completedContests: { contest: ContestItem; bestSubmission: ContestSubmissionRecord }[];
  onStartContest: (contest: ContestItem) => void;
  onOpenAllContests: () => void;
}

export const StudentNotificationBell: React.FC<StudentNotificationBellProps> = ({
  pendingContests,
  completedContests,
  onStartContest,
  onOpenAllContests,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          pendingContests.length > 0
            ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
        }`}
        title="Thông báo bài tập thầy/cô giao"
      >
        <Bell className={`w-4 h-4 ${pendingContests.length > 0 ? 'text-amber-600' : 'text-slate-500'}`} />
        <span className="hidden xl:inline">Nhắc bài</span>
        {pendingContests.length > 0 && (
          <span className="min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
            {pendingContests.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="px-4 py-3 bg-sky-700 text-white flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold">Thông báo bài tập giáo viên giao</p>
                <p className="text-[11px] text-sky-100">
                  {pendingContests.length > 0
                    ? `Con còn ${pendingContests.length} bài chưa hoàn thành`
                    : 'Tuyệt vời! Con đã hoàn thành tất cả bài được giao'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-white/80 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {pendingContests.length === 0 && completedContests.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-500">
                  Chưa có bài tập hoặc kỳ thi nào được giao cho lớp con.
                </p>
              ) : (
                <>
                  {pendingContests.map((contest) => {
                    const due = getDeadlineBadgeInfo(contest.endDate);
                    return (
                      <div key={contest.id} className="p-3.5 bg-amber-50/40 hover:bg-amber-50/80 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                            {getSubjectDisplayName(contest.subject)} · {getExamTypeShortLabel(contest.examType)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              due.urgent
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {due.label}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900">{contest.title}</p>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {contest.questions.length} câu · {contest.durationMinutes || 20}p
                            {contest.endDate && (
                              <>
                                {' · '}
                                <Calendar className="w-3 h-3 inline" /> {formatDateVN(contest.endDate)}
                              </>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onStartContest(contest);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer shrink-0"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            <span>Làm ngay</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {completedContests.slice(0, 5).map(({ contest, bestSubmission }) => {
                    const s10 = Math.round((bestSubmission.score / Math.max(1, bestSubmission.total)) * 100) / 10;
                    return (
                      <div key={contest.id} className="p-3.5 bg-white hover:bg-slate-50 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800 truncate">{contest.title}</span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {s10}/10
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {getSubjectDisplayName(contest.subject)} · Đã nộp bài
                        </p>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenAllContests();
                }}
                className="text-xs font-bold text-sky-700 hover:underline cursor-pointer"
              >
                Mở toàn bộ Kỳ thi &amp; Bài tập lớp →
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
