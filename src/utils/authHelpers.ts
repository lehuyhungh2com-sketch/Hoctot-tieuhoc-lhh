export const ADMIN_EMAIL = 'lehuyhung.h2com@gmail.com';
export const STUDENT_EMAIL_DOMAIN = 'hoctot4.local';
export const DEFAULT_STUDENT_PASSWORD = 'Abcd@1234';

/**
 * Format ISO date (YYYY-MM-DD) into Vietnamese dd/mm/yyyy display string.
 */
export function formatDateVN(isoDate?: string): string {
  if (!isoDate) return '—';
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Parse dd/mm/yyyy or yyyy-mm-dd into ISO YYYY-MM-DD string (returns '' if invalid).
 */
export function parseDateVNToIso(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }
  const vnMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (vnMatch) {
    const day = vnMatch[1].padStart(2, '0');
    const month = vnMatch[2].padStart(2, '0');
    const year = vnMatch[3];
    return `${year}-${month}-${day}`;
  }
  return '';
}

/**
 * Strip Vietnamese diacritics and non-alphanumeric chars for generating clean student usernames.
 */
export function removeVietnameseAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Generate a short student login username from class code and full name.
 * Example: ("4A1", "Nguyễn Minh Quân") -> "4a1.minhquan"
 */
export function buildStudentUsername(classCode: string, fullName: string, suffix?: string): string {
  const cleanClass = removeVietnameseAccents(classCode).replace(/[^a-z0-9]/g, '') || 'hs';
  const parts = removeVietnameseAccents(fullName)
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let nameSlug = 'hocsinh';
  if (parts.length >= 2) {
    // Use last 2 words (e.g., "minhquan") so names are short and easy for 4th graders to type
    nameSlug = `${parts[parts.length - 2]}${parts[parts.length - 1]}`;
  } else if (parts.length === 1) {
    nameSlug = parts[0];
  }

  const base = `${cleanClass}.${nameSlug}`;
  return suffix ? `${base}${suffix}` : base;
}

/**
 * Convert a user's login input (either a real email or a short student username like "4a1.minhquan")
 * into a valid Firebase Authentication email address.
 */
export function normalizeLoginToEmail(identifier: string): string {
  const cleaned = identifier.trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned.includes('@')) {
    return cleaned;
  }
  const safeUser = removeVietnameseAccents(cleaned).replace(/[^a-z0-9._-]/g, '');
  return safeUser ? `${safeUser}@${STUDENT_EMAIL_DOMAIN}` : '';
}

/**
 * Extract the friendly display login ID (shows short username for students, full email for teachers/admin).
 */
export function getDisplayLoginId(email: string, username?: string): string {
  if (username) return username;
  if (email.endsWith(`@${STUDENT_EMAIL_DOMAIN}`)) {
    return email.slice(0, -(STUDENT_EMAIL_DOMAIN.length + 1));
  }
  return email;
}

/**
 * Compute SHA-256 hex digest in browser Web Crypto API for verifying optional teacher invite codes
 * without exposing raw codes in public Firestore config.
 */
export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text.trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Translate Firebase Auth error codes into clear, friendly Vietnamese messages.
 */
export function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const msg = err instanceof Error ? err.message : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Tên đăng nhập/Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại!';
    case 'auth/invalid-email':
      return 'Tên đăng nhập hoặc Email không đúng định dạng.';
    case 'auth/email-already-in-use':
      return 'Tài khoản này đã tồn tại trong hệ thống.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu. Vui lòng nhập ít nhất 6 ký tự.';
    case 'auth/too-many-requests':
      return 'Bạn đã thử đăng nhập sai quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.';
    case 'auth/configuration-not-found':
      return 'Dự án Firebase chưa kích hoạt dịch vụ Authentication. Vào Firebase Console → Build → Authentication → bấm "Get started" → bật Email/Password.';
    case 'auth/operation-not-allowed':
      return 'Chức năng đăng nhập Email/Mật khẩu chưa được bật trong Firebase Console (Authentication → Sign-in method).';
    case 'auth/network-request-failed':
      return 'Không có kết nối mạng. Vui lòng kiểm tra Wi-Fi / Internet rồi thử lại.';
    case 'auth/requires-recent-login':
      return 'Vì lý do bảo mật, vui lòng đăng xuất và đăng nhập lại trước khi đổi mật khẩu.';
    default:
      if (msg.includes('Missing or insufficient permissions') || code === 'permission-denied') {
        return 'Thiếu quyền truy cập Firestore. Vui lòng kiểm tra lại Firestore Rules trong Firebase Console.';
      }
      return msg || 'Không thể đăng nhập. Vui lòng thử lại sau.';
  }
}

export function getRoleLabel(role: 'admin' | 'teacher' | 'student'): string {
  if (role === 'admin') return 'Quản trị viên (Admin)';
  if (role === 'teacher') return 'Giáo viên';
  return 'Học sinh';
}
