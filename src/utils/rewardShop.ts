/**
 * Star Reward Shop catalog & per-student unlock state.
 * Note: Spending reward stars tracks `spentStars` locally and NEVER reduces a student's
 * cumulative `profile.stars` on the class leaderboard.
 */

export type RewardCategory = 'avatar' | 'frame' | 'title';

export interface RewardShopItem {
  id: string;
  category: RewardCategory;
  name: string;
  description: string;
  cost: number;
  emoji?: string;
  frameClass?: string;
  badgeText?: string;
  bgClass?: string;
}

export interface StudentRewardState {
  unlockedIds: string[];
  spentStars: number;
  equippedAvatarId: string;
  equippedFrameId: string;
  equippedTitleId: string;
}

export const REWARD_SHOP_CATALOG: RewardShopItem[] = [
  // Avatars
  {
    id: 'avatar_default',
    category: 'avatar',
    name: 'Chữ cái mặc định',
    description: 'Biểu tượng tên gọn gàng ban đầu',
    cost: 0,
    bgClass: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'avatar_owl',
    category: 'avatar',
    name: 'Cú Mèo Thông Thái',
    description: 'Người bạn đồng hành yêu thích Toán & Đọc hiểu',
    cost: 40,
    emoji: '🦉',
    bgClass: 'bg-amber-50 text-amber-900',
  },
  {
    id: 'avatar_bee',
    category: 'avatar',
    name: 'Ong Chăm Chỉ',
    description: 'Dành cho bạn nhỏ luyện bài đều đặn mỗi ngày',
    cost: 60,
    emoji: '🐝',
    bgClass: 'bg-yellow-50 text-yellow-900',
  },
  {
    id: 'avatar_rabbit',
    category: 'avatar',
    name: 'Thỏ Tính Nhẩm Nhanh',
    description: 'Tốc độ giải bài siêu nhanh ở Đấu trường 60s',
    cost: 90,
    emoji: '🐰',
    bgClass: 'bg-rose-50 text-rose-900',
  },
  {
    id: 'avatar_lion',
    category: 'avatar',
    name: 'Sư Tử Dũng Cảm',
    description: 'Không ngại thử thách những bài toán nâng cao',
    cost: 140,
    emoji: '🦁',
    bgClass: 'bg-orange-50 text-orange-900',
  },
  {
    id: 'avatar_astronaut',
    category: 'avatar',
    name: 'Phi Hành Gia Nhí',
    description: 'Chinh phục tri thức bao la của Lớp 4',
    cost: 200,
    emoji: '🧑‍🚀',
    bgClass: 'bg-indigo-50 text-indigo-900',
  },
  {
    id: 'avatar_dragon',
    category: 'avatar',
    name: 'Rồng Nhí Tài Năng',
    description: 'Linh vật huyền thoại dành cho Siêu Sao Lớp 4',
    cost: 320,
    emoji: '🐲',
    bgClass: 'bg-emerald-50 text-emerald-900',
  },

  // Avatar Frames
  {
    id: 'frame_default',
    category: 'frame',
    name: 'Viền Xanh Tiêu Chuẩn',
    description: 'Khung viền nhẹ nhàng, sáng rõ',
    cost: 0,
    frameClass: 'border-2 border-sky-200',
  },
  {
    id: 'frame_emerald',
    category: 'frame',
    name: 'Viền Ngọc Lục Bảo',
    description: 'Sắc xanh ngọc tươi mát của sự tiến bộ',
    cost: 50,
    frameClass: 'border-2 border-emerald-500 ring-2 ring-emerald-200',
  },
  {
    id: 'frame_gold',
    category: 'frame',
    name: 'Viền Vàng Quán Quân',
    description: 'Ánh vàng rực rỡ tôn vinh nỗ lực xuất sắc',
    cost: 110,
    frameClass: 'border-2 border-amber-500 ring-2 ring-amber-200',
  },
  {
    id: 'frame_sunset',
    category: 'frame',
    name: 'Viền Hoàng Hôn Rực Rỡ',
    description: 'Sắc cam đỏ tràn đầy năng lượng học tập',
    cost: 160,
    frameClass: 'border-2 border-rose-500 ring-2 ring-orange-200',
  },
  {
    id: 'frame_galaxy',
    category: 'frame',
    name: 'Viền Tinh Tú Tri Thức',
    description: 'Khung viền chàm sang trọng của học giả nhí',
    cost: 240,
    frameClass: 'border-2 border-indigo-600 ring-2 ring-indigo-200',
  },

  // Honorary Titles
  {
    id: 'title_none',
    category: 'title',
    name: 'Không gắn danh hiệu',
    description: 'Chỉ hiển thị họ tên học sinh',
    cost: 0,
    badgeText: '',
  },
  {
    id: 'title_star4',
    category: 'title',
    name: 'Ngôi Sao Chăm Chỉ',
    description: 'Hiển thị danh hiệu bên cạnh hồ sơ học sinh',
    cost: 45,
    badgeText: 'Ngôi Sao Chăm Chỉ',
  },
  {
    id: 'title_math_wiz',
    category: 'title',
    name: 'Thần Đồng Tính Nhẩm',
    description: 'Dành cho bạn nhỏ mê Toán 4',
    cost: 100,
    badgeText: 'Thần Đồng Tính Nhẩm',
  },
  {
    id: 'title_word_master',
    category: 'title',
    name: 'Đại Sứ Ngôn Ngữ',
    description: 'Giỏi Tiếng Việt & Tiếng Anh lớp 4',
    cost: 120,
    badgeText: 'Đại Sứ Ngôn Ngữ',
  },
  {
    id: 'title_champion',
    category: 'title',
    name: 'Quán Quân Tự Học',
    description: 'Danh hiệu cao quý dành cho bạn tự giác xuất sắc',
    cost: 220,
    badgeText: 'Quán Quân Tự Học',
  },
];

const DEFAULT_REWARD_STATE: StudentRewardState = {
  unlockedIds: ['avatar_default', 'frame_default', 'title_none'],
  spentStars: 0,
  equippedAvatarId: 'avatar_default',
  equippedFrameId: 'frame_default',
  equippedTitleId: 'title_none',
};

function getRewardKey(uid: string): string {
  return `hoctot4_reward_shop_${uid || 'guest'}`;
}

export function loadStudentRewardState(uid: string): StudentRewardState {
  try {
    const raw = localStorage.getItem(getRewardKey(uid));
    if (!raw) return DEFAULT_REWARD_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentRewardState>;
    const unlockedSet = new Set<string>([
      ...DEFAULT_REWARD_STATE.unlockedIds,
      ...(Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : []),
    ]);
    return {
      unlockedIds: Array.from(unlockedSet),
      spentStars: typeof parsed.spentStars === 'number' && parsed.spentStars >= 0 ? parsed.spentStars : 0,
      equippedAvatarId:
        typeof parsed.equippedAvatarId === 'string' && unlockedSet.has(parsed.equippedAvatarId)
          ? parsed.equippedAvatarId
          : 'avatar_default',
      equippedFrameId:
        typeof parsed.equippedFrameId === 'string' && unlockedSet.has(parsed.equippedFrameId)
          ? parsed.equippedFrameId
          : 'frame_default',
      equippedTitleId:
        typeof parsed.equippedTitleId === 'string' && unlockedSet.has(parsed.equippedTitleId)
          ? parsed.equippedTitleId
          : 'title_none',
    };
  } catch {
    return DEFAULT_REWARD_STATE;
  }
}

export function saveStudentRewardState(uid: string, state: StudentRewardState): void {
  try {
    localStorage.setItem(getRewardKey(uid), JSON.stringify(state));
  } catch {
    // Ignore storage error
  }
}

export function getRewardItemById(id: string): RewardShopItem | undefined {
  return REWARD_SHOP_CATALOG.find((item) => item.id === id);
}
