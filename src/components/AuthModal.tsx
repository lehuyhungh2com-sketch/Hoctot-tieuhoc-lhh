import React, { useState } from 'react';
import { ShieldCheck, KeyRound, LogOut, X, Check } from 'lucide-react';
import { UserAccount } from '../types';
import { auth } from '../firebase';
import { updatePassword } from 'firebase/auth';
import { formatDateVN, formatFirebaseAuthError, getDisplayLoginId, getRoleLabel } from '../utils/authHelpers';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogout,
}) => {
  const [changingPass, setChangingPass] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen || !currentUser) return null;

  const displayId = getDisplayLoginId(currentUser.email, currentUser.username);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (newPassword.length < 6) {
      setStatusMsg({ type: 'err', text: 'Mật khẩu mới cần có ít nhất 6 ký tự.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatusMsg({ type: 'err', text: 'Mật khẩu nhập lại chưa khớp.' });
      return;
    }
    if (!auth.currentUser) {
      setStatusMsg({ type: 'err', text: 'Phiên đăng nhập chưa sẵn sàng. Vui lòng đăng nhập lại.' });
      return;
    }

    setSaving(true);
    try {
      await updatePassword(auth.currentUser, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setChangingPass(false);
      setStatusMsg({ type: 'ok', text: 'Đã đổi mật khẩu thành công!' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-sky-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Tài khoản của bạn</h2>
              <p className="text-xs text-sky-100">{getRoleLabel(currentUser.role)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center mx-auto text-2xl font-bold">
              {currentUser.name.trim()[0] || 'U'}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{currentUser.name}</h3>
              <p className="text-xs text-slate-500">
                Tên đăng nhập: <strong className="text-slate-700 font-mono">{displayId}</strong>
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                    currentUser.role === 'admin'
                      ? 'bg-indigo-100 text-indigo-800'
                      : currentUser.role === 'teacher'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {getRoleLabel(currentUser.role)}
                </span>
                {currentUser.className && (
                  <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    {currentUser.className}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span>
                Trường: <strong className="text-slate-900">{currentUser.schoolName}</strong>
              </span>
              <span className="font-bold text-amber-700 font-math shrink-0">{currentUser.stars} ⭐</span>
            </div>
            {currentUser.dateOfBirth && (
              <div>
                Ngày sinh: <strong className="text-slate-900">{formatDateVN(currentUser.dateOfBirth)}</strong>
              </div>
            )}
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                statusMsg.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              {statusMsg.type === 'ok' && <Check className="w-4 h-4 shrink-0" />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {changingPass ? (
            <form onSubmit={handleUpdatePassword} className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <p className="text-xs font-bold text-slate-800">Đổi mật khẩu mới</p>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mật khẩu mới (ít nhất 6 ký tự)"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Đang lưu...' : 'Xác nhận đổi mật khẩu'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChangingPass(false);
                    setStatusMsg(null);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setChangingPass(true);
                setStatusMsg(null);
              }}
              className="w-full py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
            >
              <KeyRound className="w-4 h-4 text-sky-600" />
              <span>Đổi mật khẩu tài khoản</span>
            </button>
          )}

          <PWAInstallButton variant="full" showGuideFallback />

          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full py-3 text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất khỏi hệ thống</span>
          </button>

          <p className="text-center text-[11px] text-slate-400 pt-1">
            © Bản quyền tác giả: Lê Huy Hùng – GV Trường THCS Lê Hữu Lập
          </p>
        </div>
      </div>
    </div>
  );
};
