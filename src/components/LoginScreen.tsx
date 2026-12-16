import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  School,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { PublicAnnouncement, SystemAuthSettings, UserAccount } from '../types';
import { auth, db } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  formatDateVN,
  formatFirebaseAuthError,
  normalizeLoginToEmail,
  sha256Hex,
} from '../utils/authHelpers';
import { getDeadlineBadgeInfo, getSubjectDisplayName } from '../utils/contestHelpers';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

interface LoginScreenProps {
  onLoginSuccess: (user: UserAccount) => void;
}

const DEFAULT_AUTH_SETTINGS: SystemAuthSettings = {
  allowTeacherSelfRegister: false,
  requireAdminApproval: true,
  hasInviteCode: false,
  adminBootstrapped: false,
};

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [authSettings, setAuthSettings] = useState<SystemAuthSettings>(DEFAULT_AUTH_SETTINGS);
  const [viewMode, setViewMode] = useState<'login' | 'teacher_register'>('login');

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Teacher self-register form state (only visible when Admin unlocks allowTeacherSelfRegister)
  const [regName, setRegName] = useState('');
  const [regSchool, setRegSchool] = useState('Tiểu học Lương Thế Vinh');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regInviteCode, setRegInviteCode] = useState('');

  // Status messages & one-time Admin first-run bootstrap trigger
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAdminBootstrap, setShowAdminBootstrap] = useState(false);
  const [announcements, setAnnouncements] = useState<PublicAnnouncement[]>([]);

  useEffect(() => {
    let active = true;
    const loadSettingsAndNotices = async () => {
      try {
        const snap = await getDoc(doc(db, 'system_settings', 'auth'));
        if (active && snap.exists()) {
          const data = snap.data() as Partial<SystemAuthSettings>;
          setAuthSettings({
            allowTeacherSelfRegister: Boolean(data.allowTeacherSelfRegister),
            requireAdminApproval: data.requireAdminApproval !== false,
            inviteCodeHash: data.inviteCodeHash,
            hasInviteCode: Boolean(data.hasInviteCode && data.inviteCodeHash),
            adminBootstrapped: Boolean(data.adminBootstrapped),
          });
        }
      } catch {
        // Default stays strictly locked (allowTeacherSelfRegister: false)
      }

      try {
        const noticeSnap = await getDocs(query(collection(db, 'public_announcements'), limit(12)));
        if (!active) return;
        const todayStr = new Date().toISOString().slice(0, 10);
        const list: PublicAnnouncement[] = [];
        noticeSnap.forEach((d) => {
          const item = { id: d.id, ...(d.data() as Omit<PublicAnnouncement, 'id'>) };
          if (!item.endDate || item.endDate >= todayStr) {
            list.push(item);
          }
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setAnnouncements(list.slice(0, 6));
      } catch {
        // Silently ignore if public_announcements rule is not yet deployed on personal Firebase
      }
    };
    loadSettingsAndNotices();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setShowAdminBootstrap(false);

    const normalizedEmail = normalizeLoginToEmail(identifier);
    if (!normalizedEmail || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ Tên đăng nhập / Email và Mật khẩu.');
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      const isOwnerAdmin = cred.user.email?.toLowerCase() === ADMIN_EMAIL;

      const userRef = doc(db, 'users', cred.user.uid);
      const userSnap = await getDoc(userRef);

      let userAcc: UserAccount;
      if (userSnap.exists()) {
        const data = userSnap.data() as UserAccount;
        if (!isOwnerAdmin && data.disabled) {
          await signOut(auth);
          setErrorMsg('Tài khoản của bạn hiện đang bị tạm khóa. Vui lòng liên hệ Quản trị viên hoặc Giáo viên.');
          return;
        }
        if (!isOwnerAdmin && data.pendingApproval) {
          await signOut(auth);
          setErrorMsg('Tài khoản Giáo viên của thầy/cô đang chờ Quản trị viên phê duyệt. Vui lòng quay lại sau.');
          return;
        }
        userAcc = {
          ...data,
          uid: cred.user.uid,
          role: isOwnerAdmin ? 'admin' : data.role,
        };
        if (isOwnerAdmin && data.role !== 'admin') {
          await setDoc(userRef, { role: 'admin' }, { merge: true }).catch(() => {});
        }
      } else {
        if (!isOwnerAdmin) {
          await signOut(auth);
          setErrorMsg('Tài khoản chưa được thiết lập hồ sơ trong hệ thống. Vui lòng liên hệ Quản trị viên hoặc Giáo viên.');
          return;
        }
        userAcc = {
          uid: cred.user.uid,
          name: cred.user.displayName || 'Quản trị viên Hệ thống',
          email: ADMIN_EMAIL,
          role: 'admin',
          schoolName: 'Quản trị Học Tốt 4',
          stars: 0,
          streakDays: 1,
          createdAt: new Date().toISOString(),
        };
        await setDoc(userRef, userAcc, { merge: true }).catch(() => {});
      }

      if (isOwnerAdmin && !authSettings.adminBootstrapped) {
        await setDoc(
          doc(db, 'system_settings', 'auth'),
          {
            allowTeacherSelfRegister: authSettings.allowTeacherSelfRegister,
            requireAdminApproval: authSettings.requireAdminApproval,
            adminBootstrapped: true,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        ).catch(() => {});
      }

      onLoginSuccess(userAcc);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const isTryingAdmin = normalizedEmail === ADMIN_EMAIL;

      if (
        isTryingAdmin &&
        !authSettings.adminBootstrapped &&
        (code === 'auth/user-not-found' || code === 'auth/invalid-credential')
      ) {
        setShowAdminBootstrap(true);
        setErrorMsg(
          'Tài khoản Quản trị viên (lehuyhung.h2com@gmail.com) chưa được tạo trên Firebase Auth hoặc sai mật khẩu. Nếu đây là lần đầu thiết lập, bấm nút bên dưới để kích hoạt tài khoản Admin với mật khẩu vừa nhập.'
        );
      } else {
        setErrorMsg(formatFirebaseAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * One-time first-run Admin account activation on the user's Firebase Auth project.
   * Firebase enforces email uniqueness, so once lehuyhung.h2com@gmail.com exists in Firebase Auth,
   * this path can never overwrite or bypass an existing Admin account.
   */
  const handleBootstrapAdmin = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    const normalizedEmail = normalizeLoginToEmail(identifier);
    if (normalizedEmail !== ADMIN_EMAIL) return;
    if (password.length < 6) {
      setErrorMsg('Mật khẩu Admin cần có ít nhất 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, password);
      await updateProfile(cred.user, { displayName: 'Quản trị viên (Admin)' });

      const adminUser: UserAccount = {
        uid: cred.user.uid,
        name: 'Quản trị viên (Admin)',
        email: ADMIN_EMAIL,
        role: 'admin',
        schoolName: 'Quản trị Học Tốt 4',
        stars: 0,
        streakDays: 1,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), adminUser);
      await setDoc(
        doc(db, 'system_settings', 'auth'),
        {
          allowTeacherSelfRegister: false,
          requireAdminApproval: true,
          hasInviteCode: false,
          adminBootstrapped: true,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      onLoginSuccess(adminUser);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/email-already-in-use') {
        setShowAdminBootstrap(false);
        setErrorMsg('Tài khoản Admin đã tồn tại trên Firebase. Vui lòng nhập đúng mật khẩu đã tạo để đăng nhập.');
      } else {
        setErrorMsg(formatFirebaseAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!authSettings.allowTeacherSelfRegister) {
      setErrorMsg('Chức năng tự đăng ký Giáo viên hiện đang bị Quản trị viên khóa.');
      return;
    }

    const emailClean = regEmail.trim().toLowerCase();
    if (!regName.trim() || !emailClean.includes('@') || regPassword.length < 6) {
      setErrorMsg('Vui lòng nhập đầy đủ Họ tên, Email hợp lệ và Mật khẩu từ 6 ký tự trở lên.');
      return;
    }

    if (authSettings.hasInviteCode && authSettings.inviteCodeHash) {
      const enteredHash = await sha256Hex(regInviteCode);
      if (enteredHash !== authSettings.inviteCodeHash) {
        setErrorMsg('Mã mời Giáo viên không chính xác. Vui lòng liên hệ Quản trị viên để nhận mã mời.');
        return;
      }
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, emailClean, regPassword);
      await updateProfile(cred.user, { displayName: regName.trim() });

      const newTeacher: UserAccount = {
        uid: cred.user.uid,
        name: regName.trim(),
        email: emailClean,
        role: 'teacher',
        schoolName: regSchool.trim() || 'Trường Tiểu học',
        pendingApproval: authSettings.requireAdminApproval,
        disabled: false,
        stars: 0,
        streakDays: 1,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), newTeacher);

      if (authSettings.requireAdminApproval) {
        await signOut(auth);
        setViewMode('login');
        setIdentifier(emailClean);
        setPassword('');
        setInfoMsg(
          'Đăng ký tài khoản Giáo viên thành công! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.'
        );
      } else {
        onLoginSuccess(newTeacher);
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-700 via-indigo-800 to-slate-900 flex flex-col items-center justify-center p-4 gap-5">
      <div
        className={`w-full ${
          announcements.length > 0
            ? 'max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
            : 'max-w-md'
        }`}
      >
        <div
          className={`bg-white border border-slate-200 rounded-3xl w-full overflow-hidden shadow-2xl flex flex-col ${
            announcements.length > 0 ? 'lg:col-span-6' : ''
          }`}
        >
        {/* Header */}
        <div className="bg-sky-700 px-7 py-6 text-white text-center space-y-2.5">
          <img
            src="/pwa-192x192.png"
            alt="Biểu tượng ứng dụng Học Tốt 4"
            className="w-16 h-16 rounded-2xl mx-auto shadow-lg ring-2 ring-white/30 object-cover bg-white"
          />
          <h1 className="text-2xl font-bold font-display">Học Tốt Lớp 4</h1>
          <p className="text-xs text-sky-100">
            Cổng Đăng Nhập Dành Cho Quản Trị Viên, Giáo Viên &amp; Học Sinh
          </p>
        </div>

        {/* Body */}
        <div className="p-7 space-y-5">
          {viewMode === 'login' ? (
            <>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tên đăng nhập (Học sinh) hoặc Email (GV / Admin)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        setShowAdminBootstrap(false);
                      }}
                      placeholder="VD: 4a1.minhquan hoặc email@gmail.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:ring-2 focus:ring-sky-100 focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Học sinh chỉ cần nhập tên đăng nhập ngắn do cô giáo cấp (không cần gõ @gmail.com).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu của bạn"
                      className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:ring-2 focus:ring-sky-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {infoMsg && (
                  <div className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    {infoMsg}
                  </div>
                )}

                {errorMsg && (
                  <div className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2.5">
                    <p>{errorMsg}</p>
                    {showAdminBootstrap && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={handleBootstrapAdmin}
                        className="w-full py-2 px-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Kích hoạt tài khoản Admin lần đầu ngay</span>
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? 'Đang kiểm tra tài khoản...' : 'Đăng Nhập Vào Phần Mềm'}</span>
                </button>
              </form>

              {/* Access Policy Notice */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Quy định tài khoản hệ thống</span>
                </div>
                <p className="leading-relaxed">
                  • <strong>Học sinh</strong> không tự đăng ký — sử dụng tài khoản do Giáo viên chủ nhiệm cấp theo lớp.
                </p>
                {authSettings.allowTeacherSelfRegister ? (
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setInfoMsg(null);
                        setViewMode('teacher_register');
                      }}
                      className="w-full py-2 px-3 text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Đăng ký tài khoản dành cho Giáo viên</span>
                    </button>
                  </div>
                ) : (
                  <p className="leading-relaxed">
                    • Chức năng tự đăng ký <strong>Giáo viên</strong> hiện đang tạm khóa. Vui lòng liên hệ Quản trị viên để được cấp tài khoản.
                  </p>
                )}
              </div>

              {/* Install App Shortcut Button */}
              <PWAInstallButton variant="full" showGuideFallback />
            </>
          ) : (
            /* Teacher Self-Registration Form (strictly unlocked only by Admin toggle) */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-sky-600" />
                  <span>Đăng ký tài khoản Giáo viên</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setViewMode('login');
                  }}
                  className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                >
                  ← Quay lại đăng nhập
                </button>
              </div>

              <form onSubmit={handleTeacherRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên Giáo viên</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="VD: Cô Nguyễn Thị Lan"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Trường Tiểu học công tác</label>
                  <div className="relative">
                    <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={regSchool}
                      onChange={(e) => setRegSchool(e.target.value)}
                      placeholder="VD: Tiểu học Lương Thế Vinh"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Giáo viên</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="giaovien@gmail.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu (từ 6 ký tự)</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                {authSettings.hasInviteCode && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mã mời của Quản trị viên
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={regInviteCode}
                        onChange={(e) => setRegInviteCode(e.target.value)}
                        placeholder="Nhập mã mời được Admin cấp"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-sky-600 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Đang gửi đăng ký...' : 'Đăng Ký Tài Khoản Giáo Viên'}
                </button>
              </form>
            </div>
          )}
        </div>
        </div>

        {/* Public Assignment Reminder Board (Non-PII: only class/title/deadline) */}
        {announcements.length > 0 && (
          <div className="lg:col-span-6 bg-white/95 backdrop-blur-md border border-white/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-amber-500 px-6 py-4 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">Thông Báo Bài Tập &amp; Kỳ Thi Đang Mở</h2>
                  <p className="text-[11px] text-amber-100">
                    Con hãy đăng nhập tài khoản cô cấp để vào làm bài đúng hạn nhé!
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white/20 text-xs font-extrabold shrink-0">
                {announcements.length} bài mới
              </span>
            </div>

            <div className="p-5 space-y-3 max-h-[460px] overflow-y-auto">
              {announcements.map((item) => {
                const dueInfo = getDeadlineBadgeInfo(item.endDate);
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-100 text-sky-800">
                          {getSubjectDisplayName(item.subject)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-100 text-indigo-800">
                          {item.targetLabel}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          dueInfo.urgent
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {dueInfo.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                      <span>GV: {item.teacherName}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {item.questionCount} câu · {item.durationMinutes} phút
                      </span>
                      {item.endDate && (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                          <Calendar className="w-3 h-3 text-amber-600" />
                          Hạn: {formatDateVN(item.endDate)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Author Copyright Notice */}
      <footer className="text-center text-xs text-sky-100/90 px-4">
        © Bản quyền tác giả:{' '}
        <strong className="font-semibold text-white">
          Lê Huy Hùng – GV Trường THCS Lê Hữu Lập
        </strong>
      </footer>

      <OfflineIndicator />
    </div>
  );
};
