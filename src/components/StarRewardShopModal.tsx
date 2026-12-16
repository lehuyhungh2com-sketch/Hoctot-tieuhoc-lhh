import React, { useMemo, useState } from 'react';
import { Award, Check, Lock, Sparkles, Star, X } from 'lucide-react';
import {
  REWARD_SHOP_CATALOG,
  RewardCategory,
  RewardShopItem,
  StudentRewardState,
  getRewardItemById,
} from '../utils/rewardShop';
import { launchConfettiBurst, playVictoryFanfare } from '../utils/celebration';

interface StarRewardShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  totalStars: number;
  rewardState: StudentRewardState;
  onUpdateRewardState: (next: StudentRewardState) => void;
}

export const StarRewardShopModal: React.FC<StarRewardShopModalProps> = ({
  isOpen,
  onClose,
  studentName,
  totalStars,
  rewardState,
  onUpdateRewardState,
}) => {
  const [activeCategory, setActiveCategory] = useState<RewardCategory>('avatar');
  const [notice, setNotice] = useState<string | null>(null);

  const availableStars = Math.max(0, totalStars - rewardState.spentStars);

  const itemsInCategory = useMemo(
    () => REWARD_SHOP_CATALOG.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  if (!isOpen) return null;

  const equippedAvatar = getRewardItemById(rewardState.equippedAvatarId);
  const equippedFrame = getRewardItemById(rewardState.equippedFrameId);
  const equippedTitle = getRewardItemById(rewardState.equippedTitleId);
  const initialLetter = studentName.trim().split(' ').slice(-1)[0]?.[0] || 'H';

  const isUnlocked = (id: string) => rewardState.unlockedIds.includes(id);

  const isEquipped = (item: RewardShopItem) => {
    if (item.category === 'avatar') return rewardState.equippedAvatarId === item.id;
    if (item.category === 'frame') return rewardState.equippedFrameId === item.id;
    return rewardState.equippedTitleId === item.id;
  };

  const handleEquip = (item: RewardShopItem) => {
    const next: StudentRewardState = {
      ...rewardState,
      equippedAvatarId: item.category === 'avatar' ? item.id : rewardState.equippedAvatarId,
      equippedFrameId: item.category === 'frame' ? item.id : rewardState.equippedFrameId,
      equippedTitleId: item.category === 'title' ? item.id : rewardState.equippedTitleId,
    };
    onUpdateRewardState(next);
    setNotice(`Đã trang bị "${item.name}" thành công!`);
  };

  const handleUnlockAndEquip = (item: RewardShopItem) => {
    if (availableStars < item.cost) {
      setNotice(
        `Con cần thêm ${item.cost - availableStars} Sao thưởng nữa để đổi "${item.name}". Hãy làm thêm bài tập nhé!`
      );
      return;
    }

    const nextUnlocked = Array.from(new Set([...rewardState.unlockedIds, item.id]));
    const next: StudentRewardState = {
      unlockedIds: nextUnlocked,
      spentStars: rewardState.spentStars + item.cost,
      equippedAvatarId: item.category === 'avatar' ? item.id : rewardState.equippedAvatarId,
      equippedFrameId: item.category === 'frame' ? item.id : rewardState.equippedFrameId,
      equippedTitleId: item.category === 'title' ? item.id : rewardState.equippedTitleId,
    };
    onUpdateRewardState(next);
    playVictoryFanfare();
    launchConfettiBurst(65);
    setNotice(`Chúc mừng con đã đổi thành công "${item.name}"! Tổng Sao thi đua trên bảng xếp hạng vẫn được giữ nguyên.`);
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-sky-700 text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>Cửa hàng Đổi Sao Vàng</span>
            </h2>
            <p className="text-xs text-sky-100 mt-0.5">
              Đổi linh vật, khung đại diện và danh hiệu yêu thích — không làm giảm điểm xếp hạng thi đua!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Đóng cửa hàng đổi sao"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Student Profile Preview & Star Balance */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 transition-all ${
                equippedAvatar?.bgClass || 'bg-sky-50 text-sky-700'
              } ${equippedFrame?.frameClass || 'border-2 border-sky-200'}`}
            >
              {equippedAvatar?.emoji || initialLetter}
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">{studentName}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {equippedTitle?.badgeText ? (
                  <span className="font-semibold text-amber-700">{equippedTitle.badgeText}</span>
                ) : (
                  <span>Chưa gắn danh hiệu · Chọn đổi bên dưới</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <span className="block text-xs text-slate-500">Sao khả dụng đổi quà</span>
              <span className="text-xl font-bold text-amber-600 font-mono tabular-nums inline-flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                {availableStars} sao
              </span>
            </div>
            <div className="pl-4 border-l border-slate-200">
              <span className="block text-xs text-slate-500">Tổng Sao tích lũy</span>
              <span className="text-base font-bold text-slate-800 font-mono tabular-nums">
                {totalStars} sao
              </span>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-6 pt-4 pb-2 flex items-center gap-2 border-b border-slate-100">
          {(
            [
              { id: 'avatar', label: 'Linh vật đại diện' },
              { id: 'frame', label: 'Khung viền' },
              { id: 'title', label: 'Danh hiệu' },
            ] as { id: RewardCategory; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveCategory(tab.id);
                setNotice(null);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                activeCategory === tab.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notice */}
        {notice && (
          <div className="mx-6 mt-3 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
            {notice}
          </div>
        )}

        {/* Item Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {itemsInCategory.map((item) => {
              const unlocked = isUnlocked(item.id);
              const equipped = isEquipped(item);
              const canAfford = availableStars >= item.cost;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-colors ${
                    equipped
                      ? 'bg-sky-50/70 border-sky-400'
                      : unlocked
                        ? 'bg-white border-slate-200 hover:border-sky-300'
                        : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {item.category === 'avatar' && (
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl font-bold shrink-0 border border-slate-200 ${
                          item.bgClass || 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {item.emoji || initialLetter}
                      </div>
                    )}
                    {item.category === 'frame' && (
                      <div
                        className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center text-sm font-bold text-slate-700 shrink-0 ${
                          item.frameClass || ''
                        }`}
                      >
                        {equippedAvatar?.emoji || initialLetter}
                      </div>
                    )}
                    {item.category === 'title' && (
                      <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.name}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold font-mono tabular-nums text-amber-700">
                      {item.cost === 0 ? 'Miễn phí' : `${item.cost} sao`}
                    </span>

                    {equipped ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700">
                        <Check className="w-4 h-4" />
                        Đang dùng
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => handleEquip(item)}
                        className="px-3.5 py-1.5 text-xs font-bold text-sky-800 bg-sky-100 hover:bg-sky-200 rounded-lg cursor-pointer"
                      >
                        Trang bị
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleUnlockAndEquip(item)}
                        disabled={!canAfford}
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                          canAfford
                            ? 'text-white bg-amber-500 hover:bg-amber-600 cursor-pointer'
                            : 'text-slate-400 bg-slate-200 cursor-not-allowed'
                        }`}
                      >
                        {!canAfford && <Lock className="w-3 h-3" />}
                        <span>{canAfford ? 'Đổi ngay' : 'Chưa đủ sao'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
