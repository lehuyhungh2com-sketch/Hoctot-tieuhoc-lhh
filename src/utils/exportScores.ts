import { ContestItem, ContestSubmissionRecord, UserAccount } from '../types';
import { formatDateVN } from './authHelpers';
import { getSubjectDisplayName } from './contestHelpers';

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
 * Export full score sheet (both submitted and missing students) for a contest as Excel-ready CSV.
 */
export function exportContestScoresToCsv(
  contest: ContestItem,
  assignedStudents: UserAccount[],
  submissions: ContestSubmissionRecord[]
): void {
  const contestSubs = submissions.filter((s) => s.contestId === contest.id);
  // Keep best submission per student
  const bestByUid = new Map<string, ContestSubmissionRecord>();
  for (const sub of contestSubs) {
    const existing = bestByUid.get(sub.userId);
    if (!existing || sub.score > existing.score) {
      bestByUid.set(sub.userId, sub);
    }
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
      'Số câu đúng',
      'Tổng số câu',
      'Điểm (hệ 10)',
      'Sao thưởng',
      'Thời gian làm',
      'Thời điểm nộp',
    ],
  ];

  // Combine assigned students + any submitted student not currently in assignedStudents
  const seenUids = new Set<string>();
  const orderedList: { uid: string; name: string; className: string }[] = [];

  for (const st of assignedStudents) {
    seenUids.add(st.uid);
    orderedList.push({ uid: st.uid, name: st.name, className: st.className || '' });
  }
  for (const sub of bestByUid.values()) {
    if (!seenUids.has(sub.userId)) {
      seenUids.add(sub.userId);
      orderedList.push({ uid: sub.userId, name: sub.studentName, className: sub.className || '' });
    }
  }

  // Sort: submitted highest score first, then missing students alphabetically
  orderedList.sort((a, b) => {
    const subA = bestByUid.get(a.uid);
    const subB = bestByUid.get(b.uid);
    if (subA && !subB) return -1;
    if (!subA && subB) return 1;
    if (subA && subB) return subB.score - subA.score;
    return a.name.localeCompare(b.name, 'vi');
  });

  orderedList.forEach((student, idx) => {
    const sub = bestByUid.get(student.uid);
    if (sub) {
      const score10 = ((sub.score / Math.max(1, sub.total)) * 10).toFixed(1);
      const mins = Math.floor((sub.timeSpentSeconds || 0) / 60);
      const secs = (sub.timeSpentSeconds || 0) % 60;
      const submittedTime = sub.submittedAt
        ? new Date(sub.submittedAt).toLocaleString('vi-VN')
        : '';
      rows.push([
        idx + 1,
        student.name,
        student.className || '—',
        'Đã nộp bài',
        sub.score,
        sub.total,
        score10,
        sub.starsEarned ?? 0,
        `${mins}p ${secs}s`,
        submittedTime,
      ]);
    } else {
      rows.push([
        idx + 1,
        student.name,
        student.className || '—',
        'Chưa nộp',
        '',
        contest.questions.length,
        '',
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
