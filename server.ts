import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import mammoth from 'mammoth';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const FAST_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const HELIUM_FALLBACK_MODEL = 'gemini-helium';

function getConfiguredApiKeys(): string[] {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_BACKUP_API_KEY,
    process.env.GEMINI_API_KEY_BACKUP,
  ];
  const seen = new Set<string>();
  const keys: string[] = [];
  for (const candidate of candidates) {
    const trimmed = typeof candidate === 'string' ? candidate.trim() : '';
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      keys.push(trimmed);
    }
  }
  return keys;
}

function getAiClient(timeoutMs?: number, apiKeyOverride?: string): GoogleGenAI {
  const apiKey = apiKeyOverride || getConfiguredApiKeys()[0];
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      ...(timeoutMs ? { timeout: timeoutMs } : {}),
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Cooldown tracker when gemini-4-hydrogen hits daily/minute Free Tier rate limit
let hydrogenRateLimitedUntil = 0;

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || msg.includes('Rate limit');
}

function isAuthError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg === 'MISSING_API_KEY' || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED');
}

async function generateContentWithFallback(params: {
  contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
  config?: Parameters<GoogleGenAI['models']['generateContent']>[0]['config'];
}) {
  const apiKeys = getConfiguredApiKeys();
  if (apiKeys.length === 0) {
    throw new Error('MISSING_API_KEY');
  }

  let lastError: unknown = null;

  for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx += 1) {
    const apiKey = apiKeys[keyIdx];
    const ai = getAiClient(undefined, apiKey);
    const useFallbackFirst = Date.now() < hydrogenRateLimitedUntil;
    const modelsToTry = useFallbackFirst
      ? [FAST_FALLBACK_MODEL, HELIUM_FALLBACK_MODEL]
      : [MODEL_NAME, FAST_FALLBACK_MODEL, HELIUM_FALLBACK_MODEL];

    for (let mIdx = 0; mIdx < modelsToTry.length; mIdx += 1) {
      const model = modelsToTry[mIdx];
      const modelConfig =
        model === FAST_FALLBACK_MODEL && params.config
          ? { ...params.config, thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
          : model === HELIUM_FALLBACK_MODEL && params.config
            ? { ...params.config, thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : params.config;

      try {
        return await ai.models.generateContent({
          model,
          contents: params.contents,
          config: modelConfig,
        });
      } catch (err) {
        lastError = err;
        if (isAuthError(err)) {
          console.log(`[Gemini generateContent] Key #${keyIdx + 1} auth failed, checking backup key if available.`);
          break;
        }
        if (model === MODEL_NAME && isRateLimitError(err)) {
          hydrogenRateLimitedUntil = Date.now() + 6 * 60 * 60 * 1000;
        }
        console.log(
          `[Gemini generateContent] Key #${keyIdx + 1} model ${model} failed (${isRateLimitError(err) ? 'rate-limit' : 'unavailable'}), trying next fallback.`
        );
      }
    }
  }

  throw lastError || new Error('GEMINI_UNAVAILABLE');
}

function classifyAiError(error: unknown, fallbackMsg: string): { status: number; message: string } {
  const errMsg = error instanceof Error ? error.message : String(error);
  console.error('[Gemini API Error]:', errMsg);
  if (
    errMsg === 'MISSING_API_KEY' ||
    errMsg.includes('API_KEY_INVALID') ||
    errMsg.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 403,
      message:
        'Chưa cấu hình hoặc khóa API Gemini không hợp lệ. Vui lòng kiểm tra GEMINI_API_KEY / GEMINI_BACKUP_API_KEY trong mục Settings > Secrets.',
    };
  }
  if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429') || errMsg.includes('Rate limit')) {
    return {
      status: 429,
      message:
        'Hệ thống AI đang tạm hết hạn mức lượt gọi miễn phí (429). Phụ huynh có thể chờ một lát hoặc thêm khóa dự phòng GEMINI_BACKUP_API_KEY trong Settings > Secrets.',
    };
  }
  if (
    errMsg.includes('503') ||
    errMsg.includes('service_unavailable') ||
    errMsg.includes('UNAVAILABLE') ||
    errMsg.includes('high demand') ||
    errMsg.includes('PARSE_TIMEOUT')
  ) {
    return {
      status: 503,
      message:
        'Máy chủ AI đang quá tải tạm thời. Vui lòng chờ 10–15 giây rồi bấm thử lại nhé!',
    };
  }
  return {
    status: 502,
    message: fallbackMsg,
  };
}

function handleAiError(res: Response, error: unknown, fallbackMsg: string) {
  const { status, message } = classifyAiError(error, fallbackMsg);
  return res.status(status).json({ error: message });
}

type Subject = 'math' | 'vietnamese' | 'english';

function normalizeSubject(raw: unknown): Subject {
  if (raw === 'vietnamese') return 'vietnamese';
  if (raw === 'english') return 'english';
  return 'math';
}

function getSubjectFullLabel(subject: Subject): string {
  if (subject === 'vietnamese') return 'Tiếng Việt lớp 4 (Kết nối tri thức với cuộc sống)';
  if (subject === 'english') return 'Tiếng Anh lớp 4 (Global Success)';
  return 'Toán lớp 4 (Kết nối tri thức với cuộc sống)';
}

function getSubjectShortLabel(subject: Subject): string {
  if (subject === 'vietnamese') return 'Tiếng Việt lớp 4';
  if (subject === 'english') return 'Tiếng Anh lớp 4';
  return 'Toán lớp 4';
}

const TUTOR_SYSTEM_PROMPT = `Bạn là "Thầy/Cô AI" — một gia sư tiểu học thân thiện, kiên nhẫn, chuyên dạy học sinh lớp 4 (9-10 tuổi) theo chương trình SGK Việt Nam ("Kết nối tri thức với cuộc sống" môn Toán và Tiếng Việt, và "Global Success" môn Tiếng Anh).
Quy tắc xưng hô BẮT BUỘC:
- Luôn xưng là "Thầy/Cô AI" và gọi học sinh là "con".
- Ngôn ngữ trong sáng, ấm áp, khích lệ trẻ em, ngắn gọn, dễ hiểu, không dùng thuật ngữ phức tạp.`;

// Bounded in-memory cache (24h TTL) to prevent duplicate Gemini API calls when multiple students ask about the same question
const AI_CACHE_MAX_ENTRIES = 400;
const AI_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const hintResponseCache = new Map<string, CacheEntry<string>>();
const checkResponseCache = new Map<string, CacheEntry<{ isCorrect: boolean; feedback: string }>>();

function getCachedValue<T>(cache: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCachedValue<T>(cache: Map<string, CacheEntry<T>>, key: string, value: T): void {
  if (cache.size >= AI_CACHE_MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + AI_CACHE_TTL_MS });
}

function normalizeCacheKeyPart(val: unknown): string {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!err) return next();
    const typedErr = err as { status?: number; statusCode?: number; type?: string; message?: string };
    if (req.path.startsWith('/api/')) {
      const code = typedErr.status || typedErr.statusCode || 400;
      if (code === 413 || typedErr.type === 'entity.too.large') {
        return res.status(413).json({
          error: 'Dung lượng tệp tải lên vượt quá giới hạn 25MB. Phụ huynh hãy chọn tệp nhẹ hơn hoặc tách bớt trang nhé!',
        });
      }
      return res.status(code >= 400 && code < 600 ? code : 400).json({
        error: 'Dữ liệu gửi lên máy chủ không hợp lệ. Vui lòng thử tải lại tệp nhé!',
      });
    }
    return next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. Step-by-step Hint (never gives away final answer)
  app.post('/api/ai/hint', async (req: Request, res: Response) => {
    try {
      const { subject, topic, prompt, options, passage } = req.body ?? {};
      if (typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Thiếu nội dung câu hỏi.' });
      }

      const normSubject = normalizeSubject(subject);
      const hintCacheKey = `${normSubject}|${normalizeCacheKeyPart(prompt)}|${
        Array.isArray(options) ? options.map(normalizeCacheKeyPart).join('|') : ''
      }`;
      const cachedHint = getCachedValue(hintResponseCache, hintCacheKey);
      if (cachedHint) {
        return res.json({ hint: cachedHint, cached: true });
      }

      const userContent = [
        `Môn học: ${getSubjectFullLabel(normSubject)}`,
        topic ? `Chủ đề: ${topic}` : '',
        passage ? `Đoạn văn tham khảo: ${passage}` : '',
        `Đề bài: ${prompt}`,
        Array.isArray(options) && options.length > 0 ? `Các lựa chọn/từ gợi ý: ${options.join(' | ')}` : '',
        '',
        'Nhiệm vụ: Hãy đưa ra MỘT gợi ý gồm 1 đến 2 bước tư duy ngắn gọn (hoặc giải thích từ khóa/biện pháp tu từ/từ loại nếu là Tiếng Việt, hoặc dịch nghĩa từ khóa chính nếu là Tiếng Anh) để giúp con tự tìm ra kết quả.',
        'TUYỆT ĐỐI KHÔNG tiết lộ đáp án cuối cùng hay viết sẵn phép tính/câu trả lời ra kết quả.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await generateContentWithFallback({
        contents: userContent,
        config: {
          systemInstruction: TUTOR_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const finalHint = (
        response.text ?? 'Con hãy đọc kỹ lại đề bài và chú ý các từ khóa quan trọng nhé!'
      ).trim();
      setCachedValue(hintResponseCache, hintCacheKey, finalHint);

      return res.json({
        hint: finalHint,
      });
    } catch (error) {
      return handleAiError(res, error, 'Không thể lấy gợi ý từ Thầy/Cô AI lúc này. Con thử lại sau nhé!');
    }
  });

  // 2. Check Answer & Analyze Error
  app.post('/api/ai/check', async (req: Request, res: Response) => {
    try {
      const { subject, topic, prompt, expectedAnswer, studentAnswer, explanation, passage } = req.body ?? {};
      if (typeof prompt !== 'string' || typeof studentAnswer !== 'string') {
        return res.status(400).json({ error: 'Dữ liệu kiểm tra bài làm không hợp lệ.' });
      }

      const normSubject = normalizeSubject(subject);
      const checkCacheKey = `${normSubject}|${normalizeCacheKeyPart(prompt)}|${normalizeCacheKeyPart(
        expectedAnswer
      )}|${normalizeCacheKeyPart(studentAnswer)}`;
      const cachedCheck = getCachedValue(checkResponseCache, checkCacheKey);
      if (cachedCheck) {
        return res.json({ ...cachedCheck, cached: true });
      }

      const userContent = [
        `Môn học: ${getSubjectShortLabel(normSubject)}`,
        topic ? `Chủ đề: ${topic}` : '',
        passage ? `Đoạn văn: ${passage}` : '',
        `Đề bài: ${prompt}`,
        `Đáp án chuẩn tham khảo: ${expectedAnswer ?? ''}`,
        explanation ? `Giải thích chuẩn: ${explanation}` : '',
        `Bài làm của con: ${studentAnswer}`,
        '',
        'Hãy chấm bài của con:',
        '- Chấp nhận các cách viết tương đương hợp lý (ví dụ viết hoa/thường, có/không có dấu chấm cuối câu, khoảng trắng thừa, phân số/số tương đương, hoặc câu/đoạn văn Tiếng Việt diễn đạt đúng ý, đúng yêu cầu đề bài và rõ nghĩa).',
        '- Nếu ĐÚNG: Chúc mừng con thật vui, khen ngợi và giải thích ngắn gọn vì sao đúng.',
        '- Nếu SAI: Chỉ ra nhẹ nhàng con đang bị nhầm ở bước nào, lỗi chính tả/ngữ pháp hay ý nào chưa đủ, đưa ra 1 gợi ý định hướng tư duy để con tự tính và làm lại (không chê bai, giữ giọng Thầy/Cô AI ấm áp).',
        '- QUY TẮC BẮT BUỘC KHI SAI: TUYỆT ĐỐI KHÔNG tiết lộ đáp án đúng cuối cùng, KHÔNG ghi kết quả cuối cùng hay phép tính đã ra đáp số trong phần feedback để tránh học sinh chép luôn đáp án mà không tự suy nghĩ.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await generateContentWithFallback({
        contents: userContent,
        config: {
          systemInstruction: TUTOR_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: {
                type: Type.BOOLEAN,
                description: 'True nếu câu trả lời của học sinh đúng về mặt toán học hoặc tiếng Anh.',
              },
              feedback: {
                type: Type.STRING,
                description: 'Lời nhận xét của Thầy/Cô AI xưng Thầy/Cô AI gọi con.',
              },
            },
            required: ['isCorrect', 'feedback'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const resultPayload = {
        isCorrect: Boolean(parsed.isCorrect),
        feedback:
          typeof parsed.feedback === 'string'
            ? parsed.feedback
            : 'Con hãy kiểm tra lại bài làm của mình nhé!',
      };
      setCachedValue(checkResponseCache, checkCacheKey, resultPayload);

      return res.json(resultPayload);
    } catch (error) {
      return handleAiError(res, error, 'Thầy/Cô AI chưa chấm được câu này. Con thử bấm nộp lại nhé!');
    }
  });

  // 3. Generate Similar Practice Question
  app.post('/api/ai/similar-question', async (req: Request, res: Response) => {
    try {
      const { subject, topic, prompt, answer, level } = req.body ?? {};
      if (typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Thiếu đề bài mẫu.' });
      }

      const normSubject = normalizeSubject(subject);
      const userContent = [
        `Hãy tạo MỘT câu hỏi luyện tập mới cho học sinh lớp 4 tương tự câu mẫu sau:`,
        `Môn: ${getSubjectFullLabel(normSubject)}`,
        `Mức độ: ${level === 'advanced' ? 'Thử thách nâng cao (tư duy)' : 'Cơ bản chuẩn SGK'}`,
        topic ? `Chủ đề: ${topic}` : '',
        `Câu mẫu: ${prompt}`,
        `Đáp án mẫu: ${answer ?? ''}`,
        '',
        'Yêu cầu:',
        '- Giữ nguyên dạng bài (toán học, luyện từ và câu/chính tả/đọc hiểu Tiếng Việt, hoặc ngữ pháp/từ vựng Tiếng Anh) của câu mẫu, nhưng thay đổi hoàn toàn số liệu, ngữ liệu, tên nhân vật hoặc tình huống (tự sáng tác ngữ liệu trong sáng cho Tiếng Việt).',
        '- Đảm bảo đáp án chính xác 100%, phù hợp trình độ lớp 4.',
        normSubject === 'english'
          ? '- Nếu là trắc nghiệm (mcq), có đúng 4 đáp án hợp lý. Trường speakText chứa câu tiếng Anh cần đọc.'
          : normSubject === 'vietnamese'
            ? '- Nếu là trắc nghiệm (mcq), có đúng 4 đáp án tiếng Việt rõ ràng. Nếu điền đáp án (fill), đáp án ngắn gọn, chuẩn chính tả.'
            : '- Nếu là trắc nghiệm (mcq), có đúng 4 đáp án số/đơn vị rõ ràng. Nếu điền đáp án (fill), đáp án ngắn gọn dễ gõ.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await generateContentWithFallback({
        contents: userContent,
        config: {
          systemInstruction: TUTOR_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prompt: { type: Type.STRING },
              type: { type: Type.STRING, description: "'mcq' hoặc 'fill'" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Mảng 4 lựa chọn nếu type là mcq, hoặc mảng rỗng nếu là fill',
              },
              answer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              hint: { type: Type.STRING },
              speakText: { type: Type.STRING, description: 'Câu tiếng Anh để phát âm (chỉ dùng nếu môn Tiếng Anh)' },
            },
            required: ['prompt', 'type', 'answer', 'explanation', 'hint'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        question: {
          id: `ai-sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          subject: normSubject,
          topic: typeof topic === 'string' && topic ? topic : getSubjectShortLabel(normSubject),
          level: level === 'advanced' ? 'advanced' : 'basic',
          cognitiveLevel: level === 'advanced' ? 3 : 2,
          part: parsed.type === 'mcq' ? 'trac_nghiem' : 'tu_luan',
          type: parsed.type === 'mcq' && Array.isArray(parsed.options) && parsed.options.length >= 2 ? 'mcq' : 'fill',
          prompt: parsed.prompt,
          options: Array.isArray(parsed.options) ? parsed.options : undefined,
          answer: String(parsed.answer ?? '').trim(),
          explanation: String(parsed.explanation ?? ''),
          hint: String(parsed.hint ?? ''),
          speakText:
            normSubject === 'english' && typeof parsed.speakText === 'string' && parsed.speakText
              ? parsed.speakText
              : undefined,
          isAiGenerated: true,
        },
      });
    } catch (error) {
      return handleAiError(res, error, 'Không thể tạo bài tương tự lúc này. Con thử lại sau nhé!');
    }
  });

  // 3b. Generate Extra Practice Questions for a Week Lesson
  app.post('/api/ai/generate-week-practice', async (req: Request, res: Response) => {
    try {
      const { subject, semester, week, title, topic, count = 3, difficulty = 'all' } = req.body ?? {};
      const normSubject = normalizeSubject(subject);
      const numQuestions = Math.min(Math.max(Number(count) || 3, 1), 5);

      const promptText = `Hãy tạo ${numQuestions} câu hỏi bài tập luyện tập bổ sung mới cho học sinh lớp 4 theo chương trình SGK Việt Nam:
Môn: ${getSubjectFullLabel(normSubject)}
Học kỳ: ${semester === 'hk2' ? 'Học kỳ 2 (Tập 2)' : 'Học kỳ 1 (Tập 1)'}
Tuần học: Tuần ${week ?? 1}
Tên bài: ${title ?? 'Bài học trong tuần'}
Chuyên đề: ${topic ?? 'Kiến thức chuẩn SGK'}
Mức độ yêu cầu: ${difficulty === 'advanced' ? 'Nâng cao / Tư duy' : difficulty === 'basic' ? 'Cơ bản chuẩn SGK' : 'Kết hợp cả cơ bản và nâng cao'}

Yêu cầu chi tiết:
1. Nội dung bám sát 100% chương trình SGK lớp 4 của tuần này.
2. Đa dạng hình thức: trắc nghiệm (mcq với 4 phương án) hoặc tự luận / điền đáp án ngắn gọn (fill), hoặc sắp xếp từ/cụm từ thành câu (reorder nếu là Tiếng Việt hoặc Tiếng Anh).
3. Đảm bảo đáp án (answer) chính xác tuyệt đối.
4. Mỗi câu phải có:
   - hint: Gợi ý tư duy từng bước (không tiết lộ đáp án).
   - explanation: Lời giải thích chi tiết, ân cần, giọng Thầy/Cô AI gọi con.
   - level: 'basic' hoặc 'advanced'.
   - speakText: Câu tiếng Anh để máy đọc phát âm (CHỈ điền nếu là môn Tiếng Anh).`;

      const response = await generateContentWithFallback({
        contents: promptText,
        config: {
          systemInstruction: TUTOR_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    type: { type: Type.STRING, description: "'mcq', 'fill' hoặc 'reorder'" },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    answer: { type: Type.STRING },
                    hint: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    level: { type: Type.STRING, description: "'basic' hoặc 'advanced'" },
                    speakText: { type: Type.STRING },
                  },
                  required: ['prompt', 'type', 'answer', 'hint', 'explanation', 'level'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const generatedQuestions = Array.isArray(parsed.questions)
        ? parsed.questions.map((q: Record<string, unknown>, idx: number) => {
            const opts = Array.isArray(q.options) ? q.options.map(String).filter(Boolean) : undefined;
            const qType = q.type === 'mcq' && opts && opts.length >= 2 ? 'mcq' : q.type === 'reorder' ? 'reorder' : 'fill';
            const qLevel = q.level === 'advanced' ? ('advanced' as const) : ('basic' as const);
            return {
              id: `ai-week-${week ?? 1}-${Date.now()}-${idx}`,
              subject: normSubject,
              topic: String(topic ?? getSubjectShortLabel(normSubject)),
              semester: semester === 'hk2' ? ('hk2' as const) : ('hk1' as const),
              week: Number(week) || 1,
              level: qLevel,
              cognitiveLevel: qLevel === 'advanced' ? (3 as const) : (2 as const),
              part: qType === 'mcq' ? ('trac_nghiem' as const) : ('tu_luan' as const),
              type: qType,
              prompt: String(q.prompt ?? `Bài tập bổ sung ${idx + 1}`),
              options: opts,
              answer: String(q.answer ?? '').trim(),
              hint: String(q.hint ?? 'Con đọc kỹ đề bài và giải từng bước nhé!'),
              explanation: String(q.explanation ?? ''),
              speakText:
                normSubject === 'english' && typeof q.speakText === 'string' && q.speakText
                  ? q.speakText
                  : undefined,
              isAiGenerated: true,
            };
          })
        : [];

      return res.json({
        questions: generatedQuestions,
      });
    } catch (error) {
      return handleAiError(res, error, 'Thầy/Cô AI chưa kịp soạn thêm câu hỏi mới. Con thử bấm lại nhé!');
    }
  });

  // 4. Scan Worksheet Image via Gemini Multimodal Vision
  app.post('/api/ai/scan-worksheet', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, subjectHint } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
        return res.status(400).json({ error: 'Vui lòng chọn hoặc chụp ảnh phiếu bài tập trước.' });
      }
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
      const cleanMime = allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg';

      // Strip data URI prefix if present
      const pureBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      if (!pureBase64 || pureBase64.length > 18 * 1024 * 1024) {
        return res.status(400).json({ error: 'Ảnh quá lớn hoặc không hợp lệ (tối đa khoảng 12MB).' });
      }

      const subjectInstruction =
        subjectHint === 'math'
          ? 'Môn học của phiếu là: Toán lớp 4 ("math").'
          : subjectHint === 'vietnamese'
            ? 'Môn học của phiếu là: Tiếng Việt lớp 4 ("vietnamese").'
            : subjectHint === 'english'
              ? 'Môn học của phiếu là: Tiếng Anh lớp 4 ("english").'
              : 'Hãy tự nhận diện môn học của phiếu là Toán ("math"), Tiếng Việt ("vietnamese") hay Tiếng Anh ("english").';

      const promptText = `Hãy đọc kỹ hình ảnh phiếu bài tập lớp 4 này và số hóa toàn bộ các câu hỏi thành JSON chuẩn để học sinh làm bài trực tiếp trên web.
${subjectInstruction}
Yêu cầu:
1. Đặt tiêu đề ngắn gọn, rõ ràng cho phiếu (ví dụ: "Phiếu Toán tuần 12 - Phép nhân", "Phiếu Tiếng Việt tuần 10 - Biện pháp nhân hóa" hoặc "Phiếu Tiếng Anh Unit 5").
2. Trích xuất đầy đủ từng câu hỏi có trong ảnh. Nếu câu có sẵn A, B, C, D thì đặt type là "mcq" và đưa đủ các lựa chọn (bỏ ký tự A., B., C., D. ở đầu mỗi lựa chọn nếu gọn, hoặc giữ nguyên nội dung chính, và answer phải khớp chính xác với 1 phần tử trong options). Nếu câu tự luận / điền số / điền từ / viết câu, đặt type là "fill".
3. Với mỗi câu hỏi, tự giải cẩn thận để cung cấp:
   - answer: Đáp án đúng chuẩn xác (nếu đề dạng viết lại câu có từ gợi ý sẵn như "What _______?" thì ghi câu hoàn chỉnh hoặc phần điền và liệt kê thêm dạng còn lại vào acceptableAnswers).
   - acceptableAnswers: Mảng các cách viết đúng tương đương (ví dụ cả phần điền lẫn câu hoàn chỉnh, dạng viết tắt như "What's his job?", hoặc đáp án có/không kèm đơn vị).
   - hint: 1 gợi ý từng bước ngắn (không lộ đáp án).
   - explanation: Lời giải chi tiết dễ hiểu cho học sinh lớp 4 (xưng Thầy/Cô AI, gọi con).
   - topic: Tên chuyên đề ngắn (ví dụ: "Phép nhân số có nhiều chữ số", "Biện pháp nhân hóa", "Thì hiện tại tiếp diễn").
   - speakText: CHỈ nếu là môn Tiếng Anh, ghi câu/từ tiếng Anh cần đọc để phát âm.`;

      const response = await generateContentWithFallback({
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: pureBase64,
              },
            },
            { text: promptText },
          ],
        },
        config: {
          systemInstruction: TUTOR_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subject: { type: Type.STRING, description: "'math', 'vietnamese' hoặc 'english'" },
              summary: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    type: { type: Type.STRING, description: "'mcq' hoặc 'fill'" },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    answer: { type: Type.STRING },
                    acceptableAnswers: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hint: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    speakText: { type: Type.STRING },
                  },
                  required: ['prompt', 'type', 'answer', 'hint', 'explanation', 'topic'],
                },
              },
            },
            required: ['title', 'subject', 'questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const subject: Subject =
        subjectHint === 'math' || subjectHint === 'vietnamese' || subjectHint === 'english'
          ? subjectHint
          : normalizeSubject(parsed.subject);

      const questions = Array.isArray(parsed.questions)
        ? parsed.questions.map((q: Record<string, unknown>, idx: number) => {
            const opts = Array.isArray(q.options) ? q.options.map(String).filter(Boolean) : [];
            const isMcq = q.type === 'mcq' && opts.length >= 2;
            return {
              id: `scan-${Date.now()}-${idx}`,
              subject,
              topic: typeof q.topic === 'string' && q.topic ? q.topic : 'Phiếu bài tập của cô',
              level: 'basic' as const,
              cognitiveLevel: 2 as const,
              part: isMcq ? ('trac_nghiem' as const) : ('tu_luan' as const),
              type: isMcq ? ('mcq' as const) : ('fill' as const),
              prompt: String(q.prompt ?? `Câu ${idx + 1}`),
              options: isMcq ? opts : undefined,
              answer: String(q.answer ?? '').trim(),
              acceptableAnswers: Array.isArray(q.acceptableAnswers)
                ? q.acceptableAnswers.map(String).map((s) => s.trim()).filter(Boolean)
                : undefined,
              hint: String(q.hint ?? 'Con đọc kỹ đề bài và làm từng bước nhé.'),
              explanation: String(q.explanation ?? ''),
              speakText:
                subject === 'english' && typeof q.speakText === 'string' && q.speakText
                  ? q.speakText
                  : undefined,
              isAiGenerated: true,
            };
          })
        : [];

      if (questions.length === 0) {
        return res.status(422).json({
          error: 'AI chưa đọc rõ câu hỏi trong ảnh. Con hoặc bố mẹ hãy chụp ảnh rõ nét, đủ ánh sáng hơn rồi thử lại nhé!',
        });
      }

      return res.json({
        worksheet: {
          id: `ws-${Date.now()}`,
          title: typeof parsed.title === 'string' && parsed.title ? parsed.title : 'Phiếu bài tập của cô',
          subject,
          summary: typeof parsed.summary === 'string' ? parsed.summary : '',
          createdAt: new Date().toISOString(),
          questions,
        },
      });
    } catch (error) {
      return handleAiError(res, error, 'Không thể số hóa ảnh phiếu bài tập lúc này. Vui lòng thử lại!');
    }
  });

  // 5. Clone / Generate Similar Worksheet Set from an existing worksheet
  app.post('/api/ai/clone-worksheet', async (req: Request, res: Response) => {
    try {
      const { title, subject, questions } = req.body ?? {};
      if (!Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({ error: 'Phiếu mẫu không có câu hỏi.' });
      }

      const normSubject = normalizeSubject(subject);
      const sampleList = questions
        .slice(0, 12)
        .map((q: { prompt: string; type: string; answer: string; topic?: string }, i: number) =>
          `Câu ${i + 1} [${q.type}] (${q.topic ?? ''}): ${q.prompt} -> Đáp án: ${q.answer}`
        )
        .join('\n');

      const promptText = `Dựa vào bộ phiếu bài tập gốc "${title ?? 'Phiếu bài tập'}" môn ${getSubjectShortLabel(normSubject)} dưới đây, hãy sinh ra MỘT PHIẾU BÀI TẬP MỚI gồm ${Math.min(questions.length, 10)} câu hỏi tương tự.
Yêu cầu:
- Giữ nguyên dạng bài, cấu trúc kiến thức và mức độ khó của từng câu tương ứng, nhưng ĐỔI MỚI toàn bộ số liệu, ngữ liệu, tên nhân vật, đồ vật, tình huống hoặc từ vựng cùng chủ đề.
- Đáp án phải chính xác tuyệt đối.
- Cung cấp đủ hint (không lộ đáp án) và explanation (giọng Thầy/Cô AI).

Phiếu gốc:
${sampleList}`;

      const response = await generateContentWithFallback({
        contents: promptText,
        config: {
          systemInstruction: TUTOR_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    type: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    answer: { type: Type.STRING },
                    acceptableAnswers: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hint: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    speakText: { type: Type.STRING },
                  },
                  required: ['prompt', 'type', 'answer', 'hint', 'explanation', 'topic'],
                },
              },
            },
            required: ['title', 'questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const newQuestions = Array.isArray(parsed.questions)
        ? parsed.questions.map((q: Record<string, unknown>, idx: number) => {
            const opts = Array.isArray(q.options) ? q.options.map(String).filter(Boolean) : [];
            const isMcq = q.type === 'mcq' && opts.length >= 2;
            return {
              id: `clone-${Date.now()}-${idx}`,
              subject: normSubject,
              topic: typeof q.topic === 'string' && q.topic ? q.topic : 'Luyện tập mở rộng',
              level: 'basic' as const,
              cognitiveLevel: 2 as const,
              part: isMcq ? ('trac_nghiem' as const) : ('tu_luan' as const),
              type: isMcq ? ('mcq' as const) : ('fill' as const),
              prompt: String(q.prompt ?? `Câu ${idx + 1}`),
              options: isMcq ? opts : undefined,
              answer: String(q.answer ?? '').trim(),
              acceptableAnswers: Array.isArray(q.acceptableAnswers)
                ? q.acceptableAnswers.map(String).map((s) => s.trim()).filter(Boolean)
                : undefined,
              hint: String(q.hint ?? ''),
              explanation: String(q.explanation ?? ''),
              speakText:
                normSubject === 'english' && typeof q.speakText === 'string' && q.speakText
                  ? q.speakText
                  : undefined,
              isAiGenerated: true,
            };
          })
        : [];

      return res.json({
        worksheet: {
          id: `ws-clone-${Date.now()}`,
          title: typeof parsed.title === 'string' && parsed.title ? parsed.title : `${title} (Đề tương tự)`,
          subject: normSubject,
          summary: typeof parsed.summary === 'string' ? parsed.summary : 'Bộ đề luyện tập tương tự do Thầy/Cô AI biên soạn',
          createdAt: new Date().toISOString(),
          questions: newQuestions,
        },
      });
    } catch (error) {
      return handleAiError(res, error, 'Không thể sinh bộ đề tương tự lúc này. Con thử lại sau nhé!');
    }
  });

  // 6. Parse Uploaded File(s) (DOCX, PDF, TXT, or up to 4 Image pages in 1 AI call)
  // Supports both async job polling (/start + /status/:jobId) to eliminate proxy 60s timeouts
  // and direct POST (/api/ai/parse-file)
  type InteractionPart =
    | { type: 'text'; text: string }
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'document'; mime_type: string; data: string };

  interface PreparedParseInput {
    interactionInput: InteractionPart[];
    rawExtractedTexts: string[];
    safeFileName: string;
    pageCount: number;
    subjectHint: unknown;
    customTitle: unknown;
  }

  class ParseInputValidationError extends Error {
    statusCode: number;
    constructor(statusCode: number, message: string) {
      super(message);
      this.statusCode = statusCode;
    }
  }

  const PARSE_SCHEMA = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      subject: {
        type: 'string',
        enum: ['math', 'vietnamese', 'english'],
        description: "'math', 'vietnamese' hoặc 'english'",
      },
      summary: { type: 'string' },
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            prompt: { type: 'string' },
            passage: { type: 'string' },
            type: {
              type: 'string',
              enum: ['mcq', 'fill'],
              description: "'mcq' hoặc 'fill'",
            },
            options: { type: 'array', items: { type: 'string' } },
            answer: { type: 'string' },
            acceptableAnswers: { type: 'array', items: { type: 'string' } },
            hint: { type: 'string' },
            explanation: { type: 'string' },
            topic: { type: 'string' },
            level: {
              type: 'string',
              enum: ['basic', 'advanced'],
              description: "'basic' hoặc 'advanced'",
            },
            speakText: { type: 'string' },
          },
          required: ['prompt', 'type', 'answer', 'hint', 'explanation', 'topic'],
        },
      },
    },
    required: ['title', 'subject', 'questions'],
  };

  function detectSubjectFromRawText(rawText: string, subjectHint: unknown): Subject {
    if (subjectHint === 'math' || subjectHint === 'vietnamese' || subjectHint === 'english') {
      return subjectHint;
    }
    const lower = rawText.toLowerCase();
    if (
      /\b(tiếng anh|english|unit \d+|fill in the blank|choose the correct|what is|how many|where are|listen and)\b/i.test(
        lower
      )
    ) {
      return 'english';
    }
    if (
      /\b(tiếng việt|chính tả|luyện từ và câu|tập làm văn|từ láy|từ ghép|nhân hóa|so sánh|đọc hiểu|tìm từ|đặt câu|danh từ|động từ|tính từ)\b/i.test(
        lower
      )
    ) {
      return 'vietnamese';
    }
    return 'math';
  }

  function parseExtractedTextFallback(params: {
    rawText: string;
    subjectHint: unknown;
    safeFileName: string;
    customTitle: unknown;
  }): Record<string, unknown> | null {
    const normalizedText = params.rawText.replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim();
    if (normalizedText.length < 10) return null;

    const subject = detectSubjectFromRawText(normalizedText, params.subjectHint);

    // Split optional answer key section at bottom
    const answerKeySplit = normalizedText.split(
      /\n\s*(?:ĐÁP ÁN|HƯỚNG DẪN CHẤM|ANSWER KEY|Đáp án tham khảo)\s*[:\-]?\s*\n/i
    );
    const bodyText = answerKeySplit[0] || normalizedText;
    const answerKeySection = answerKeySplit.slice(1).join('\n');

    const answerKeyMap = new Map<number, string>();
    if (answerKeySection) {
      const keyLines = answerKeySection.split('\n').map((l) => l.trim()).filter(Boolean);
      for (const line of keyLines) {
        const m = line.match(/^(?:Câu|Bài|Question)?\s*(\d+)\s*[.):\-–]\s*(.+)$/i);
        if (m) {
          answerKeyMap.set(Number(m[1]), m[2].trim());
        }
      }
    }

    const lines = bodyText.split('\n').map((l) => l.trim()).filter(Boolean);

    type RawBlock = { num: number | null; lines: string[] };
    const blocks: RawBlock[] = [];
    let currentBlock: RawBlock | null = null;

    const isSectionHeader = (line: string) =>
      /^(?:PHẦN|Phần|I+|V|X)\s*[.:\-)]/i.test(line) &&
      !/^(?:Câu|Bài|Question)\s*\d+/i.test(line);

    const matchQuestionStart = (line: string): { num: number; rest: string } | null => {
      const explicit = line.match(/^(?:Câu|Bài|Question)\s*(\d+)\s*[.):\-–]?\s*(.*)$/i);
      if (explicit) {
        return { num: Number(explicit[1]), rest: explicit[2].trim() };
      }
      const numbered = line.match(/^(\d{1,2})\s*[.)]\s+(.+)$/);
      if (numbered) {
        return { num: Number(numbered[1]), rest: numbered[2].trim() };
      }
      return null;
    };

    for (const line of lines) {
      if (isSectionHeader(line)) continue;
      const startMatch = matchQuestionStart(line);
      if (startMatch) {
        if (currentBlock && currentBlock.lines.length > 0) {
          blocks.push(currentBlock);
        }
        currentBlock = {
          num: startMatch.num,
          lines: startMatch.rest ? [startMatch.rest] : [],
        };
      } else if (currentBlock) {
        currentBlock.lines.push(line);
      }
    }
    if (currentBlock && currentBlock.lines.length > 0) {
      blocks.push(currentBlock);
    }

    // Fallback if document didn't use Câu/Bài/1. headers
    if (blocks.length === 0) {
      const nonHeaderLines = lines.filter((l) => !isSectionHeader(l) && l.length >= 6);
      for (let i = 0; i < Math.min(nonHeaderLines.length, 25); i += 1) {
        blocks.push({ num: i + 1, lines: [nonHeaderLines[i]] });
      }
    }

    const extractInlineOptions = (text: string): { cleanText: string; options: string[]; starIdx: number } => {
      // Match patterns like "A. foo B. bar C. baz D. qux" or multiline A./B./C./D.
      const optionTokenRegex = /(?:^|\s)([A-Da-d])\s*[.)]\s+/g;
      const matches: Array<{ letter: string; idx: number; endIdx: number }> = [];
      let m: RegExpExecArray | null;
      while ((m = optionTokenRegex.exec(text)) !== null) {
        matches.push({ letter: m[1].toUpperCase(), idx: m.index, endIdx: m.index + m[0].length });
      }

      // Only treat as MCQ options if starts with A and has >= 2 sequential letters
      const firstAIdx = matches.findIndex((item) => item.letter === 'A');
      if (firstAIdx === -1) return { cleanText: text, options: [], starIdx: -1 };
      const seq = matches.slice(firstAIdx);
      if (seq.length < 2) return { cleanText: text, options: [], starIdx: -1 };

      const cleanText = text.slice(0, seq[0].idx).trim();
      const options: string[] = [];
      let starIdx = -1;
      for (let i = 0; i < seq.length; i += 1) {
        const start = seq[i].endIdx;
        const end = i + 1 < seq.length ? seq[i + 1].idx : text.length;
        let opt = text.slice(start, end).trim();
        if (/\*|\(đúng\)|\(correct\)/i.test(opt)) {
          starIdx = options.length;
          opt = opt.replace(/\*|\(đúng\)|\(correct\)/gi, '').trim();
        }
        if (opt) options.push(opt);
      }

      return { cleanText, options, starIdx };
    };

    const parsedQuestions: Array<Record<string, unknown>> = [];

    for (let idx = 0; idx < blocks.length && parsedQuestions.length < 30; idx += 1) {
      const blk = blocks[idx];
      let inlineAnswer = '';
      const filteredLines: string[] = [];

      for (const l of blk.lines) {
        const ansLine = l.match(/^(?:Đáp án|Trả lời|Key|Answer)\s*[:\-–]\s*(.+)$/i);
        if (ansLine) {
          inlineAnswer = ansLine[1].trim();
        } else {
          filteredLines.push(l);
        }
      }

      const joined = filteredLines.join('\n').trim();
      if (!joined) continue;

      const { cleanText, options, starIdx } = extractInlineOptions(joined);
      const uniqueOpts = Array.from(new Set(options));
      const isMcq = uniqueOpts.length >= 2;
      const promptStr = (cleanText || joined).trim();
      if (!promptStr) continue;

      const mappedKey = blk.num !== null ? answerKeyMap.get(blk.num) || '' : '';
      let finalAnswer = inlineAnswer || mappedKey;

      if (isMcq) {
        if (finalAnswer) {
          const letterMatch = finalAnswer.match(/^([A-Da-d])(?:[.):\-\s]|$)/);
          if (letterMatch) {
            const optIdx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
            if (optIdx >= 0 && optIdx < uniqueOpts.length) {
              finalAnswer = uniqueOpts[optIdx];
            }
          } else {
            const matchedOpt = uniqueOpts.find(
              (o) => o.toLowerCase() === finalAnswer.toLowerCase()
            );
            finalAnswer = matchedOpt || uniqueOpts[0];
          }
        } else if (starIdx >= 0 && starIdx < uniqueOpts.length) {
          finalAnswer = uniqueOpts[starIdx];
        } else {
          finalAnswer = uniqueOpts[0];
        }
      }

      parsedQuestions.push({
        id: `file-local-${Date.now()}-${idx}`,
        subject,
        topic: 'Phiếu bài tập của cô',
        level: 'basic' as const,
        cognitiveLevel: 2 as const,
        part: isMcq ? ('trac_nghiem' as const) : ('tu_luan' as const),
        type: isMcq ? ('mcq' as const) : ('fill' as const),
        prompt: promptStr,
        options: isMcq ? uniqueOpts : undefined,
        answer: finalAnswer,
        hint:
          subject === 'english'
            ? 'Con đọc kỹ câu hỏi, chú ý từ khóa và ngữ pháp trong câu để làm bài nhé!'
            : subject === 'vietnamese'
              ? 'Con đọc kỹ yêu cầu đề bài, chú ý chính tả và dấu câu khi trả lời nhé!'
              : 'Con đọc kỹ đề bài, xác định dữ kiện đã cho và tính từng bước thật cẩn thận nhé!',
        explanation: finalAnswer
          ? `Đáp án tham khảo từ tài liệu: ${finalAnswer}.`
          : 'Tài liệu Word không đính kèm đáp án sẵn. Con làm bài rồi bấm kiểm tra hoặc nhờ bố mẹ đối chiếu nhé!',
        isAiGenerated: false,
      });
    }

    if (parsedQuestions.length === 0) return null;

    const customTitleClean =
      typeof params.customTitle === 'string' && params.customTitle.trim()
        ? params.customTitle.trim().slice(0, 160)
        : '';
    const defaultTitle = params.safeFileName.replace(/\.[^.]+$/, '') || 'Phiếu bài tập của cô';

    return {
      id: `ws-file-${Date.now()}`,
      title: customTitleClean || defaultTitle,
      subject,
      summary: `Trích xuất trực tiếp từ "${params.safeFileName}" (${parsedQuestions.length} câu hỏi).`,
      sourceFileName: params.safeFileName,
      createdAt: new Date().toISOString(),
      questions: parsedQuestions,
    };
  }

  async function prepareParseInput(body: Record<string, unknown>): Promise<PreparedParseInput> {
    const { fileBase64, fileName, mimeType, files, subjectHint, mode, customTitle } = body ?? {};

    type IncomingFileItem = { fileBase64: string; fileName: string; mimeType: string };
    const incomingFiles: IncomingFileItem[] =
      Array.isArray(files) && files.length > 0
        ? files
            .slice(0, 4)
            .filter(
              (f: unknown): f is IncomingFileItem =>
                Boolean(f && typeof f === 'object' && typeof (f as IncomingFileItem).fileBase64 === 'string')
            )
        : typeof fileBase64 === 'string' && fileBase64.trim()
          ? [{ fileBase64, fileName: String(fileName || 'tai-lieu-cua-co'), mimeType: String(mimeType || '') }]
          : [];

    if (incomingFiles.length === 0) {
      throw new ParseInputValidationError(
        400,
        'Vui lòng chọn tệp đề thi hoặc chụp ảnh phiếu bài tập trước khi phân tích.'
      );
    }

    const sanitizeName = (raw: unknown) => {
      if (typeof raw !== 'string') return 'tai-lieu-cua-co';
      const cleaned = raw
        .replace(/[/\\:*?"<>|\x00-\x1f]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleaned) return 'tai-lieu-cua-co';
      if (cleaned.length <= 120) return cleaned;
      const ext = path.extname(cleaned);
      if (ext && ext.length <= 10) {
        return `${cleaned.slice(0, 120 - ext.length)}${ext}`;
      }
      return cleaned.slice(0, 120);
    };

    const decodeXmlEntities = (s: string) =>
      s
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
          const cp = parseInt(hex, 16);
          return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
        })
        .replace(/&#(\d+);/g, (_, dec) => {
          const cp = parseInt(dec, 10);
          return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
        });

    const extractXmlParagraphText = (xml: string): string => {
      const normalized = xml
        .replace(/<w:tab\b[^>]*\/>/g, ' ')
        .replace(/<w:(?:br|cr)\b[^>]*\/>/g, '\n')
        .replace(/<\/w:tc>/g, ' | ')
        .replace(/<\/w:(?:p|tr)>/g, '\n');
      const chunks: string[] = [];
      const tokenRe = /<(?:w:t|m:t|w:delText|w:instrText)\b[^>]*>([\s\S]*?)<\/(?:w:t|m:t|w:delText|w:instrText)>|(\n)|(\s\|\s)/g;
      let match: RegExpExecArray | null;
      while ((match = tokenRe.exec(normalized)) !== null) {
        if (match[1] !== undefined) {
          chunks.push(decodeXmlEntities(match[1]));
        } else if (match[2]) {
          chunks.push('\n');
        } else if (match[3]) {
          chunks.push(' | ');
        }
      }
      return chunks
        .join('')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    };

    const extractDocxXmlFallback = (buf: Buffer): string => {
      try {
        // Locate End of Central Directory (EOCD) signature 0x06054b50
        let eocdOffset = -1;
        const minOffset = Math.max(0, buf.length - 65557);
        for (let i = buf.length - 22; i >= minOffset; i -= 1) {
          if (buf.readUInt32LE(i) === 0x06054b50) {
            eocdOffset = i;
            break;
          }
        }
        if (eocdOffset === -1) return '';

        const totalEntries = buf.readUInt16LE(eocdOffset + 10);
        const cdOffset = buf.readUInt32LE(eocdOffset + 16);
        let pos = cdOffset;
        const xmlParts: Array<{ name: string; text: string }> = [];

        for (let idx = 0; idx < totalEntries && pos + 46 <= buf.length; idx += 1) {
          if (buf.readUInt32LE(pos) !== 0x02014b50) break;
          const compressionMethod = buf.readUInt16LE(pos + 10);
          const compressedSize = buf.readUInt32LE(pos + 20);
          const nameLen = buf.readUInt16LE(pos + 28);
          const extraLen = buf.readUInt16LE(pos + 30);
          const commentLen = buf.readUInt16LE(pos + 32);
          const localHeaderOffset = buf.readUInt32LE(pos + 42);
          const entryName = buf.toString('utf8', pos + 46, pos + 46 + nameLen);
          pos += 46 + nameLen + extraLen + commentLen;

          if (!/^word\/(?:document|header\d*|footer\d*|footnotes|endnotes)\.xml$/i.test(entryName)) {
            continue;
          }
          if (localHeaderOffset + 30 > buf.length) continue;
          if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;

          const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
          const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
          const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
          const dataEnd = dataStart + compressedSize;
          if (dataEnd > buf.length) continue;

          const rawSlice = buf.subarray(dataStart, dataEnd);
          let xmlBuf: Buffer | null = null;
          if (compressionMethod === 0) {
            xmlBuf = rawSlice;
          } else if (compressionMethod === 8) {
            xmlBuf = zlib.inflateRawSync(rawSlice);
          }
          if (!xmlBuf) continue;

          const text = extractXmlParagraphText(xmlBuf.toString('utf8'));
          if (text) {
            xmlParts.push({ name: entryName, text });
          }
        }

        // Prioritize document.xml first
        xmlParts.sort((a, b) => {
          if (a.name.toLowerCase() === 'word/document.xml') return -1;
          if (b.name.toLowerCase() === 'word/document.xml') return 1;
          return a.name.localeCompare(b.name);
        });
        return xmlParts.map((p) => p.text).join('\n\n').trim();
      } catch {
        return '';
      }
    };

    const extractRtfText = (buf: Buffer): string => {
      const raw = buf.toString('latin1');
      return raw
        .replace(/\\par[d]?/g, '\n')
        .replace(/\\tab/g, ' ')
        .replace(/\\u(-?\d+)\??/g, (_, code) => {
          const n = Number(code);
          const cp = n < 0 ? n + 65536 : n;
          return Number.isFinite(cp) ? String.fromCharCode(cp) : '';
        })
        .replace(/\\'[0-9a-fA-F]{2}/g, '')
        .replace(/\\[a-zA-Z]+-?\d* ?/g, '')
        .replace(/[{}]/g, '')
        .replace(/\r\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    };

    const extractHtmlDocText = (buf: Buffer): string => {
      const raw = buf.toString('utf8');
      return decodeXmlEntities(
        raw
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<\/(?:p|div|tr|li|h[1-6]|br)\s*>/gi, '\n')
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, ' ')
      )
        .replace(/[ \t]+\n/g, '\n')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    };

    type FileKind = 'docx' | 'pdf' | 'txt' | 'image';
    const contentParts: InteractionPart[] = [];
    const rawExtractedTexts: string[] = [];
    const safeNames: string[] = [];
    let totalDecodedBytes = 0;

    for (let i = 0; i < incomingFiles.length; i += 1) {
      const item = incomingFiles[i];
      const safeName = sanitizeName(item.fileName);
      safeNames.push(safeName);

      const ext = path.extname(safeName).toLowerCase();
      const lowerMime = typeof item.mimeType === 'string' ? item.mimeType.toLowerCase().trim() : '';

      if (ext === '.doc' || lowerMime === 'application/msword') {
        throw new ParseInputValidationError(
          400,
          'Định dạng Word cũ (.doc) chưa hỗ trợ trực tiếp. Hãy mở file trong Word chọn "Save As -> .docx" hoặc xuất ra ".pdf" rồi tải lên nhé!'
        );
      }

      let fileKind: FileKind | null = null;
      let resolvedImageMime = 'image/jpeg';

      if (
        ext === '.docx' ||
        lowerMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        fileKind = 'docx';
      } else if (ext === '.pdf' || lowerMime === 'application/pdf') {
        fileKind = 'pdf';
      } else if (ext === '.txt' || lowerMime === 'text/plain') {
        fileKind = 'txt';
      } else if (
        ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ||
        ['image/jpeg', 'image/png', 'image/webp'].includes(lowerMime)
      ) {
        fileKind = 'image';
        if (lowerMime === 'image/png' || ext === '.png') resolvedImageMime = 'image/png';
        else if (lowerMime === 'image/webp' || ext === '.webp') resolvedImageMime = 'image/webp';
        else resolvedImageMime = 'image/jpeg';
      }

      if (!fileKind) {
        throw new ParseInputValidationError(
          400,
          'Định dạng file chưa được hỗ trợ. Vui lòng tải file Word (.docx), PDF (.pdf), văn bản (.txt) hoặc ảnh (JPG, PNG, WEBP).'
        );
      }

      const pureBase64 = item.fileBase64.includes(',') ? item.fileBase64.split(',')[1] : item.fileBase64;
      if (!pureBase64 || pureBase64.length > 22 * 1024 * 1024) {
        throw new ParseInputValidationError(
          400,
          'Tệp tải lên quá lớn (tối đa 15MB). Vui lòng nén nhỏ hoặc tách bớt trang rồi thử lại.'
        );
      }

      const buffer = Buffer.from(pureBase64, 'base64');
      totalDecodedBytes += buffer.length;
      if (buffer.length === 0 || totalDecodedBytes > 20 * 1024 * 1024) {
        throw new ParseInputValidationError(
          400,
          'Tổng dung lượng tệp không hợp lệ hoặc vượt quá giới hạn 20MB.'
        );
      }

      if (fileKind === 'docx') {
        let extractedText = '';
        const docxEmbeddedImages: Array<{ mime_type: string; data: string }> = [];

        // Detect renamed legacy .doc (OLE2 binary), RTF, or HTML saved with .docx extension
        const isOle2LegacyDoc =
          buffer.length >= 4 &&
          buffer[0] === 0xd0 &&
          buffer[1] === 0xcf &&
          buffer[2] === 0x11 &&
          buffer[3] === 0xe0;
        const headAscii = buffer.subarray(0, 64).toString('utf8').trimStart();
        const isZip =
          buffer.length >= 4 &&
          buffer[0] === 0x50 &&
          buffer[1] === 0x4b &&
          (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07);

        if (isOle2LegacyDoc) {
          throw new ParseInputValidationError(
            400,
            'Tệp này thực chất đang ở định dạng Word cũ (.doc) hoặc có mật khẩu bảo vệ dù đuôi là .docx. Phụ huynh hãy mở bằng Word rồi chọn "Save As -> Word Document (.docx)" hoặc xuất ra ".pdf" nhé!'
          );
        }

        if (headAscii.startsWith('{\\rtf')) {
          extractedText = extractRtfText(buffer);
        } else if (/^(?:<!doctype\s+html|<html|<meta|MIME-Version:)/i.test(headAscii)) {
          extractedText = extractHtmlDocText(buffer);
        } else if (isZip) {
          let mammothText = '';
          let mammothFailed = false;
          try {
            const result = await mammoth.extractRawText({ buffer });
            mammothText = (result.value || '').replace(/\r\n/g, '\n').trim();
          } catch {
            mammothFailed = true;
          }

          // Fallback/supplemental OOXML extraction recovers Word math equations (<m:t>) and text boxes (<w:txbxContent>)
          const xmlText = extractDocxXmlFallback(buffer);
          if (mammothFailed) {
            extractedText = xmlText;
          } else if (xmlText.length > mammothText.length + 40 || mammothText.length < 20) {
            extractedText = xmlText;
          } else {
            extractedText = mammothText;
          }

          // Extract embedded raster images safely (without letting image conversion errors fail text extraction)
          if (extractedText.length < 300) {
            try {
              await mammoth.convertToHtml(
                { buffer },
                {
                  convertImage: mammoth.images.imgElement(async (image) => {
                    if (
                      docxEmbeddedImages.length < 4 &&
                      ['image/jpeg', 'image/png', 'image/webp'].includes(image.contentType)
                    ) {
                      const imgB64 = await image.read('base64');
                      if (imgB64 && imgB64.length < 8 * 1024 * 1024) {
                        docxEmbeddedImages.push({
                          mime_type: image.contentType,
                          data: imgB64,
                        });
                      }
                    }
                    return { src: '' };
                  }),
                }
              );
            } catch {
              // Ignore embedded image conversion failures when text is already extracted
            }
          }

          if (mammothFailed && extractedText.length < 10 && docxEmbeddedImages.length === 0) {
            throw new ParseInputValidationError(
              400,
              'Không đọc được file Word (.docx) này. Vui lòng kiểm tra file không bị hỏng hoặc mật khẩu bảo vệ.'
            );
          }
        } else {
          // Plain text saved with .docx extension
          const utf8Candidate = buffer.toString('utf8').replace(/\r\n/g, '\n').trim();
          const printableRatio =
            utf8Candidate.length > 0
              ? utf8Candidate.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/g, '').length / utf8Candidate.length
              : 0;
          if (utf8Candidate.length >= 15 && printableRatio > 0.9) {
            extractedText = utf8Candidate;
          } else {
            throw new ParseInputValidationError(
              400,
              'Không đọc được file Word (.docx) này. Vui lòng kiểm tra file không bị hỏng hoặc mật khẩu bảo vệ.'
            );
          }
        }

        if (extractedText.length < 10 && docxEmbeddedImages.length === 0) {
          throw new ParseInputValidationError(
            422,
            'File Word (.docx) này có vẻ trống hoặc chỉ chứa định dạng ảnh/công thức không đọc được. Hãy xuất ra PDF hoặc chụp ảnh phiếu rồi tải lên nhé!'
          );
        }

        if (extractedText.length >= 10) {
          rawExtractedTexts.push(extractedText.slice(0, 35000));
          contentParts.push({
            type: 'text',
            text: `--- NỘI DUNG TÀI LIỆU WORD "${safeName}" ---\n${extractedText.slice(0, 35000)}`,
          });
        }
        for (const embImg of docxEmbeddedImages) {
          contentParts.push({
            type: 'image',
            mime_type: embImg.mime_type,
            data: embImg.data,
          });
        }
      } else if (fileKind === 'txt') {
        const extractedText = buffer.toString('utf8').replace(/\r\n/g, '\n').trim();
        if (extractedText.length < 10) {
          throw new ParseInputValidationError(422, 'File văn bản (.txt) không có đủ nội dung câu hỏi.');
        }
        rawExtractedTexts.push(extractedText.slice(0, 35000));
        contentParts.push({
          type: 'text',
          text: `--- NỘI DUNG TÀI LIỆU VĂN BẢN "${safeName}" ---\n${extractedText.slice(0, 35000)}`,
        });
      } else if (fileKind === 'pdf') {
        contentParts.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: pureBase64,
        });
      } else {
        contentParts.push({
          type: 'image',
          mime_type: resolvedImageMime,
          data: pureBase64,
        });
      }
    }

    if (getConfiguredApiKeys().length === 0 && rawExtractedTexts.length === 0) {
      throw new ParseInputValidationError(
        403,
        'Chưa cấu hình hoặc khóa API Gemini không hợp lệ. Vui lòng kiểm tra trong mục Settings > Secrets.'
      );
    }

    const safeFileName = safeNames.join(', ').slice(0, 140);
    const subjectInstruction =
      subjectHint === 'math'
        ? 'Môn học của tài liệu là: Toán lớp 4 ("math").'
        : subjectHint === 'vietnamese'
          ? 'Môn học của tài liệu là: Tiếng Việt lớp 4 ("vietnamese").'
          : subjectHint === 'english'
            ? 'Môn học của tài liệu là: Tiếng Anh lớp 4 ("english").'
            : 'Hãy tự nhận diện môn học của tài liệu là Toán ("math"), Tiếng Việt ("vietnamese") hay Tiếng Anh ("english").';

    const docRoleLabel =
      mode === 'exam'
        ? 'đề kiểm tra / kỳ thi'
        : mode === 'tutoring'
          ? 'phiếu bài tập học thêm về nhà của cô giao'
          : 'phiếu bài tập';

    const tutoringExtraRule =
      mode === 'tutoring'
        ? '\n7. ĐẶC BIỆT CHO PHIẾU HỌC THÊM: "hint" viết thật ngắn gọn 1 câu gợi ý bước đầu (TUYỆT ĐỐI KHÔNG lộ đáp án). "explanation" viết lời giải ngắn gọn 1-2 câu.'
        : '';

    const baseInstruction = `Hãy đọc toàn bộ ${docRoleLabel} lớp 4 sau (${safeNames.length} tệp/trang: "${safeFileName}") và chuyển các câu hỏi thành JSON chuẩn để học sinh làm bài trực tiếp.
${subjectInstruction}
Quy tắc BẮT BUỘC:
1. Đặt tiêu đề ngắn gọn (title) theo tài liệu.
2. Trích xuất đầy đủ, chính xác từng câu hỏi theo thứ tự (tối đa 30 câu). Nếu 1 bài có nhiều ý nhỏ a, b, c, d độc lập thì tách thành các câu riêng.
3. Phân loại trường "type" CHỈ dùng đúng 1 trong 2 giá trị "mcq" hoặc "fill":
   - "mcq": Khi câu hỏi có phương án chọn (A, B, C, D). Đưa danh sách phương án sạch vào "options" (bỏ A., B., C., D.), và "answer" trùng khớp hoàn toàn với 1 phần tử trong "options".
   - "fill": Khi điền số, điền từ, đặt tính, giải toán lời văn, sắp xếp từ, viết câu... Nếu đề viết lại câu có sẵn từ đầu dòng như "What _____?", ưu tiên đặt đáp án hoàn chỉnh (vd: "What is his job?") hoặc đưa cả phần điền lẫn câu hoàn chỉnh vào "acceptableAnswers".
4. Nếu có đoạn văn đọc hiểu chung, đưa đoạn văn vào trường "passage" của các câu liên quan.
5. Tự giải cẩn thận từng câu và KIỂM CHỨNG ĐỘ CHÍNH XÁC 100%:
   - ĐẶC BIỆT VỚI MÔN TOÁN: Trước khi ghi "answer", BẮT BUỘC tự nhẩm giải từng bước rồi THỬ NGƯỢC KẾT QUẢ VÀO TẤT CẢ ĐIỀU KIỆN CỦA ĐỀ BÀI (kiểm tra tổng, hiệu, tích, thương, tính chẵn/lẻ của từng số, số lượng số nằm giữa, đơn vị). Nếu thử lại thấy sai bất kỳ điều kiện nào (ví dụ đề yêu cầu "hai số lẻ" mà tính ra số chẵn) thì PHẢI tính lại cho đến khi đúng hoàn toàn!
   - Lưu ý công thức bài toán khoảng cách chẵn/lẻ lớp 4 (TUYỆT ĐỐI KHÔNG NHẦM):
     * Giữa 2 số LẺ có k số CHẴN (hoặc giữa 2 số CHẴN có k số LẺ) => Hiệu = k × 2.
     * Giữa 2 số LẺ có k số LẺ (hoặc giữa 2 số CHẴN có k số CHẴN) => Hiệu = (k + 1) × 2.
     * Giữa 1 số CHẴN và 1 số LẺ có k số CHẴN (hoặc k số LẺ) => Hiệu = k × 2 + 1.
   - answer: Đáp án đúng 100% (nếu tài liệu có bảng đáp án ở cuối thì đối chiếu dùng đáp án đó, không biến bảng đáp án thành câu hỏi).
   - acceptableAnswers: Các cách viết đúng tương đương (nếu tìm 2 số như "315 và 351" thì liệt kê cả "351 và 315", "315, 351", "351, 315"; câu đầy đủ vs phần điền; viết tắt tiếng Anh; có/không kèm đơn vị).
   - hint: 1 câu ngắn gọn hướng dẫn đúng công thức/cách làm bằng tiếng Việt (tuyệt đối không lộ kết quả).
   - explanation: 1-2 câu giải thích đúng phép tính và khớp 100% với answer bằng tiếng Việt (xưng Thầy/Cô AI gọi con).
   - topic: Tên dạng bài ngắn gọn.
   - level: Chỉ dùng "basic" hoặc "advanced".
   - speakText: CHỈ điền nếu là môn Tiếng Anh (câu/từ tiếng Anh cần đọc).${tutoringExtraRule}`;

    return {
      interactionInput: [...contentParts, { type: 'text', text: baseInstruction }],
      rawExtractedTexts,
      safeFileName,
      pageCount: safeNames.length,
      subjectHint,
      customTitle,
    };
  }

  async function executeParseJob(
    prepared: PreparedParseInput,
    onStage?: (stage: string) => void
  ): Promise<Record<string, unknown>> {
    const callModelWithTimeout = async (
      apiKey: string,
      model: string,
      thinkingLevel: 'minimal' | 'low' | 'medium',
      timeoutMs: number
    ) => {
      const scopedAi = getAiClient(timeoutMs, apiKey);
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          scopedAi.interactions.create({
            model,
            input: prepared.interactionInput,
            system_instruction: TUTOR_SYSTEM_PROMPT,
            store: false,
            generation_config: {
              thinking_level: thinkingLevel,
            },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: PARSE_SCHEMA,
            },
          }),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error('PARSE_TIMEOUT')), timeoutMs);
          }),
        ]);
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    const apiKeys = getConfiguredApiKeys();
    const modelPlans: Array<{ model: string; thinking: 'minimal' | 'low' | 'medium'; timeoutMs: number; label: string }> = [
      {
        model: HELIUM_FALLBACK_MODEL,
        thinking: 'medium',
        timeoutMs: 90000,
        label: `Đang đọc ${prepared.pageCount} trang tài liệu và kiểm chứng đáp án chính xác...`,
      },
      ...(Date.now() >= hydrogenRateLimitedUntil
        ? [
            {
              model: MODEL_NAME,
              thinking: 'medium' as const,
              timeoutMs: 90000,
              label: 'Đang chuyển sang mô hình phân tích sâu để kiểm chứng bài giải...',
            },
          ]
        : []),
      {
        model: FAST_FALLBACK_MODEL,
        thinking: 'low',
        timeoutMs: 75000,
        label: 'Đang chuyển mô hình AI dự phòng để đọc tài liệu...',
      },
    ];

    let interaction: Awaited<ReturnType<typeof callModelWithTimeout>> | null = null;
    let lastError: unknown = apiKeys.length === 0 ? new Error('MISSING_API_KEY') : null;

    keyLoop: for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx += 1) {
      const apiKey = apiKeys[keyIdx];
      for (let planIdx = 0; planIdx < modelPlans.length; planIdx += 1) {
        const plan = modelPlans[planIdx];
        const keyNote = keyIdx > 0 ? ' (dùng khóa dự phòng)' : '';
        onStage?.(`${plan.label}${keyNote}`);
        try {
          const candidate = await callModelWithTimeout(
            apiKey,
            plan.model,
            plan.thinking,
            plan.timeoutMs
          );
          if (candidate?.output_text && candidate.output_text.trim().length > 2) {
            interaction = candidate;
            break keyLoop;
          }
        } catch (err) {
          lastError = err;
          if (plan.model === MODEL_NAME && isRateLimitError(err)) {
            hydrogenRateLimitedUntil = Date.now() + 6 * 60 * 60 * 1000;
          }
          if (isAuthError(err)) {
            console.log(`[parse-file] Key #${keyIdx + 1} auth failed, switching to next key if available.`);
            break;
          }
          console.log(
            `[parse-file] Key #${keyIdx + 1} ${plan.model} failed (${err instanceof Error ? err.message : String(err)})`
          );
          await new Promise((r) => setTimeout(r, 500));
        }
      }
    }

    if (!interaction) {
      if (prepared.rawExtractedTexts.length > 0) {
        onStage?.('AI đang hết hạn mức hoặc bận — đang trích xuất trực tiếp từ nội dung Word/Text...');
        const localFallback = parseExtractedTextFallback({
          rawText: prepared.rawExtractedTexts.join('\n\n'),
          subjectHint: prepared.subjectHint,
          safeFileName: prepared.safeFileName,
          customTitle: prepared.customTitle,
        });
        if (localFallback) {
          return localFallback;
        }
      }
      throw lastError || new Error('PARSE_TIMEOUT');
    }

    onStage?.('Đang kiểm tra và đóng gói phiếu bài tập...');

    const cleanedOutput = (interaction.output_text ?? '{}')
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const firstBrace = cleanedOutput.indexOf('{');
    const lastBrace = cleanedOutput.lastIndexOf('}');
    const rawOutput =
      firstBrace !== -1 && lastBrace > firstBrace
        ? cleanedOutput.slice(firstBrace, lastBrace + 1)
        : cleanedOutput;

    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(rawOutput);
    } catch {
      if (prepared.rawExtractedTexts.length > 0) {
        const localFallback = parseExtractedTextFallback({
          rawText: prepared.rawExtractedTexts.join('\n\n'),
          subjectHint: prepared.subjectHint,
          safeFileName: prepared.safeFileName,
          customTitle: prepared.customTitle,
        });
        if (localFallback) {
          return localFallback;
        }
      }
      throw new ParseInputValidationError(
        502,
        'AI trả về định dạng chưa chuẩn khi đọc tài liệu. Vui lòng bấm thử lại nhé!'
      );
    }

    const subject: Subject =
      prepared.subjectHint === 'math' ||
      prepared.subjectHint === 'vietnamese' ||
      prepared.subjectHint === 'english'
        ? prepared.subjectHint
        : normalizeSubject(parsed.subject);

    const stripOptionPrefix = (s: string) => s.replace(/^[A-Da-d]\s*[.):\-]\s*/, '').trim();

    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions.slice(0, 40) : [];
    const questions = rawQuestions
      .map((item: unknown, idx: number) => {
        const q = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        const promptStr = String(q.prompt ?? '').trim();
        if (!promptStr) return null;

        const rawOpts = Array.isArray(q.options)
          ? q.options.map((o) => stripOptionPrefix(String(o ?? '').trim())).filter(Boolean)
          : [];
        const uniqueOpts = Array.from(new Set(rawOpts));
        const rawType = String(q.type ?? '').toLowerCase().trim();
        const isMcq = uniqueOpts.length >= 2 && rawType !== 'fill';

        let finalAnswer = String(q.answer ?? '').trim();
        if (isMcq) {
          const cleanedAns = stripOptionPrefix(finalAnswer);
          const exactMatch = uniqueOpts.find((o) => o === finalAnswer || o === cleanedAns);
          if (exactMatch) {
            finalAnswer = exactMatch;
          } else {
            const letterMatch = finalAnswer.match(/^([A-Da-d])(?:[.):\-\s]|$)/);
            if (letterMatch) {
              const optIdx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
              if (optIdx >= 0 && optIdx < uniqueOpts.length) {
                finalAnswer = uniqueOpts[optIdx];
              }
            }
            if (!uniqueOpts.includes(finalAnswer)) {
              const ciMatch = uniqueOpts.find(
                (o) => o.toLowerCase() === cleanedAns.toLowerCase()
              );
              finalAnswer = ciMatch || uniqueOpts[0];
            }
          }
        }

        const qLevel = q.level === 'advanced' ? ('advanced' as const) : ('basic' as const);
        const passageStr =
          typeof q.passage === 'string' && q.passage.trim()
            ? q.passage.trim().slice(0, 2000)
            : undefined;

        return {
          id: `file-${Date.now()}-${idx}`,
          subject,
          topic:
            typeof q.topic === 'string' && q.topic.trim()
              ? q.topic.trim().slice(0, 120)
              : 'Phiếu bài tập của cô',
          level: qLevel,
          cognitiveLevel: qLevel === 'advanced' ? (3 as const) : (2 as const),
          part: isMcq ? ('trac_nghiem' as const) : ('tu_luan' as const),
          type: isMcq ? ('mcq' as const) : ('fill' as const),
          prompt: promptStr,
          passage: passageStr,
          options: isMcq ? uniqueOpts : undefined,
          answer: finalAnswer,
          acceptableAnswers: Array.isArray(q.acceptableAnswers)
            ? q.acceptableAnswers.map((a) => String(a ?? '').trim()).filter(Boolean)
            : undefined,
          hint:
            typeof q.hint === 'string' && q.hint.trim()
              ? q.hint.trim()
              : 'Con đọc kỹ đề bài và làm từng bước nhé.',
          explanation: typeof q.explanation === 'string' ? q.explanation.trim() : '',
          speakText:
            subject === 'english' && typeof q.speakText === 'string' && q.speakText.trim()
              ? q.speakText.trim()
              : undefined,
          isAiGenerated: true,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (questions.length === 0) {
      if (prepared.rawExtractedTexts.length > 0) {
        const localFallback = parseExtractedTextFallback({
          rawText: prepared.rawExtractedTexts.join('\n\n'),
          subjectHint: prepared.subjectHint,
          safeFileName: prepared.safeFileName,
          customTitle: prepared.customTitle,
        });
        if (localFallback) {
          return localFallback;
        }
      }
      throw new ParseInputValidationError(
        422,
        'AI chưa tìm thấy câu hỏi rõ ràng trong file này. Vui lòng kiểm tra lại nội dung file (hoặc chụp ảnh rõ nét hơn) rồi thử lại nhé!'
      );
    }

    const customTitleClean =
      typeof prepared.customTitle === 'string' && prepared.customTitle.trim()
        ? prepared.customTitle.trim().slice(0, 160)
        : '';
    const defaultTitle = prepared.safeFileName.replace(/\.[^.]+$/, '') || 'Phiếu bài tập của cô';

    return {
      id: `ws-file-${Date.now()}`,
      title:
        customTitleClean ||
        (typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim().slice(0, 160)
          : defaultTitle),
      subject,
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 300)
          : `Số hóa tự động từ "${prepared.safeFileName}" (${questions.length} câu hỏi).`,
      sourceFileName: prepared.safeFileName,
      createdAt: new Date().toISOString(),
      questions,
    };
  }

  interface ParseJobState {
    status: 'processing' | 'done' | 'error';
    stage: string;
    worksheet?: Record<string, unknown>;
    error?: string;
    statusCode?: number;
    createdAt: number;
  }

  const parseJobs = new Map<string, ParseJobState>();
  const PARSE_JOB_TTL_MS = 15 * 60 * 1000;

  function pruneExpiredParseJobs() {
    const now = Date.now();
    for (const [id, job] of parseJobs.entries()) {
      if (now - job.createdAt > PARSE_JOB_TTL_MS) {
        parseJobs.delete(id);
      }
    }
  }

  interface PendingChunkUpload {
    fileName: string;
    mimeType: string;
    chunks: Array<string | undefined>;
    totalChunks: number;
    receivedBytes: number;
    createdAt: number;
  }

  const pendingUploads = new Map<string, PendingChunkUpload>();
  const UPLOAD_CHUNK_TTL_MS = 10 * 60 * 1000;
  const MAX_CHUNKED_FILE_BYTES = 25 * 1024 * 1024;

  function pruneExpiredUploads() {
    const now = Date.now();
    for (const [id, entry] of pendingUploads.entries()) {
      if (now - entry.createdAt > UPLOAD_CHUNK_TTL_MS) {
        pendingUploads.delete(id);
      }
    }
  }

  function resolveBodyWithChunkedUploads(rawBody: Record<string, unknown>): Record<string, unknown> {
    if (!Array.isArray(rawBody.files) || rawBody.files.length === 0) {
      return rawBody;
    }

    const resolvedFiles = rawBody.files.map((item: unknown) => {
      if (!item || typeof item !== 'object') return item;
      const obj = item as Record<string, unknown>;
      const uploadId = typeof obj.uploadId === 'string' ? obj.uploadId.trim() : '';
      if (!uploadId) return item;

      const entry = pendingUploads.get(uploadId);
      if (!entry) {
        throw new ParseInputValidationError(
          400,
          'Phiên tải tệp tạm đã hết hạn hoặc máy chủ vừa khởi động lại. Phụ huynh vui lòng bấm chuẩn hóa lại nhé!'
        );
      }

      const missingIdx = entry.chunks.findIndex((c) => typeof c !== 'string');
      if (missingIdx !== -1 || entry.chunks.length !== entry.totalChunks) {
        throw new ParseInputValidationError(
          400,
          `Tệp tải lên chưa đủ phần dữ liệu (thiếu phần ${missingIdx + 1}/${entry.totalChunks}). Vui lòng thử lại!`
        );
      }

      const fullData = entry.chunks.join('');
      pendingUploads.delete(uploadId);

      return {
        fileBase64: fullData,
        fileName: (typeof obj.fileName === 'string' && obj.fileName.trim()) || entry.fileName,
        mimeType: (typeof obj.mimeType === 'string' && obj.mimeType.trim()) || entry.mimeType,
      };
    });

    return {
      ...rawBody,
      files: resolvedFiles,
    };
  }

  // 6.0 Chunked Upload Endpoint (bypasses strict proxy body-size limits for PDFs/Word/multi-page photos)
  app.post('/api/ai/parse-file/upload-chunk', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      pruneExpiredUploads();
      const body = (req.body ?? {}) as Record<string, unknown>;
      const uploadId = typeof body.uploadId === 'string' ? body.uploadId.trim() : '';
      const fileName = typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 140) : 'tai-lieu';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().slice(0, 120) : '';
      const chunkIndex = Number(body.chunkIndex);
      const totalChunks = Number(body.totalChunks);
      const chunkData = typeof body.chunkData === 'string' ? body.chunkData : '';

      if (!/^[a-zA-Z0-9_-]{8,80}$/.test(uploadId)) {
        return res.status(400).json({ error: 'Mã phiên tải tệp không hợp lệ.' });
      }
      if (
        !Number.isInteger(totalChunks) ||
        totalChunks < 1 ||
        totalChunks > 120 ||
        !Number.isInteger(chunkIndex) ||
        chunkIndex < 0 ||
        chunkIndex >= totalChunks
      ) {
        return res.status(400).json({ error: 'Thông tin phân mảnh tệp tải lên không hợp lệ.' });
      }
      if (!chunkData || chunkData.length > 1_000_000) {
        return res.status(400).json({ error: 'Kích thước mảnh tệp không hợp lệ.' });
      }

      let entry = pendingUploads.get(uploadId);
      if (!entry) {
        entry = {
          fileName,
          mimeType,
          chunks: new Array(totalChunks).fill(undefined),
          totalChunks,
          receivedBytes: 0,
          createdAt: Date.now(),
        };
        pendingUploads.set(uploadId, entry);
      } else if (entry.totalChunks !== totalChunks) {
        return res.status(400).json({ error: 'Số lượng mảnh tệp không khớp.' });
      }

      const prevLen = typeof entry.chunks[chunkIndex] === 'string' ? entry.chunks[chunkIndex]!.length : 0;
      const nextBytes = entry.receivedBytes - prevLen + chunkData.length;
      if (nextBytes > MAX_CHUNKED_FILE_BYTES) {
        pendingUploads.delete(uploadId);
        return res.status(413).json({
          error: 'Dung lượng tệp tải lên vượt quá giới hạn 15MB. Phụ huynh hãy tách bớt trang hoặc nén nhẹ hơn nhé!',
        });
      }

      entry.chunks[chunkIndex] = chunkData;
      entry.receivedBytes = nextBytes;
      entry.createdAt = Date.now();

      const receivedCount = entry.chunks.filter((c) => typeof c === 'string').length;
      return res.json({
        ok: true,
        uploadId,
        chunkIndex,
        received: receivedCount,
        totalChunks,
      });
    } catch (err) {
      console.error('[upload-chunk] Error:', err);
      return res.status(500).json({ error: 'Không thể lưu mảnh tệp tạm thời. Vui lòng thử lại!' });
    }
  });

  // 6a. Start Async Parse Job (returns immediately in <100ms, never hits proxy HTTP timeout)
  app.post('/api/ai/parse-file/start', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      pruneExpiredParseJobs();
      pruneExpiredUploads();
      const resolvedBody = resolveBodyWithChunkedUploads((req.body ?? {}) as Record<string, unknown>);
      const prepared = await prepareParseInput(resolvedBody);
      const jobId = `pj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      parseJobs.set(jobId, {
        status: 'processing',
        stage: `Đang gửi ${prepared.pageCount} trang tài liệu tới Thầy/Cô AI...`,
        createdAt: Date.now(),
      });

      void executeParseJob(prepared, (stage) => {
        const current = parseJobs.get(jobId);
        if (current && current.status === 'processing') {
          current.stage = stage;
        }
      })
        .then((worksheet) => {
          parseJobs.set(jobId, {
            status: 'done',
            stage: 'Hoàn tất!',
            worksheet,
            createdAt: Date.now(),
          });
        })
        .catch((err) => {
          if (err instanceof ParseInputValidationError) {
            parseJobs.set(jobId, {
              status: 'error',
              stage: 'Thất bại',
              error: err.message,
              statusCode: err.statusCode,
              createdAt: Date.now(),
            });
            return;
          }
          const { status, message } = classifyAiError(
            err,
            'Không thể phân tích file tài liệu lúc này. Vui lòng thử lại sau giây lát!'
          );
          parseJobs.set(jobId, {
            status: 'error',
            stage: 'Thất bại',
            error: message,
            statusCode: status,
            createdAt: Date.now(),
          });
        });

      return res.status(202).json({
        jobId,
        status: 'processing',
      });
    } catch (err) {
      if (err instanceof ParseInputValidationError) {
        console.warn(`[parse-file/start] Validation ${err.statusCode}: ${err.message}`);
        return res.status(err.statusCode).json({ error: err.message });
      }
      return handleAiError(
        res,
        err,
        'Không thể phân tích file tài liệu lúc này. Vui lòng thử lại sau giây lát!'
      );
    }
  });

  // 6b. Poll Async Parse Job Status
  app.get('/api/ai/parse-file/status/:jobId', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const jobId = String(req.params.jobId || '');
    const job = parseJobs.get(jobId);
    if (!job) {
      return res.status(404).json({
        status: 'error',
        error: 'Phiên phân tích không tồn tại hoặc máy chủ vừa khởi động lại. Vui lòng bấm chuẩn hóa lại nhé!',
      });
    }
    return res.json({
      status: job.status,
      stage: job.stage,
      worksheet: job.worksheet,
      error: job.error,
      statusCode: job.statusCode,
    });
  });

  // 6c. Direct synchronous endpoint (kept for backward compatibility)
  app.post('/api/ai/parse-file', async (req: Request, res: Response) => {
    try {
      pruneExpiredUploads();
      const resolvedBody = resolveBodyWithChunkedUploads((req.body ?? {}) as Record<string, unknown>);
      const prepared = await prepareParseInput(resolvedBody);
      const worksheet = await executeParseJob(prepared);
      return res.json({ worksheet });
    } catch (err) {
      if (err instanceof ParseInputValidationError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return handleAiError(
        res,
        err,
        'Không thể phân tích file tài liệu lúc này. Vui lòng thử lại sau giây lát!'
      );
    }
  });

  // 7. Cross-device Worksheet Cloud Sync API (verified via Firebase ID Token)
  const ALLOWED_FIREBASE_PROJECTS = new Set(
    [
      'gen-lang-client-0550166969',
      'mindful-range-853bd',
      process.env.FIREBASE_PROJECT_ID || '',
    ].filter(Boolean)
  );

  let googleCertCache: { certs: Record<string, string>; expiresAt: number } = {
    certs: {},
    expiresAt: 0,
  };

  async function fetchGoogleSecureTokenCerts(forceRefresh = false): Promise<Record<string, string>> {
    if (!forceRefresh && Date.now() < googleCertCache.expiresAt && Object.keys(googleCertCache.certs).length > 0) {
      return googleCertCache.certs;
    }
    const resp = await fetch(
      'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
    );
    if (!resp.ok) {
      throw new Error('Không thể tải chứng chỉ xác thực Firebase.');
    }
    const certs = (await resp.json()) as Record<string, string>;
    const cc = resp.headers.get('cache-control') || '';
    const maxAgeMatch = cc.match(/max-age=(\d+)/i);
    const ttlMs = maxAgeMatch ? Math.max(300, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;
    googleCertCache = {
      certs,
      expiresAt: Date.now() + ttlMs,
    };
    return certs;
  }

  function decodeBase64Url(input: string): Buffer {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
    return Buffer.from(padded, 'base64');
  }

  async function verifyFirebaseBearerUid(req: Request): Promise<string | null> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, sigB64] = parts;
    let header: { alg?: string; kid?: string };
    let payload: { aud?: string; iss?: string; exp?: number; iat?: number; sub?: string; user_id?: string };
    try {
      header = JSON.parse(decodeBase64Url(headerB64).toString('utf8'));
      payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8'));
    } catch {
      return null;
    }

    if (header.alg !== 'RS256' || !header.kid) return null;
    const aud = String(payload.aud || '');
    if (!ALLOWED_FIREBASE_PROJECTS.has(aud)) return null;
    if (payload.iss !== `https://securetoken.google.com/${aud}`) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return null;
    const uid = typeof payload.sub === 'string' && payload.sub ? payload.sub : payload.user_id;
    if (!uid || typeof uid !== 'string' || uid.length > 128) return null;

    let certs = await fetchGoogleSecureTokenCerts(false);
    let certPem = certs[header.kid];
    if (!certPem) {
      certs = await fetchGoogleSecureTokenCerts(true);
      certPem = certs[header.kid];
    }
    if (!certPem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const sigBuf = decodeBase64Url(sigB64);
    const valid = verifier.verify(certPem, sigBuf);
    return valid ? uid : null;
  }

  interface StoredWorksheetRecord {
    id: string;
    title: string;
    subject: string;
    summary?: string;
    sourceFileName?: string;
    createdAt: string;
    updatedAt?: string;
    questions: unknown[];
  }

  interface UserWorksheetBucket {
    worksheets: StoredWorksheetRecord[];
    deletedIds: string[];
  }

  const primaryStorePath = path.join(__dirname, '.data', 'worksheets-store.json');
  const fallbackStorePath = '/tmp/hoctot4-worksheets-store.json';
  let activeStorePath = primaryStorePath;
  const worksheetStore = new Map<string, UserWorksheetBucket>();

  function loadWorksheetStoreFromDisk() {
    const candidates = [primaryStorePath, fallbackStorePath];
    for (const filePath of candidates) {
      try {
        if (!fs.existsSync(filePath)) continue;
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw) as Record<string, UserWorksheetBucket>;
        if (parsed && typeof parsed === 'object') {
          for (const [uid, bucket] of Object.entries(parsed)) {
            if (bucket && Array.isArray(bucket.worksheets)) {
              worksheetStore.set(uid, {
                worksheets: bucket.worksheets.slice(0, 60),
                deletedIds: Array.isArray(bucket.deletedIds) ? bucket.deletedIds.slice(0, 120) : [],
              });
            }
          }
          activeStorePath = filePath;
          return;
        }
      } catch {
        // try next candidate
      }
    }
  }

  function persistWorksheetStoreToDisk() {
    const obj: Record<string, UserWorksheetBucket> = {};
    for (const [uid, bucket] of worksheetStore.entries()) {
      obj[uid] = bucket;
    }
    const serialized = JSON.stringify(obj);
    const pathsToTry = [activeStorePath, fallbackStorePath];
    for (const target of pathsToTry) {
      try {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        const tmpFile = `${target}.tmp`;
        fs.writeFileSync(tmpFile, serialized, 'utf8');
        fs.renameSync(tmpFile, target);
        activeStorePath = target;
        return;
      } catch {
        // fallback to /tmp if workspace dir is read-only
      }
    }
  }

  loadWorksheetStoreFromDisk();

  function sanitizeIncomingWorksheet(raw: unknown): StoredWorksheetRecord | null {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 128) : '';
    const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 200) : '';
    const questions = Array.isArray(obj.questions) ? obj.questions.slice(0, 80) : [];
    if (!id || !title || questions.length === 0) return null;

    return {
      id,
      title,
      subject:
        obj.subject === 'math' || obj.subject === 'vietnamese' || obj.subject === 'english'
          ? obj.subject
          : 'math',
      summary: typeof obj.summary === 'string' ? obj.summary.slice(0, 500) : undefined,
      sourceFileName:
        typeof obj.sourceFileName === 'string' ? obj.sourceFileName.slice(0, 200) : undefined,
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
      questions,
    };
  }

  function getOrCreateUserBucket(uid: string): UserWorksheetBucket {
    let bucket = worksheetStore.get(uid);
    if (!bucket) {
      bucket = { worksheets: [], deletedIds: [] };
      worksheetStore.set(uid, bucket);
    }
    return bucket;
  }

  app.get('/api/worksheets', async (req: Request, res: Response) => {
    try {
      const uid = await verifyFirebaseBearerUid(req);
      if (!uid) {
        return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ để đồng bộ phiếu.' });
      }
      const bucket = getOrCreateUserBucket(uid);
      return res.json({
        worksheets: bucket.worksheets,
        deletedIds: bucket.deletedIds,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể tải danh sách phiếu từ máy chủ.' });
    }
  });

  app.post('/api/worksheets', async (req: Request, res: Response) => {
    try {
      const uid = await verifyFirebaseBearerUid(req);
      if (!uid) {
        return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ để đồng bộ phiếu.' });
      }
      const body = (req.body ?? {}) as { worksheet?: unknown; worksheets?: unknown[] };
      const incomingRaw = Array.isArray(body.worksheets)
        ? body.worksheets
        : body.worksheet
          ? [body.worksheet]
          : [];
      const incoming = incomingRaw
        .map(sanitizeIncomingWorksheet)
        .filter((w): w is StoredWorksheetRecord => w !== null);

      const bucket = getOrCreateUserBucket(uid);
      const map = new Map<string, StoredWorksheetRecord>();
      for (const existing of bucket.worksheets) {
        map.set(existing.id, existing);
      }
      const incomingIds = new Set<string>();
      for (const ws of incoming) {
        incomingIds.add(ws.id);
        map.set(ws.id, ws);
      }
      bucket.deletedIds = bucket.deletedIds.filter((id) => !incomingIds.has(id));
      bucket.worksheets = Array.from(map.values())
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 60);

      persistWorksheetStoreToDisk();
      return res.json({
        ok: true,
        worksheets: bucket.worksheets,
        deletedIds: bucket.deletedIds,
      });
    } catch {
      return res.status(500).json({ error: 'Không thể lưu phiếu bài tập lên máy chủ.' });
    }
  });

  app.patch('/api/worksheets/:id', async (req: Request, res: Response) => {
    try {
      const uid = await verifyFirebaseBearerUid(req);
      if (!uid) {
        return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });
      }
      const id = String(req.params.id || '').trim();
      const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 200) : '';
      if (!id || !title) {
        return res.status(400).json({ error: 'Thiếu tên phiếu mới.' });
      }
      const bucket = getOrCreateUserBucket(uid);
      bucket.worksheets = bucket.worksheets.map((ws) =>
        ws.id === id ? { ...ws, title, updatedAt: new Date().toISOString() } : ws
      );
      persistWorksheetStoreToDisk();
      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ error: 'Không thể đổi tên phiếu.' });
    }
  });

  app.delete('/api/worksheets/:id', async (req: Request, res: Response) => {
    try {
      const uid = await verifyFirebaseBearerUid(req);
      if (!uid) {
        return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });
      }
      const id = String(req.params.id || '').trim();
      if (!id) {
        return res.status(400).json({ error: 'Thiếu mã phiếu cần xóa.' });
      }
      const bucket = getOrCreateUserBucket(uid);
      bucket.worksheets = bucket.worksheets.filter((ws) => ws.id !== id);
      if (!bucket.deletedIds.includes(id)) {
        bucket.deletedIds = [id, ...bucket.deletedIds].slice(0, 120);
      }
      persistWorksheetStoreToDisk();
      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ error: 'Không thể xóa phiếu.' });
    }
  });

  // Ensure unmatched /api/* routes always return JSON instead of HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Không tìm thấy API máy chủ yêu cầu.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      console.error('[API Unhandled Error]:', err);
      return res.status(500).json({
        error: 'Máy chủ gặp lỗi tạm thời khi xử lý tệp. Phụ huynh vui lòng thử lại sau giây lát!',
      });
    }
    return next(err);
  });

  // Vite integration in development or static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      appType: 'spa',
    });

    // Prevent Vite 8's /@vite/client from opening a WebSocket in Express middleware mode (HMR is disabled)
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(`const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (base === 'index.html' || base === 'sw.js' || base === 'registerSW.js') {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Học Tốt 4 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
