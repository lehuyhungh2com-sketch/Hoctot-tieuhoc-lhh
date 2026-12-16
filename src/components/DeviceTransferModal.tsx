import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  QrCode,
  Share2,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import { AppBackupData, AttemptRecord, ScannedWorksheet, StudentProfile } from '../types';
import { buildBackupPayload } from '../utils/storage';

interface DeviceTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  completedIds: string[];
  attempts: AttemptRecord[];
  worksheets: ScannedWorksheet[];
  onImportBackup: (data: AppBackupData) => void;
}

export const DeviceTransferModal: React.FC<DeviceTransferModalProps> = ({
  isOpen,
  onClose,
  profile,
  completedIds,
  attempts,
  worksheets,
  onImportBackup,
}) => {
  const [copied, setCopied] = useState(false);
  const [transferNotice, setTransferNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  // Always use the official Shared App URL instead of internal development container URL (which causes Google 403)
  const currentUrl = 'https://ais-pre-bcec5ccb77dogmrwh76ci4-735479914175.asia-southeast1.run.app';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleExportJson = () => {
    const payload = buildBackupPayload(profile, completedIds, attempts, worksheets);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hoctot4-${profile.studentName.replace(/\s+/g, '_')}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setTransferNotice('Đã xuất file tiến độ học tập thành công! Con hãy chuyển file này sang máy mới.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppBackupData;
      if (!parsed || !parsed.profile) {
        throw new Error('File không hợp lệ');
      }
      onImportBackup(parsed);
      setTransferNotice(`Đã chuyển thành công tiến độ của ${parsed.profile.studentName} sang máy này!`);
    } catch {
      setTransferNotice('File JSON không đúng định dạng sao lưu của Học Tốt 4.');
    }
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(
    currentUrl
  )}`;

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Mở trên máy tính, iPad hoặc điện thoại khác</h2>
              <p className="text-xs text-slate-500">Học sinh có thể làm bài trên bất kỳ thiết bị nào qua trình duyệt</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Important Notice regarding Google 403 Error */}
          <div className="bg-amber-50/80 border border-amber-300 rounded-2xl p-4 text-xs text-amber-950 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <span className="text-sm">⚠️</span>
              <span>Khắc phục lỗi &ldquo;403. That&apos;s an error. We&apos;re sorry, but you do not have access to this page&rdquo;:</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              <li>
                <strong>Cách 1 (Nhanh nhất):</strong> Trên trình duyệt của máy tính mới, hãy <strong>đăng nhập vào cùng tài khoản Google của bạn (lehuyhung.h2com@gmail.com)</strong>. Sau khi đăng nhập Google, tải lại trang là sẽ vào được ngay.
              </li>
              <li>
                <strong>Cách 2 (Chia sẻ cho bất kỳ ai):</strong> Ở góc trên bên phải màn hình làm việc <strong>Google AI Studio</strong> (nơi bạn đang chat), bấm nút <strong>&ldquo;Share&rdquo;</strong> (Chia sẻ) để cấp quyền truy cập công khai hoặc gửi lời mời cho email của máy kia.
              </li>
              <li>
                <strong>Lưu ý về đường link:</strong> Tuyệt đối không dùng link có chữ <code>ais-dev-...</code> (đây là link môi trường phát triển riêng tư), chỉ dùng link chính thức <code>ais-pre-...</code> bên dưới.
              </li>
            </ul>
          </div>

          {/* Step 1: Open via Web Link */}
          <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h3 className="text-sm font-bold text-slate-900">Link mở ứng dụng (Shared App URL)</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bố mẹ copy đường link chia sẻ chính thức này gửi qua Zalo / email sang máy của học sinh:
            </p>

            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl p-2.5">
              <input
                type="text"
                readOnly
                value={currentUrl}
                className="flex-1 text-xs text-slate-800 bg-transparent font-mono outline-hidden select-all"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sky-600 text-white hover:bg-sky-700'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Đã sao chép!' : 'Sao chép link'}</span>
              </button>
            </div>

            {/* QR Code Quick Scan for Tablets / Phones */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-4 bg-white/70 border border-sky-100 rounded-xl p-4">
              <img
                src={qrImageUrl}
                alt="QR Code mở ứng dụng"
                className="w-28 h-28 rounded-lg border border-slate-200 shadow-xs shrink-0"
              />
              <div className="text-xs text-slate-600 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Smartphone className="w-4 h-4 text-sky-600" />
                  <span>Quét mã QR để mở trên iPad hoặc điện thoại</span>
                </div>
                <p>
                  Mở ứng dụng Camera hoặc Zalo trên điện thoại/iPad rồi hướng vào mã QR bên cạnh để mở ứng dụng ngay lập tức mà không cần gõ link.
                </p>
              </div>
            </div>
          </div>

          {/* Step 2: Transfer Profile & History */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Cách 2: Mang theo Sao vàng, bài làm và phiếu bài tập sang máy mới
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Nếu con muốn tiếp tục chuỗi ngày học, giữ nguyên số Sao vàng (<strong>{profile.stars} sao</strong>) và các phiếu bài tập đã lưu, bố mẹ hãy làm theo 2 bước:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Export Box */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Download className="w-4 h-4 text-sky-600" />
                  <span>Bước A: Trên máy hiện tại</span>
                </div>
                <p className="text-xs text-slate-500">
                  Tải file dữ liệu học tập của <strong>{profile.studentName}</strong> về máy:
                </p>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải file sao lưu (.json)</span>
                </button>
              </div>

              {/* Import Box */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Bước B: Trên máy mới</span>
                </div>
                <p className="text-xs text-slate-500">
                  Mở web trên máy mới và nạp file đã tải về để khôi phục tiến độ:
                </p>
                <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Nạp file sao lưu vào máy</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {transferNotice && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center justify-between gap-2">
                <span>{transferNotice}</span>
                <button
                  type="button"
                  onClick={() => setTransferNotice(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
};
