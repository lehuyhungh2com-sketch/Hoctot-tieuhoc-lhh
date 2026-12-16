/**
 * Client-side Gemini API quota guard & local hint cache.
 * Helps keep daily API calls minimal when a class of students practices together.
 */

const QUOTA_STORAGE_KEY = 'hoctot4_ai_daily_quota_v1';
const HINT_CACHE_STORAGE_KEY = 'hoctot4_ai_hint_cache_v1';

export const STUDENT_DAILY_AI_LIMIT = 8;
const MAX_CACHED_HINTS = 120;

interface DailyQuotaState {
  date: string;
  count: number;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function readDailyQuota(): DailyQuotaState {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) return { date: today, count: 0 };
    const parsed = JSON.parse(raw) as Partial<DailyQuotaState>;
    if (parsed.date !== today || typeof parsed.count !== 'number') {
      return { date: today, count: 0 };
    }
    return { date: today, count: Math.max(0, parsed.count) };
  } catch {
    return { date: today, count: 0 };
  }
}

export function getStudentAiUsageToday(): { used: number; limit: number; remaining: number } {
  const state = readDailyQuota();
  const remaining = Math.max(0, STUDENT_DAILY_AI_LIMIT - state.count);
  return {
    used: state.count,
    limit: STUDENT_DAILY_AI_LIMIT,
    remaining,
  };
}

export function canUseStudentAi(isStaff = false): boolean {
  if (isStaff) return true;
  return getStudentAiUsageToday().remaining > 0;
}

export function recordStudentAiCall(isStaff = false): void {
  if (isStaff) return;
  const state = readDailyQuota();
  const next: DailyQuotaState = {
    date: getTodayKey(),
    count: state.count + 1,
  };
  try {
    localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedAiHint(cacheKey: string): string | null {
  try {
    const raw = localStorage.getItem(HINT_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return typeof map[cacheKey] === 'string' ? map[cacheKey] : null;
  } catch {
    return null;
  }
}

export function setCachedAiHint(cacheKey: string, hint: string): void {
  try {
    const raw = localStorage.getItem(HINT_CACHE_STORAGE_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    const keys = Object.keys(map);
    if (keys.length >= MAX_CACHED_HINTS) {
      delete map[keys[0]];
    }
    map[cacheKey] = hint;
    localStorage.setItem(HINT_CACHE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}
