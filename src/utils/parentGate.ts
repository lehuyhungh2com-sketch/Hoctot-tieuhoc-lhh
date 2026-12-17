export const PARENT_PIN_STORAGE_KEY = 'hoctot4_parent_print_pin_v1';
const PARENT_SCAN_QUOTA_KEY = 'hoctot4_parent_scan_quota_v1';
export const DAILY_PARENT_SCAN_LIMIT = 5;

export interface AdultChallenge {
  question: string;
  answer: number;
  hint: string;
}

export function createAdultChallenge(): AdultChallenge {
  const templates: (() => AdultChallenge)[] = [
    () => {
      const pct = [15, 25, 35, 45][Math.floor(Math.random() * 4)];
      const base = [160, 200, 240, 280, 320][Math.floor(Math.random() * 5)];
      const add = 13 + Math.floor(Math.random() * 25);
      return {
        question: `${pct}% của ${base} cộng thêm ${add} bằng bao nhiêu?`,
        answer: (pct * base) / 100 + add,
        hint: 'Tính phần trăm trước rồi cộng thêm.',
      };
    },
    () => {
      const a = 14 + Math.floor(Math.random() * 9);
      const b = 13 + Math.floor(Math.random() * 7);
      const sub = 19 + Math.floor(Math.random() * 28);
      return {
        question: `Tính giá trị biểu thức: ${a} × ${b} − ${sub} = ?`,
        answer: a * b - sub,
        hint: 'Phép tính dành cho người lớn (nhân trước, trừ sau).',
      };
    },
    () => {
      const yearBirth = 1978 + Math.floor(Math.random() * 19);
      const targetYear = 2026;
      const bonus = 7 + Math.floor(Math.random() * 12);
      return {
        question: `Một người sinh năm ${yearBirth}, đến năm ${targetYear} bao nhiêu tuổi? Cộng thêm ${bonus} được bao nhiêu?`,
        answer: targetYear - yearBirth + bonus,
        hint: `Lấy ${targetYear} trừ ${yearBirth} rồi cộng ${bonus}.`,
      };
    },
    () => {
      const price = [45, 65, 85, 125][Math.floor(Math.random() * 4)];
      const qty = 3 + Math.floor(Math.random() * 4);
      const discount = 15 + Math.floor(Math.random() * 20);
      return {
        question: `Mua ${qty} món giá ${price}.000đ/món, giảm ${discount}.000đ thì còn bao nhiêu nghìn đồng? (chỉ nhập số nghìn)`,
        answer: price * qty - discount,
        hint: `Tính (${price} × ${qty}) − ${discount}.`,
      };
    },
  ];
  return templates[Math.floor(Math.random() * templates.length)]();
}

export function getSavedParentPin(): string | null {
  try {
    const raw = localStorage.getItem(PARENT_PIN_STORAGE_KEY);
    return raw && /^\d{4}$/.test(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveParentPin(pin: string): boolean {
  if (!/^\d{4}$/.test(pin)) return false;
  try {
    localStorage.setItem(PARENT_PIN_STORAGE_KEY, pin);
    return true;
  } catch {
    return false;
  }
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getParentScanUsageToday(): { used: number; limit: number; remaining: number } {
  try {
    const raw = localStorage.getItem(PARENT_SCAN_QUOTA_KEY);
    if (!raw) return { used: 0, limit: DAILY_PARENT_SCAN_LIMIT, remaining: DAILY_PARENT_SCAN_LIMIT };
    const parsed = JSON.parse(raw) as { date?: string; used?: number };
    if (parsed.date !== getTodayKey()) {
      return { used: 0, limit: DAILY_PARENT_SCAN_LIMIT, remaining: DAILY_PARENT_SCAN_LIMIT };
    }
    const used = Math.max(0, Number(parsed.used) || 0);
    return {
      used,
      limit: DAILY_PARENT_SCAN_LIMIT,
      remaining: Math.max(0, DAILY_PARENT_SCAN_LIMIT - used),
    };
  } catch {
    return { used: 0, limit: DAILY_PARENT_SCAN_LIMIT, remaining: DAILY_PARENT_SCAN_LIMIT };
  }
}

export function recordParentScanCall(): { used: number; limit: number; remaining: number } {
  const current = getParentScanUsageToday();
  const nextUsed = current.used + 1;
  try {
    localStorage.setItem(
      PARENT_SCAN_QUOTA_KEY,
      JSON.stringify({ date: getTodayKey(), used: nextUsed })
    );
  } catch {
    // Ignore storage quota errors
  }
  return {
    used: nextUsed,
    limit: DAILY_PARENT_SCAN_LIMIT,
    remaining: Math.max(0, DAILY_PARENT_SCAN_LIMIT - nextUsed),
  };
}
