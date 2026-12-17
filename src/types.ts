export type Subject = 'math' | 'vietnamese' | 'english';
export type Semester = 'all' | 'hk1' | 'hk2';
export type Difficulty = 'basic' | 'advanced';

/** 3 Mức độ nhận thức chuẩn Thông tư 27/2020/TT-BGDĐT */
export type CognitiveLevel = 1 | 2 | 3; // 1: Nhận biết, 2: Kết nối, 3: Vận dụng

/** 2 Phần cấu trúc bài kiểm tra định kỳ chuẩn Thông tư 27 */
export type ExamPart = 'trac_nghiem' | 'tu_luan';

/** Các dạng câu hỏi & bài tập được quy định trong TT 27/2020/TT-BGDĐT */
export type QuestionType =
  | 'mcq'            // Trắc nghiệm nhiều lựa chọn (A, B, C, D)
  | 'true_false'     // Trắc nghiệm Đúng - Sai (Đ / S)
  | 'matching'       // Trắc nghiệm Nối / Ghép đôi (Cột A - Cột B)
  | 'fill'           // Trắc nghiệm Điền khuyết / Điền số, từ vào chỗ trống
  | 'reorder'        // Trắc nghiệm Sắp xếp thứ tự (số từ bé đến lớn, hoặc ghép từ thành câu)
  | 'essay_calc'     // Tự luận: Đặt tính rồi tính / Tính toán nhiều bước
  | 'essay_problem'  // Tự luận: Giải bài toán có lời văn (Lời giải - Phép tính - Đáp số)
  | 'essay_writing'; // Tự luận: Viết câu / Viết đoạn văn hoàn chỉnh (Tiếng Việt & Tiếng Anh)

export interface TrueFalseItem {
  id: string;
  statement: string;
  answer: 'Đ' | 'S';
  explanation?: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface CalculationLayout {
  operation: '+' | '-' | '×' | ':';
  num1: string | number;
  num2: string | number;
  expectedResult?: string | number;
}

export interface ProblemStep {
  label: string;
  placeholder?: string;
}

export type VisualDiagram =
  | { kind: 'protractor'; angle: number; label?: string }
  | { kind: 'angle_clock'; hour: number; minute: number; label?: string }
  | { kind: 'balance_scale'; leftLabel: string; rightLabel: string; leftWeight?: number; rightWeight?: number }
  | { kind: 'fraction_bar'; numerator: number; denominator: number; compareNumerator?: number; compareDenominator?: number; label?: string }
  | { kind: 'parallelogram'; base: number; height: number; unit: string; slantLabel?: string }
  | { kind: 'rhombus'; d1: number; d2: number; unit: string }
  | { kind: 'bar_chart'; title: string; unit: string; bars: { label: string; value: number; color?: string }[] }
  | { kind: 'lines_relation'; relation: 'perpendicular' | 'parallel'; labelA: string; labelB: string }
  | { kind: 'rectangle_area'; width: number; height: number; unit: string };

export interface Question {
  id: string;
  subject: Subject;
  topic: string;
  semester?: 'hk1' | 'hk2';
  week?: number;
  level: Difficulty;
  /** Mức độ nhận thức theo TT 27/2020: 1: Nhận biết, 2: Kết nối, 3: Vận dụng */
  cognitiveLevel?: CognitiveLevel;
  /** Phân loại bài kiểm tra: Trắc nghiệm khách quan hoặc Tự luận */
  part?: ExamPart;
  type: QuestionType;
  prompt: string;
  /** For English questions: optional audio text to speak if different from prompt */
  speakText?: string;
  /** For English reading comprehension: optional short passage */
  passage?: string;
  /** For MCQ options, or word tokens for 'reorder' */
  options?: string[];
  answer: string;
  /** Acceptable alternative answers for fill-in-the-blank or essay */
  acceptableAnswers?: string[];
  hint: string;
  explanation: string;
  visual?: VisualDiagram;
  isAiGenerated?: boolean;

  // Dữ liệu mở rộng cho các dạng bài tập theo Thông tư 27/2020/TT-BGDĐT:
  trueFalseItems?: TrueFalseItem[];
  matchingPairs?: MatchingPair[];
  calcLayout?: CalculationLayout;
  problemSteps?: ProblemStep[];
}

export interface WeekLessonPeriodDetail {
  ppct: number;
  week: number;
  title: string;
  page?: number;
}

export interface WeekLesson {
  id: string;
  subject: Subject;
  semester: 'hk1' | 'hk2';
  week: number;
  /** End week if a lesson spans across two consecutive weeks in PPCT */
  weekEnd?: number;
  lessonNumber?: number;
  page?: number;
  /** Total periods assigned to this lesson in PPCT */
  periods?: number;
  /** PPCT period range label, e.g. "Tiết 1–2" */
  ppctRange?: string;
  /** Curriculum theme / unit name from PPCT, e.g. "Chủ đề 1: Ôn tập và bổ sung" */
  theme?: string;
  /** Breakdown of individual periods from PPCT */
  periodDetails?: WeekLessonPeriodDetail[];
  title: string;
  topic: string;
  summary: string;
  questions: Question[];
}

export interface ScannedWorksheet {
  id: string;
  title: string;
  subject: Subject;
  createdAt: string;
  summary?: string;
  sourceFileName?: string;
  imageThumbnail?: string;
  questions: Question[];
}

export type ActivitySource = 'practice' | 'mock_exam' | 'arena_60s' | 'contest';

export interface AttemptRecord {
  id: string;
  userId?: string;
  studentName?: string;
  classId?: string;
  className?: string;
  schoolName?: string;
  lessonId?: string;
  lessonTitle?: string;
  source?: ActivitySource;
  questionId: string;
  subject: Subject;
  topic: string;
  prompt: string;
  studentAnswer: string;
  expectedAnswer: string;
  isCorrect: boolean;
  starsEarned: number;
  pointsEarned?: number;
  score?: number;
  total?: number;
  usedHint: boolean;
  timestamp: string;
}

export interface LessonProgressRecord {
  id: string;
  userId: string;
  studentName: string;
  classId: string;
  className: string;
  schoolName: string;
  subject: Subject;
  lessonId: string;
  lessonTitle: string;
  totalQuestions: number;
  completedQuestionIds: string[];
  correctCount: number;
  attemptCount: number;
  accuracy: number;
  starsEarned: number;
  pointsEarned: number;
  updatedAt: string;
}

export interface StudentProfile {
  studentName: string;
  schoolName: string;
  stars: number;
  competitionPoints?: number;
  streakDays: number;
  lastActiveDate: string;
}

export interface AppBackupData {
  version: number;
  exportedAt: string;
  profile: StudentProfile;
  completedQuestionIds: string[];
  attempts: AttemptRecord[];
  worksheets: ScannedWorksheet[];
}

export type UserRole = 'admin' | 'teacher' | 'student';

export interface UserAccount {
  uid: string;
  name: string;
  email: string;
  /** Short username for elementary students (e.g. "4a1.minhquan") */
  username?: string;
  /** Date of birth in ISO YYYY-MM-DD format */
  dateOfBirth?: string;
  role: UserRole;
  schoolName: string;
  classId?: string;
  className?: string;
  createdBy?: string;
  disabled?: boolean;
  pendingApproval?: boolean;
  stars: number;
  /** Persistent competition points synced in Firestore */
  competitionPoints?: number;
  totalAttempts?: number;
  correctAttempts?: number;
  contestsCount?: number;
  mockExamsCount?: number;
  arenaGamesCount?: number;
  completedQuestionIds?: string[];
  streakDays: number;
  lastActiveDate?: string;
  /** Auto-resume tracking for student's most recent lesson */
  lastActiveSubject?: Subject;
  lastMathLessonId?: string;
  lastVietnameseLessonId?: string;
  lastEnglishLessonId?: string;
  lastLessonId?: string;
  lastLessonUpdatedAt?: string;
  tutoringWorksheets?: ScannedWorksheet[];
  createdAt?: string;
}

export interface SystemAuthSettings {
  allowTeacherSelfRegister: boolean;
  requireAdminApproval: boolean;
  /** Optional SHA-256 hex hash of teacher invite code */
  inviteCodeHash?: string;
  hasInviteCode?: boolean;
  adminBootstrapped?: boolean;
  updatedAt?: string;
}

export interface Classroom {
  id: string;
  name: string; // e.g. "Lớp 4A1"
  schoolName?: string;
  teacherId: string;
  teacherName: string;
  classCode: string; // e.g. "4A1"
  studentIds: string[];
}

export type ContestExamType =
  | 'lesson_range'
  | 'topic'
  | 'midterm_hk1'
  | 'final_hk1'
  | 'midterm_hk2'
  | 'final_hk2'
  | 'custom_lessons'
  | 'from_file';

export type ContestAssignTarget = 'all' | 'class' | 'student_group' | 'individual';

export type ContestAnswerReviewMode = 'hints_only' | 'score_only' | 'full_after_submit';

export interface ContestItem {
  id: string;
  title: string;
  subject: Subject;
  examType?: ContestExamType;
  scopeLabel?: string;
  sourceFileName?: string;
  difficultyFilter?: 'all' | 'basic' | 'advanced';
  durationMinutes?: number;
  /** Controls whether students see correct answers immediately after submitting */
  answerReviewMode?: ContestAnswerReviewMode;
  /** Optional: automatically unlock full answers once endDate has passed */
  revealAnswersAfterDeadline?: boolean;
  /** Optional: teacher can temporarily close/lock exam submissions */
  isLocked?: boolean;
  /** Shuffle question order for each student / attempt (default true) */
  shuffleQuestions?: boolean;
  /** Shuffle MCQ option order A/B/C/D for each student / attempt (default true) */
  shuffleOptions?: boolean;
  /** When true, stored in teacher's reusable template library and hidden from students */
  isTemplate?: boolean;
  teacherId: string;
  teacherName: string;
  assignTargetType?: ContestAssignTarget;
  classId?: string; // Assigned class ID or 'all'
  className?: string;
  assignedStudentIds?: string[];
  assignedStudentNames?: string[];
  startDate: string;
  endDate: string;
  questions: Question[];
  participantsCount: number;
  createdAt?: string;
}

export interface PublicAnnouncement {
  id: string;
  contestId: string;
  title: string;
  subject: Subject;
  targetLabel: string;
  teacherName: string;
  questionCount: number;
  durationMinutes: number;
  endDate: string;
  createdAt: string;
}

export interface ContestSubmissionRecord {
  id: string;
  contestId: string;
  contestTitle?: string;
  subject?: Subject;
  examType?: ContestExamType;
  userId: string;
  studentName: string;
  classId?: string;
  className?: string;
  score: number;
  total: number;
  starsEarned?: number;
  timeSpentSeconds: number;
  /** 1-based attempt number for this student on this contest */
  attemptNumber?: number;
  submittedAt: string;
}
