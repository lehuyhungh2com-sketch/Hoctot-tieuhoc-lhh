import React, { useState } from 'react';
import { Download, Monitor, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  /** Compact header pill-free button, full-width button inside modal/login, or subtle footer link */
  variant?: 'header' | 'full' | 'footer';
  /** Allow showing guided install instructions even when beforeinstallprompt hasn't fired yet */
  showGuideFallback?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  showGuideFallback = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically hide when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  // In compact header mode without fallback, only appear when browser can install or on iOS
  if (!isInstallable && !isIOS && !showGuideFallback) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted && !isIOS) {
        return;
      }
    } else {
      setShowGuide(true);
    }
  };

  const buttonNode =
    variant === 'full' ? (
      <button
        type="button"
        onClick={handleClick}
        className="w-full py-2.5 px-3.5 text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
      >
        <Download className="w-4 h-4 text-sky-600 shrink-0" />
        <span>
          {isInstallable
            ? 'Cài Học Tốt 4 thành ứng dụng (Tạo lối tắt)'
            : 'Tạo lối tắt Học Tốt 4 trên màn hình chính'}
        </span>
      </button>
    ) : variant === 'footer' ? (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 hover:underline cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Cài lối tắt ứng dụng</span>
      </button>
    ) : (
      <button
        type="button"
        onClick={handleClick}
        title="Cài đặt Học Tốt 4 thành ứng dụng có biểu tượng ngoài màn hình"
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 text-sky-600 shrink-0" />
        <span className="hidden xl:inline">Cài ứng dụng</span>
      </button>
    );

  return (
    <>
      {buttonNode}

      {showGuide && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="bg-sky-700 px-6 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Biểu tượng Học Tốt 4"
                  className="w-11 h-11 rounded-2xl shadow-md border border-white/30 bg-white shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    Tạo lối tắt Học Tốt 4
                  </h3>
                  <p className="text-xs text-sky-100">
                    Mở nhanh như ứng dụng gốc ngoài màn hình
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
                aria-label="Đóng hướng dẫn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              {isIOS ? (
                <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2.5">
                  <div className="flex items-center gap-2 font-bold text-sky-900 text-sm">
                    <Smartphone className="w-4 h-4 text-sky-600" />
                    <span>Trên iPhone / iPad (Safari)</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed text-slate-700">
                    <li>
                      Mở trang này bằng trình duyệt <strong>Safari</strong>.
                    </li>
                    <li>
                      Bấm nút <strong>Chia sẻ</strong>{' '}
                      <Share className="inline w-3.5 h-3.5 text-sky-600 -mt-0.5" /> ở thanh công cụ phía dưới (hoặc góc trên ở iPad).
                    </li>
                    <li>
                      Cuộn xuống chọn <strong>Thêm vào Màn hình chính</strong> (Add to Home Screen), rồi bấm <strong>Thêm</strong>.
                    </li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-sky-900 text-sm">
                      <Smartphone className="w-4 h-4 text-sky-600" />
                      <span>Trên điện thoại Android (Chrome / Cốc Cốc)</span>
                    </div>
                    <p className="leading-relaxed">
                      Bấm dấu <strong>⋮ (3 chấm)</strong> ở góc trên bên phải trình duyệt → chọn{' '}
                      <strong>Cài đặt ứng dụng</strong> hoặc <strong>Thêm vào màn hình chính</strong>.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                      <Monitor className="w-4 h-4 text-slate-600" />
                      <span>Trên máy tính Windows / Mac (Chrome / Edge)</span>
                    </div>
                    <p className="leading-relaxed">
                      Nhìn bên phải thanh địa chỉ web sẽ thấy biểu tượng <strong>Cài đặt (màn hình có mũi tên xuống)</strong>, hoặc bấm dấu <strong>⋮</strong> → <strong>Lưu và chia sẻ</strong> → <strong>Cài đặt Học Tốt 4</strong> để ghim biểu tượng ra Desktop.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                    <p className="font-bold text-amber-900">Trên iPhone / iPad (Safari):</p>
                    <p className="text-amber-900/90 leading-relaxed">
                      Bấm nút <strong>Chia sẻ</strong> <Share className="inline w-3.5 h-3.5 -mt-0.5" /> → chọn <strong>Thêm vào Màn hình chính</strong>.
                    </p>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Đang ngoại tuyến — Bài tập đã lưu trên máy vẫn dùng được.</span>
    </div>
  );
};
