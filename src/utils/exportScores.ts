import { ContestItem, ContestSubmissionRecord, UserAccount } from '../types';
import { formatDateVN } from './authHelpers';
import { getSubjectDisplayName, summarizeStudentContestSubmissions, StudentContestSummary } from './contestHelpers';

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (str.includes(',') || str.includes('"') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCsvDownload(filename: string, rows: unknown[][]): void {
  // UTF-8 BOM ensures Excel on Windows displays Vietnamese characters cleanly
  const bom = '\uFEFF';
  const csvBody = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function sanitizeFileSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 48);
}

/**
 * Export full score sheet (both submitted and missing students) for a contest as Excel-ready CSV,
 * including attempt count, first-attempt score, and best score.
 */
export function exportContestScoresToCsv(
  contest: ContestItem,
  assignedStudents: UserAccount[],
  submissions: ContestSubmissionRecord[]
): void {
  const summaries = summarizeStudentContestSubmissions(submissions, contest.id);
  const summaryByUid = new Map<string, StudentContestSummary>();
  for (const s of summaries) {
    summaryByUid.set(s.userId, s);
  }

  const rows: unknown[][] = [
    [`BẢNG ĐIỂM KỲ THI: ${contest.title}`],
    [
      `Môn: ${getSubjectDisplayName(contest.subject)}`,
      `Giáo viên: ${contest.teacherName}`,
      `Hạn nộp: ${formatDateVN(contest.endDate)}`,
      `Tổng câu: ${contest.questions.length}`,
    ],
    [],
    [
      'STT',
      'Họ và tên học sinh',
      'Lớp',
      'Trạng thái',
      'Số lần thi',
      'Điểm lần đầu (/10)',
      'Điểm cao nhất (/10)',
      'Số câu đúng (tốt nhất)',
      'Tổng số câu',
      'Sao thưởng',
      'Thời gian làm (tốt nhất)',
      'Thời điểm nộp gần nhất',
    ],
  ];

  // Combine assigned students + any submitted student not currently in assignedStudents
  const seenUids = new Set<string>();
  const orderedList: { uid: string; name: string; className: string }[] = [];

  for (const st of assignedStudents) {
    seenUids.add(st.uid);
    orderedList.push({ uid: st.uid, name: st.name, className: st.className || '' });
  }
  for (const sum of summaries) {
    if (!seenUids.has(sum.userId)) {
      seenUids.add(sum.userId);
      orderedList.push({ uid: sum.userId, name: sum.studentName, className: sum.className || '' });
    }
  }

  // Sort: submitted highest best-score first, then missing students alphabetically
  orderedList.sort((a, b) => {
    const sumA = summaryByUid.get(a.uid);
    const sumB = summaryByUid.get(b.uid);
    if (sumA && !sumB) return -1;
    if (!sumA && sumB) return 1;
    if (sumA && sumB) {
      return (
        sumB.bestSubmission.score / Math.max(1, sumB.bestSubmission.total) -
        sumA.bestSubmission.score / Math.max(1, sumA.bestSubmission.total)
      );
    }
    return a.name.localeCompare(b.name, 'vi');
  });

  orderedList.forEach((student, idx) => {
    const sum = summaryByUid.get(student.uid);
    if (sum) {
      const best = sum.bestSubmission;
      const first = sum.firstSubmission;
      const latest = sum.latestSubmission;
      const firstScore10 = ((first.score / Math.max(1, first.total)) * 10).toFixed(1);
      const bestScore10 = ((best.score / Math.max(1, best.total)) * 10).toFixed(1);
      const mins = Math.floor((best.timeSpentSeconds || 0) / 60);
      const secs = (best.timeSpentSeconds || 0) % 60;
      const submittedTime = latest.submittedAt
        ? new Date(latest.submittedAt).toLocaleString('vi-VN')
        : '';
      rows.push([
        idx + 1,
        student.name,
        student.className || '—',
        'Đã nộp bài',
        sum.attemptCount,
        firstScore10,
        bestScore10,
        best.score,
        best.total,
        best.starsEarned ?? 0,
        `${mins}p ${secs}s`,
        submittedTime,
      ]);
    } else {
      rows.push([
        idx + 1,
        student.name,
        student.className || '—',
        'Chưa nộp',
        0,
        '',
        '',
        '',
        contest.questions.length,
        '',
        '',
        '',
      ]);
    }
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  const slug = sanitizeFileSlug(contest.title) || 'bang-diem';
  triggerCsvDownload(`bang-diem-${slug}-${dateStamp}.csv`, rows);
}

/**
 * Export overall class student summary (stars, competition points, accuracy, contests completed).
 */
export function exportClassSummaryToCsv(
  classLabel: string,
  students: UserAccount[],
  submissions: ContestSubmissionRecord[]
): void {
  const rows: unknown[][] = [
    [`BÁO CÁO TỔNG HỢP HỌC TẬP & THI ĐUA - ${classLabel}`],
    [`Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`, `Sĩ số: ${students.length} học sinh`],
    [],
    [
      'STT',
      'Họ và tên',
      'Tên đăng nhập',
      'Lớp',
      'Ngày sinh',
      'Điểm thi đua',
      'Sao vàng',
      'Số bài tập đã làm',
      'Tỷ lệ đúng (%)',
      'Số kỳ thi đã nộp',
      'Điểm TB kỳ thi (/10)',
    ],
  ];

  const sorted = [...students].sort(
    (a, b) => (b.competitionPoints || 0) - (a.competitionPoints || 0) || (b.stars || 0) - (a.stars || 0)
  );

  sorted.forEach((st, idx) => {
    const totalAtt = st.totalAttempts || 0;
    const correctAtt = st.correctAttempts || 0;
    const acc = totalAtt > 0 ? Math.round((correctAtt / totalAtt) * 100) : 0;
    const stSubs = submissions.filter((s) => s.userId === st.uid);
    const avgExam =
      stSubs.length > 0
        ? (
            stSubs.reduce((sum, s) => sum + (s.score / Math.max(1, s.total)) * 10, 0) /
            stSubs.length
          ).toFixed(1)
        : '—';

    rows.push([
      idx + 1,
      st.name,
      st.username || st.email,
      st.className || 'Chưa xếp lớp',
      formatDateVN(st.dateOfBirth),
      st.competitionPoints || 0,
      st.stars || 0,
      totalAtt,
      `${acc}%`,
      stSubs.length,
      avgExam,
    ]);
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  const slug = sanitizeFileSlug(classLabel) || 'lop-hoc';
  triggerCsvDownload(`bao-cao-lop-${slug}-${dateStamp}.csv`, rows);
}
