import React, { useEffect, useState } from 'react';
import {
  Check,
  KeyRound,
  Lock,
  RefreshCw,
  School,
  Shield,
  Unlock,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { createManagedAuthAccount, db } from '../firebase';
import { SystemAuthSettings, UserAccount } from '../types';
import { formatDateVN, formatFirebaseAuthError, getDisplayLoginId, sha256Hex } from '../utils/authHelpers';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  embedded?: boolean;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  embedded = false,
}) => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'settings' | 'students'>('teachers');
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(false);

  // Settings state (Method 2 toggle)
  const [settings, setSettings] = useState<SystemAuthSettings>({
    allowTeacherSelfRegister: false,
    requireAdminApproval: true,
    hasInviteCode: false,
  });
  const [newInviteCode, setNewInviteCode] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Create Teacher form state
  const [teacherName, setTeacherName] = useState('');
  const [teacherSchool, setTeacherSchool] = useState('Tiểu học Lương Thế Vinh');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [creatingTeacher, setCreatingTeacher] = useState(false);

  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isAdmin = currentUser?.role === 'admin';

  const visible = embedded || isOpen;

  useEffect(() => {
    if (!visible || !isAdmin) return;
    loadAdminData();
  }, [visible, isAdmin]);

  const loadAdminData = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const [usersSnap, settingsSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDoc(doc(db, 'system_settings', 'auth')),
      ]);

      const loadedUsers: UserAccount[] = [];
      usersSnap.forEach((d) => {
        loadedUsers.push({ ...(d.data() as UserAccount), uid: d.id });
      });
      loadedUsers.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setUsers(loadedUsers);

      if (settingsSnap.exists()) {
        const data = settingsSnap.data() as Partial<SystemAuthSettings>;
        setSettings({
          allowTeacherSelfRegister: Boolean(data.allowTeacherSelfRegister),
          requireAdminApproval: data.requireAdminApproval !== false,
          inviteCodeHash: data.inviteCodeHash,
          hasInviteCode: Boolean(data.hasInviteCode && data.inviteCodeHash),
          adminBootstrapped: Boolean(data.adminBootstrapped),
        });
      }
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setNotice(null);
    try {
      let inviteCodeHash = settings.inviteCodeHash || '';
      let hasInviteCode = Boolean(settings.hasInviteCode && inviteCodeHash);

      if (newInviteCode.trim()) {
        inviteCodeHash = await sha256Hex(newInviteCode.trim());
        hasInviteCode = true;
      }

      const payload: SystemAuthSettings = {
        allowTeacherSelfRegister: settings.allowTeacherSelfRegister,
        requireAdminApproval: settings.requireAdminApproval,
        inviteCodeHash,
        hasInviteCode,
        adminBootstrapped: true,
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'system_settings', 'auth'), payload, { merge: true });
      setSettings(payload);
      setNewInviteCode('');
      setNotice({
        type: 'ok',
        text: settings.allowTeacherSelfRegister
          ? 'Đã lưu cài đặt: Đang MỞ cho phép Giáo viên tự đăng ký.'
          : 'Đã lưu cài đặt: Đang KHÓA toàn bộ chức năng tự đăng ký tài khoản.',
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleClearInviteCode = async () => {
    setSavingSettings(true);
    setNotice(null);
    try {
      const payload: SystemAuthSettings = {
        ...settings,
        inviteCodeHash: '',
        hasInviteCode: false,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'system_settings', 'auth'), payload, { merge: true });
      setSettings(payload);
      setNotice({ type: 'ok', text: 'Đã xóa mã mời Giáo viên.' });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const emailClean = teacherEmail.trim().toLowerCase();
    if (!teacherName.trim() || !emailClean.includes('@') || teacherPassword.length < 6) {
      setNotice({
        type: 'err',
        text: 'Vui lòng nhập đầy đủ Họ tên, Email hợp lệ và Mật khẩu khởi tạo tối thiểu 6 ký tự.',
      });
      return;
    }

    setCreatingTeacher(true);
    try {
      const { uid, error } = await createManagedAuthAccount(
        emailClean,
        teacherPassword,
        teacherName.trim()
      );
      if (!uid) {
        setNotice({ type: 'err', text: formatFirebaseAuthError(error) });
        return;
      }

      const newTeacher: UserAccount = {
        uid,
        name: teacherName.trim(),
        email: emailClean,
        role: 'teacher',
        schoolName: teacherSchool.trim() || 'Trường Tiểu học',
        createdBy: currentUser?.uid,
        disabled: false,
        pendingApproval: false,
        stars: 0,
        streakDays: 1,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', uid), newTeacher);
      setUsers((prev) => [newTeacher, ...prev]);
      setNotice({
        type: 'ok',
        text: `Đã cấp tài khoản Giáo viên "${newTeacher.name}" (${newTeacher.email}) thành công!`,
      });
      setTeacherName('');
      setTeacherEmail('');
      setTeacherPassword('');
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    } finally {
      setCreatingTeacher(false);
    }
  };

  const handleToggleDisabled = async (target: UserAccount) => {
    setNotice(null);
    const nextDisabled = !target.disabled;
    try {
      await updateDoc(doc(db, 'users', target.uid), { disabled: nextDisabled });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, disabled: nextDisabled } : u))
      );
      setNotice({
        type: 'ok',
        text: nextDisabled
          ? `Đã tạm khóa tài khoản ${target.name}.`
          : `Đã mở khóa tài khoản ${target.name}.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    }
  };

  const handleApproveTeacher = async (target: UserAccount) => {
    setNotice(null);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        pendingApproval: false,
        disabled: false,
      });
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === target.uid ? { ...u, pendingApproval: false, disabled: false } : u
        )
      );
      setNotice({ type: 'ok', text: `Đã phê duyệt tài khoản Giáo viên ${target.name}!` });
    } catch (err) {
      setNotice({ type: 'err', text: formatFirebaseAuthError(err) });
    }
  };

  if (!visible || !isAdmin) return null;

  const teachers = users.filter((u) => u.role === 'teacher');
  const students = users.filter((u) => u.role === 'student');
  const pendingCount = teachers.filter((t) => t.pendingApproval).length;

  const panelBody = (
      <div
        className={
          embedded
            ? 'bg-white border border-slate-200 rounded-2xl w-full flex flex-col overflow-hidden'
            : 'bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl'
        }
      >
        {/* Header */}
        <div
          className={
            embedded
              ? 'px-6 py-5 border-b border-slate-200 bg-white flex items-center justify-between'
              : 'bg-indigo-700 px-6 py-5 text-white flex items-center justify-between'
          }
        >
          <div className="flex items-center gap-3">
            <div
              className={
                embedded
                  ? 'w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center'
                  : 'w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center'
              }
            >
              <Shield className={embedded ? 'w-5 h-5 text-indigo-700' : 'w-6 h-6 text-amber-300'} />
            </div>
            <div>
              <h2 className={embedded ? 'text-lg font-bold text-slate-900' : 'text-lg font-bold'}>
                Bảng Quản Trị Hệ Thống (Admin)
              </h2>
              <p className={embedded ? 'text-xs text-slate-500' : 'text-xs text-indigo-100'}>
                Quản trị viên: {currentUser?.email} · Toàn quyền cấp tài khoản &amp; kiểm soát đăng ký
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAdminData}
              className={
                embedded
                  ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer'
                  : 'p-2 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer'
              }
              title="Làm mới dữ liệu"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {embedded && <span>Làm mới</span>}
            </button>
            {!embedded && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap items-center gap-2 px-6 py-3 bg-slate-50 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('teachers')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'teachers'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Quản lý Giáo viên ({teachers.length})</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-amber-500 text-white rounded-full">
                {pendingCount} chờ duyệt
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Cài đặt Khóa / Mở Đăng Ký</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'students'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Danh sách Học sinh ({students.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {notice && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                notice.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              {notice.type === 'ok' && <Check className="w-4 h-4 shrink-0" />}
              <span>{notice.text}</span>
            </div>
          )}

          {activeTab === 'teachers' && (
            <div className="space-y-6">
              {/* Create Teacher Form */}
              <form
                onSubmit={handleCreateTeacher}
                className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-indigo-700" />
                  <h3 className="text-sm font-bold text-indigo-950">
                    Cấp tài khoản mới cho Giáo viên
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Họ và tên Giáo viên
                    </label>
                    <input
                      type="text"
                      required
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      placeholder="VD: Cô Nguyễn Thị Lan"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Trường Tiểu học
                    </label>
                    <input
                      type="text"
                      required
                      value={teacherSchool}
                      onChange={(e) => setTeacherSchool(e.target.value)}
                      placeholder="VD: Tiểu học Lương Thế Vinh"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email đăng nhập của Giáo viên
                    </label>
                    <input
                      type="email"
                      required
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      placeholder="giaovien@gmail.com"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mật khẩu khởi tạo (từ 6 ký tự)
                    </label>
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={teacherPassword}
                      onChange={(e) => setTeacherPassword(e.target.value)}
                      placeholder="VD: GiaoVien@2026"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={creatingTeacher}
                    className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {creatingTeacher ? 'Đang khởi tạo...' : 'Tạo Tài Khoản Giáo Viên'}
                  </button>
                </div>
              </form>

              {/* Teachers List */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900">
                  Danh sách Giáo viên trong hệ thống ({teachers.length})
                </h4>
                {teachers.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-slate-200">
                    Chưa có tài khoản Giáo viên nào. Admin hãy tạo tài khoản đầu tiên ở khung phía trên.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                    {teachers.map((t) => (
                      <div
                        key={t.uid}
                        className="p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-slate-900">{t.name}</p>
                            {t.pendingApproval && (
                              <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-100 text-amber-800 rounded-md">
                                Chờ phê duyệt
                              </span>
                            )}
                            {t.disabled && (
                              <span className="px-2 py-0.5 text-[11px] font-bold bg-rose-100 text-rose-700 rounded-md">
                                Đang khóa
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {t.email} · {t.schoolName}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {t.pendingApproval && (
                            <button
                              type="button"
                              onClick={() => handleApproveTeacher(t)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Phê duyệt</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleDisabled(t)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                              t.disabled
                                ? 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            }`}
                          >
                            {t.disabled ? (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Mở khóa</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Tạm khóa</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Công tắc Kiểm soát Tự Đăng Ký (Phương án 2)
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Thầy/cô có thể chủ động khóa hoặc mở chức năng tự đăng ký của Giáo viên bất cứ lúc nào. Tài khoản <strong>Học sinh luôn bị khóa tự đăng ký</strong> (chỉ do Giáo viên hoặc Admin cấp theo lớp).
                  </p>
                </div>

                <label className="flex items-start gap-3 p-4 bg-white border border-slate-200 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.allowTeacherSelfRegister}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, allowTeacherSelfRegister: e.target.checked }))
                    }
                    className="w-4 h-4 mt-0.5 text-indigo-600 rounded border-slate-300 cursor-pointer"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Cho phép Giáo viên tự đăng ký tài khoản ngoài màn hình Đăng nhập
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {settings.allowTeacherSelfRegister
                        ? 'ĐANG MỞ: Màn hình đăng nhập sẽ hiện nút "Đăng ký dành cho Giáo viên".'
                        : 'ĐANG KHÓA (Khuyên dùng khi dùng Firebase cá nhân): Chỉ Admin mới tạo được tài khoản Giáo viên.'}
                    </p>
                  </div>
                </label>

                {settings.allowTeacherSelfRegister && (
                  <div className="space-y-4 pl-2 border-l-2 border-indigo-200 ml-2">
                    <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.requireAdminApproval}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, requireAdminApproval: e.target.checked }))
                        }
                        className="w-4 h-4 mt-0.5 text-indigo-600 rounded border-slate-300 cursor-pointer"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          Bắt buộc Admin phê duyệt trước khi Giáo viên được đăng nhập
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Giáo viên tự đăng ký xong phải chờ Admin bấm nút Phê duyệt trong danh sách Giáo viên.
                        </p>
                      </div>
                    </label>

                    <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-slate-900">
                          Mã mời bảo mật cho Giáo viên (Tùy chọn)
                        </label>
                        {settings.hasInviteCode && (
                          <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-800 rounded">
                            Đang bật mã mời
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={newInviteCode}
                        onChange={(e) => setNewInviteCode(e.target.value)}
                        placeholder={
                          settings.hasInviteCode
                            ? 'Nhập mã mới để thay đổi (để trống nếu giữ nguyên)'
                            : 'VD: GV2026-HOCTOT4'
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none font-mono"
                      />
                      {settings.hasInviteCode && (
                        <button
                          type="button"
                          onClick={handleClearInviteCode}
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          Xóa yêu cầu mã mời
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {savingSettings ? 'Đang lưu...' : 'Lưu Cài Đặt Đăng Ký'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'students' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Toàn bộ tài khoản Học sinh ({students.length})
                </h4>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <School className="w-3.5 h-3.5" />
                  Tạo học sinh mới tại mục &ldquo;Quản lý Lớp &amp; Kỳ thi&rdquo;
                </span>
              </div>

              {students.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  Chưa có học sinh nào được tạo.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  {students.map((st) => (
                    <div
                      key={st.uid}
                      className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900 text-sm">
                          {st.name}{' '}
                          {st.className && (
                            <span className="ml-1 px-2 py-0.5 text-[11px] bg-sky-100 text-sky-800 rounded">
                              {st.className}
                            </span>
                          )}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          Tên đăng nhập: <strong className="font-mono text-slate-700">{getDisplayLoginId(st.email, st.username)}</strong>
                          {st.dateOfBirth ? ` · NS: ${formatDateVN(st.dateOfBirth)}` : ''}
                          {st.schoolName ? ` · ${st.schoolName}` : ''} · {st.stars} ⭐
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleDisabled(st)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                          st.disabled
                            ? 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {st.disabled ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Mở khóa</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Tạm khóa</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
  );

  if (embedded) {
    return panelBody;
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      {panelBody}
    </div>
  );
};
