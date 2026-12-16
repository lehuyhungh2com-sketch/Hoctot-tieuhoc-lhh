import { AppBackupData, AttemptRecord, Question, ScannedWorksheet, StudentProfile } from '../types';

const STORAGE_KEYS = {
  PROFILE: 'hoctot4_profile_v1',
  COMPLETED: 'hoctot4_completed_v1',
  ATTEMPTS: 'hoctot4_attempts_v1',
  WORKSHEETS: 'hoctot4_worksheets_v1',
  EXTRA_QUESTIONS: 'hoctot4_extra_questions_v1',
};

export const DEFAULT_PROFILE: StudentProfile = {
  studentName: 'Lê Đức Duy',
  schoolName: 'Trường Tiểu học Thuần Lộc - phân hiệu Mỹ Lộc, xã Hậu Lộc tỉnh Thanh Hóa',
  stars: 0,
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
};

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getLevelInfo(stars: number): { level: number; title: string; nextThreshold: number; progressPct: number } {
  const levels = [
    { level: 1, title: 'Mầm Non Khám Phá', min: 0, next: 50 },
    { level: 2, title: 'Chiến Binh Chăm Chỉ', min: 50, next: 150 },
    { level: 3, title: 'Nhà Thám Hiểm Tri Thức', min: 150, next: 300 },
    { level: 4, title: 'Trạng Nguyên Nhí', min: 300, next: 500 },
    { level: 5, title: 'Siêu Sao Lớp 4', min: 500, next: 800 },
    { level: 6, title: 'Học Giả Xuất Sắc', min: 800, next: 1200 },
  ];
  let current = levels[0];
  for (const item of levels) {
    if (stars >= item.min) {
      current = item;
    }
  }
  const span = Math.max(1, current.next - current.min);
  const progressPct = Math.min(100, Math.round(((stars - current.min) / span) * 100));
  return {
    level: current.level,
    title: current.title,
    nextThreshold: current.next,
    progressPct,
  };
}

export function loadProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    const today = getTodayIso();
    let streak = typeof parsed.streakDays === 'number' && parsed.streakDays >= 1 ? parsed.streakDays : 1;
    const lastDate = typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : today;

    if (lastDate !== today) {
      const prev = new Date(lastDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1;
      }
    }

    const profile: StudentProfile = {
      studentName: typeof parsed.studentName === 'string' && parsed.studentName.trim() ? parsed.studentName : DEFAULT_PROFILE.studentName,
      schoolName: typeof parsed.schoolName === 'string' && parsed.schoolName.trim() ? parsed.schoolName : DEFAULT_PROFILE.schoolName,
      stars: typeof parsed.stars === 'number' && parsed.stars >= 0 ? parsed.stars : 0,
      streakDays: streak,
      lastActiveDate: today,
    };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    return profile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: StudentProfile): void {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

export function loadCompletedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPLETED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedIds(ids: string[]): void {
  localStorage.setItem(STORAGE_KEYS.COMPLETED, JSON.stringify(Array.from(new Set(ids))));
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttempts(attempts: AttemptRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts.slice(0, 500)));
}

export function loadWorksheets(): ScannedWorksheet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKSHEETS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWorksheets(worksheets: ScannedWorksheet[]): void {
  localStorage.setItem(STORAGE_KEYS.WORKSHEETS, JSON.stringify(worksheets));
}

export function buildBackupPayload(
  profile: StudentProfile,
  completedQuestionIds: string[],
  attempts: AttemptRecord[],
  worksheets: ScannedWorksheet[]
): AppBackupData {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    completedQuestionIds,
    attempts,
    worksheets,
  };
}

export function parseAndValidateBackup(jsonString: string): AppBackupData {
  const data = JSON.parse(jsonString) as Partial<AppBackupData>;
  if (!data || typeof data !== 'object' || !data.profile || typeof data.profile.studentName !== 'string') {
    throw new Error('File sao lưu JSON không đúng định dạng của Học Tốt 4.');
  }
  return {
    version: 1,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : new Date().toISOString(),
    profile: {
      studentName: data.profile.studentName || DEFAULT_PROFILE.studentName,
      schoolName: data.profile.schoolName || DEFAULT_PROFILE.schoolName,
      stars: typeof data.profile.stars === 'number' ? data.profile.stars : 0,
      streakDays: typeof data.profile.streakDays === 'number' ? data.profile.streakDays : 1,
      lastActiveDate: typeof data.profile.lastActiveDate === 'string' ? data.profile.lastActiveDate : getTodayIso(),
    },
    completedQuestionIds: Array.isArray(data.completedQuestionIds) ? data.completedQuestionIds : [],
    attempts: Array.isArray(data.attempts) ? data.attempts : [],
    worksheets: Array.isArray(data.worksheets) ? data.worksheets : [],
  };
}

export function loadExtraQuestions(): Record<string, Question[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXTRA_QUESTIONS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveExtraQuestions(extras: Record<string, Question[]>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.EXTRA_QUESTIONS, JSON.stringify(extras));
  } catch (e) {
    console.error('Failed to save extra questions', e);
  }
}
