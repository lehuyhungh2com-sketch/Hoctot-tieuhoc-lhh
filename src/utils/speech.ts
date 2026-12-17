import { Question } from '../types';

export function speakEnglish(text: string, mode: 'normal' | 'slow' = 'normal'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/_{2,}/g, ' blank ').replace(/\[|\]/g, '').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    utterance.rate = mode === 'slow' ? 0.62 : 0.94;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith('en-US') && /natural|google|samantha|aria/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en-GB') || v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis failures gracefully
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

const VIETNAMESE_DIACRITICS_RE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

/**
 * Extracts clean English speech text from a Grade 4 English question,
 * avoiding Vietnamese instructions so TTS reads natural English.
 */
export function extractSpeakableEnglish(question: Pick<Question, 'speakText' | 'prompt' | 'answer'>): string {
  if (question.speakText && question.speakText.trim()) {
    return question.speakText.trim();
  }

  const prompt = (question.prompt || '').trim();
  if (!prompt) return '';

  // 1. Check for quoted English phrase inside the prompt, e.g. 'Chọn nghĩa đúng của từ "playground"'
  const quoteMatches = Array.from(prompt.matchAll(/["“”']([^"“”']+)["“”']/g))
    .map((m) => m[1].trim())
    .filter((seg) => seg.length > 0 && !VIETNAMESE_DIACRITICS_RE.test(seg) && /[a-zA-Z]/.test(seg));
  if (quoteMatches.length > 0) {
    return quoteMatches.join('. ');
  }

  // 2. If prompt has a colon with Vietnamese instruction on the left and English sentence on the right
  const colonIdx = prompt.indexOf(':');
  if (colonIdx !== -1 && colonIdx < prompt.length - 2) {
    const afterColon = prompt.slice(colonIdx + 1).trim();
    if (afterColon && !VIETNAMESE_DIACRITICS_RE.test(afterColon) && /[a-zA-Z]/.test(afterColon)) {
      return afterColon;
    }
  }

  // 3. If prompt itself contains no Vietnamese diacritics, speak it directly
  if (!VIETNAMESE_DIACRITICS_RE.test(prompt) && /[a-zA-Z]/.test(prompt)) {
    return prompt;
  }

  // 4. Fallback: speak the English answer if it looks English, otherwise the prompt
  if (question.answer && !VIETNAMESE_DIACRITICS_RE.test(question.answer) && /[a-zA-Z]/.test(question.answer)) {
    return question.answer.trim();
  }

  return prompt;
}

/**
 * Builds a complete English target sentence for pronunciation drill (fills blank with answer when applicable).
 */
export function buildPronunciationTarget(question: Pick<Question, 'speakText' | 'prompt' | 'answer'>): string {
  const base = extractSpeakableEnglish(question);
  if (/_{2,}/.test(base) && question.answer && !VIETNAMESE_DIACRITICS_RE.test(question.answer)) {
    return base.replace(/_{2,}/g, question.answer.trim()).replace(/\s+/g, ' ').trim();
  }
  return base;
}

export interface PronunciationEvaluation {
  score: number; // 0 - 100
  spokenText: string;
  matchedCount: number;
  totalCount: number;
  level: 'great' | 'good' | 'try_again';
  feedback: string;
}

function tokenizeEnglishWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Scores a student's spoken English transcript against a target English sentence (0-100%, 0 API cost).
 */
export function evaluateEnglishPronunciation(
  targetText: string,
  spokenText: string
): PronunciationEvaluation {
  const targetWords = tokenizeEnglishWords(targetText);
  const spokenWords = tokenizeEnglishWords(spokenText);

  if (targetWords.length === 0 || spokenWords.length === 0) {
    return {
      score: 0,
      spokenText: spokenText.trim(),
      matchedCount: 0,
      totalCount: targetWords.length,
      level: 'try_again',
      feedback: 'Máy chưa nghe rõ giọng con. Con hãy bấm micro và đọc to, rõ từng từ tiếng Anh nhé!',
    };
  }

  // Count matched words (bag-of-words with gentle prefix tolerance for Grade 4 learners)
  const spokenPool = [...spokenWords];
  let matchedCount = 0;

  for (const tw of targetWords) {
    const exactIdx = spokenPool.indexOf(tw);
    if (exactIdx !== -1) {
      matchedCount += 1;
      spokenPool.splice(exactIdx, 1);
      continue;
    }
    // Gentle fuzzy match for minor ending/plural pronunciation differences
    const nearIdx = spokenPool.findIndex(
      (sw) =>
        (sw.length >= 3 && tw.length >= 3 && (sw.startsWith(tw.slice(0, -1)) || tw.startsWith(sw.slice(0, -1)))) ||
        (sw.length >= 4 && tw.length >= 4 && Math.abs(sw.length - tw.length) <= 1 && sw.slice(0, 3) === tw.slice(0, 3))
    );
    if (nearIdx !== -1) {
      matchedCount += 0.85;
      spokenPool.splice(nearIdx, 1);
    }
  }

  const score = Math.min(100, Math.round((matchedCount / targetWords.length) * 100));

  if (score >= 80) {
    return {
      score,
      spokenText: spokenText.trim(),
      matchedCount: Math.round(matchedCount),
      totalCount: targetWords.length,
      level: 'great',
      feedback: 'Tuyệt vời! Con phát âm tiếng Anh rất chuẩn và rõ ràng! 🌟',
    };
  }
  if (score >= 55) {
    return {
      score,
      spokenText: spokenText.trim(),
      matchedCount: Math.round(matchedCount),
      totalCount: targetWords.length,
      level: 'good',
      feedback: 'Khá tốt rồi! Con nghe lại chế độ "Đọc chậm" rồi đọc lại một lần nữa cho tròn âm hơn nhé!',
    };
  }
  return {
    score,
    spokenText: spokenText.trim(),
    matchedCount: Math.round(matchedCount),
    totalCount: targetWords.length,
    level: 'try_again',
    feedback: 'Chưa khớp lắm rồi. Con bấm nghe mẫu trước rồi đọc chậm, rõ từng từ vào micro nhé!',
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  const ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => BrowserSpeechRecognition)
    | undefined;
  return ctor || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

/**
 * Starts browser-native English speech recognition (Web Speech API, 0 API cost)
 * and evaluates pronunciation against targetText.
 */
export function startEnglishSpeechCheck(
  targetText: string,
  callbacks: {
    onStart?: () => void;
    onResult: (evaluation: PronunciationEvaluation) => void;
    onError: (message: string) => void;
    onEnd?: () => void;
  }
): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError(
      'Trình duyệt này chưa hỗ trợ chấm phát âm bằng Micro. Con hãy dùng Chrome hoặc Edge trên điện thoại/máy tính nhé!'
    );
    return null;
  }

  try {
    stopSpeaking();
    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.continuous = false;

    let gotResult = false;

    recognition.onresult = (event: any) => {
      gotResult = true;
      const resultList = event?.results?.[0];
      if (!resultList || resultList.length === 0) {
        callbacks.onError('Chưa nghe rõ giọng đọc của con. Hãy thử lại nhé!');
        return;
      }

      // Evaluate all alternatives and keep the highest match for fairness
      let bestEval: PronunciationEvaluation | null = null;
      for (let i = 0; i < resultList.length; i += 1) {
        const transcript = String(resultList[i]?.transcript || '').trim();
        if (!transcript) continue;
        const ev = evaluateEnglishPronunciation(targetText, transcript);
        if (!bestEval || ev.score > bestEval.score) {
          bestEval = ev;
        }
      }

      if (bestEval) {
        callbacks.onResult(bestEval);
      } else {
        callbacks.onError('Chưa nhận diện được từ tiếng Anh. Con hãy đọc to và rõ hơn nhé!');
      }
    };

    recognition.onerror = (event: any) => {
      const code = String(event?.error || '');
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        callbacks.onError('Trình duyệt chưa được cấp quyền Micro. Hãy bấm "Cho phép Micro" trên thanh địa chỉ nhé!');
      } else if (code === 'no-speech') {
        callbacks.onError('Chưa nghe thấy tiếng nói. Con hãy bấm lại nút Micro và đọc ngay nhé!');
      } else if (code === 'aborted') {
        // User stopped manually
      } else {
        callbacks.onError('Không thể thu âm lúc này. Con hãy kiểm tra micro và thử lại nhé!');
      }
    };

    recognition.onend = () => {
      if (!gotResult) {
        callbacks.onEnd?.();
      } else {
        callbacks.onEnd?.();
      }
    };

    callbacks.onStart?.();
    recognition.start();

    return () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors
      }
    };
  } catch {
    callbacks.onError('Không thể khởi động Micro trên thiết bị này.');
    return null;
  }
}
