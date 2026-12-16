import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Zap, Timer, Trophy, Star, CheckCircle2, XCircle, RotateCcw, X, Award, Flame } from 'lucide-react';
import { Question, Subject, WeekLesson, StudentProfile } from '../types';

interface QuizArenaModalProps {
  isOpen: boolean;
  onClose: () => void;
  allMathLessons: WeekLesson[];
  allVietnameseLessons: WeekLesson[];
  allEnglishLessons: WeekLesson[];
  profile: StudentProfile;
  onAddStars: (stars: number) => void;
  onCompleteSession?: (summary: {
    subject: Subject;
    correctCount: number;
    totalAnswered: number;
    starsEarned: number;
  }) => void;
}

export const QuizArenaModal: React.FC<QuizArenaModalProps> = ({
  isOpen,
  onClose,
  allMathLessons,
  allVietnameseLessons,
  allEnglishLessons,
  profile,
  onAddStars,
  onCompleteSession,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject>('math');
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'ended'>('lobby');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [starsEarned, setStarsEarned] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const scoreRef = useRef(0);
  const answeredRef = useRef(0);

  // Pool of questions for the selected subject
  const questionPool = useMemo(() => {
    const lessons =
      selectedSubject === 'math'
        ? allMathLessons
        : selectedSubject === 'vietnamese'
          ? allVietnameseLessons
          : allEnglishLessons;
    const allQs: Question[] = [];
    lessons.forEach((l) => {
      l.questions.forEach((q) => {
        if (q.type === 'mcq' && q.options && q.options.length >= 2) {
          allQs.push(q);
        }
      });
    });
    return allQs;
  }, [selectedSubject, allMathLessons, allVietnameseLessons, allEnglishLessons]);

  const pickRandomQuestion = () => {
    if (questionPool.length === 0) return null;
    const idx = Math.floor(Math.random() * questionPool.length);
    return questionPool[idx];
  };

  const handleStartGame = () => {
    setGameState('playing');
    scoreRef.current = 0;
    answeredRef.current = 0;
    setScore(0);
    setStreak(0);
    setTimeLeft(60);
    setSelectedOption(null);
    setIsAnswerCorrect(null);
    setStarsEarned(0);
    setCurrentQ(pickRandomQuestion());
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleEndGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  const handleEndGame = () => {
    setGameState('ended');
    const finalScore = scoreRef.current;
    const totalAnswered = Math.max(finalScore, answeredRef.current);
    const earned = Math.min(Math.max(Math.floor(finalScore * 1.5), 2), 20);
    setStarsEarned(earned);
    setTimeout(() => {
      if (earned > 0) {
        onAddStars(earned);
      }
      onCompleteSession?.({
        subject: selectedSubject,
        correctCount: finalScore,
        totalAnswered: Math.max(1, totalAnswered),
        starsEarned: earned,
      });
    }, 0);
  };

  const handleAnswerClick = (opt: string) => {
    if (!currentQ || selectedOption !== null) return;
    setSelectedOption(opt);
    answeredRef.current += 1;
    const correct = opt.trim().toLowerCase() === currentQ.answer.trim().toLowerCase();
    setIsAnswerCorrect(correct);

    if (correct) {
      scoreRef.current += 1;
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      setSelectedOption(null);
      setIsAnswerCorrect(null);
      setCurrentQ(pickRandomQuestion());
    }, 700);
  };

  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="bg-linear-to-r from-amber-500 via-orange-500 to-rose-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Zap className="w-5 h-5 fill-amber-300 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Đấu Trường 60 Giây (Thử Thách Chớp Nhoáng)</h2>
              <p className="text-xs text-amber-100">Trả lời nhanh tay, ghi điểm cao, nhận Sao vàng!</p>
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

        {/* Modal Body */}
        <div className="p-6">
          {gameState === 'lobby' && (
            <div className="space-y-6 text-center py-4">
              <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner text-4xl">
                ⚡
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl font-bold text-slate-900">Sẵn sàng bước vào Đấu trường chớp nhoáng?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Con có 60 giây để trả lời đúng càng nhiều câu hỏi trắc nghiệm càng tốt. Trả lời liên tiếp đúng sẽ tạo chuỗi combo cực đỉnh!
                </p>
              </div>

              {/* Subject Selection */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-700 mb-2">Chọn môn thi đấu:</label>
                <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
                  {[
                    { id: 'math' as const, label: 'Toán lớp 4', color: 'border-sky-500 text-sky-700 bg-sky-50' },
                    { id: 'vietnamese' as const, label: 'Tiếng Việt 4', color: 'border-emerald-500 text-emerald-700 bg-emerald-50' },
                    { id: 'english' as const, label: 'Tiếng Anh 4', color: 'border-purple-500 text-purple-700 bg-purple-50' },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubject(sub.id)}
                      className={`p-3 rounded-2xl border-2 font-bold text-xs transition-all cursor-pointer ${
                        selectedSubject === sub.id
                          ? `${sub.color} ring-2 ring-offset-1 ring-sky-500`
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold text-white bg-linear-to-r from-amber-500 to-orange-600 rounded-2xl hover:from-amber-600 hover:to-orange-700 shadow-md transition-all cursor-pointer"
                >
                  <Zap className="w-5 h-5 fill-white" />
                  <span>Bắt Đầu Thử Thách (60 Giây)</span>
                </button>
              </div>
            </div>
          )}

          {gameState === 'playing' && currentQ && (
            <div className="space-y-6">
              {/* Game HUD Bar */}
              <div className="flex items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold font-math text-base">
                    {score}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block">Điểm số</span>
                    <span className="text-xs font-bold text-slate-900">câu đúng</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-bold font-math text-base">
                    🔥 {streak}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block">Chuỗi Combo</span>
                    <span className="text-xs font-bold text-orange-700">liên tiếp</span>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono font-bold text-base ${
                    timeLeft <= 10
                      ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                      : 'bg-sky-50 border-sky-300 text-sky-900'
                  }`}
                >
                  <Timer className="w-5 h-5" />
                  <span>{timeLeft}s</span>
                </div>
              </div>

              {/* Question Card */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold">{currentQ.topic}</span>
                  <span>Mức độ phản xạ nhanh</span>
                </div>

                <p className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed">{currentQ.prompt}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {currentQ.options?.map((opt, oIdx) => {
                    const letter = String.fromCharCode(65 + oIdx);
                    const isSelected = selectedOption === opt;
                    const isCorrect = isAnswerCorrect && isSelected;
                    const isWrong = isAnswerCorrect === false && isSelected;

                    return (
                      <button
                        key={`${opt}-${oIdx}`}
                        type="button"
                        disabled={selectedOption !== null}
                        onClick={() => handleAnswerClick(opt)}
                        className={`flex items-center gap-3 text-left p-4 rounded-xl border text-base font-medium transition-all cursor-pointer ${
                          isCorrect
                            ? 'bg-emerald-500 border-emerald-600 text-white shadow-md'
                            : isWrong
                            ? 'bg-rose-500 border-rose-600 text-white shadow-md'
                            : isSelected
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400 hover:bg-sky-50/50'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {gameState === 'ended' && (
            <div className="space-y-6 text-center py-4">
              <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner text-4xl">
                🏆
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">Hết giờ! Thử thách hoàn thành!</h3>
                <p className="text-sm text-slate-600">
                  Con đã trả lời đúng <strong className="text-sky-700 font-math text-base">{score} câu</strong> trong 60 giây.
                </p>
              </div>

              <div className="inline-flex items-center gap-3 px-6 py-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 font-bold text-base">
                <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                <span>Nhận được +{starsEarned} Sao vàng thưởng vào tài khoản!</span>
              </div>

              <div className="flex items-center justify-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer shadow-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Chơi Lại Lần Nữa</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
