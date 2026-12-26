import { ScannedWorksheet, Subject } from '../types';

export const ACCEPTED_TEACHER_FILE_ATTR =
  '.docx,.pdf,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,image/jpeg,image/png,image/webp';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export type TeacherFileKind = 'docx' | 'pdf' | 'txt' | 'image';

export interface PreparedTeacherFile {
  fileName: string;
  fileSize: number;
  kind: TeacherFileKind;
  mimeType: string;
  fileBase64: string;
  previewImageUrl?: string;
  thumbUrl?: string;
}

export function detectTeacherFileKind(file: File): TeacherFileKind | 'legacy_doc' | null {
  const lowerName = (file.name || '').toLowerCase();
  const lowerType = (file.type || '').toLowerCase();

  if (lowerName.endsWith('.doc') || lowerType === 'application/msword') {
    return 'legacy_doc';
  }
  if (
    lowerName.endsWith('.docx') ||
    lowerType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'docx';
  }
  if (lowerName.endsWith('.pdf') || lowerType === 'application/pdf') {
    return 'pdf';
  }
  if (lowerName.endsWith('.txt') || lowerType === 'text/plain') {
    return 'txt';
  }
  if (
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp') ||
    lowerType.startsWith('image/')
  ) {
    return 'image';
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getFileKindLabel(kind: TeacherFileKind): string {
  if (kind === 'docx') return 'Word (.docx)';
  if (kind === 'pdf') return 'PDF (.pdf)';
  if (kind === 'txt') return 'Văn bản (.txt)';
  return 'Hình ảnh';
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp từ thiết bị. Vui lòng thử lại.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

async function compressImageFile(
  file: File
): Promise<{ fullBase64: string; mimeType: string; thumbUrl: string }> {
  const dataUrl = await readFileAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Ảnh bị lỗi hoặc không đúng định dạng JPG/PNG/WEBP.'));
    img.onload = () => {
      const maxDim = 1500;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        const ratio = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          fullBase64: dataUrl,
          mimeType: file.type || 'image/jpeg',
          thumbUrl: dataUrl,
        });
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const fullBase64 = canvas.toDataURL('image/jpeg', 0.82);

      const tMax = 240;
      const tRatio = Math.min(1, tMax / Math.max(w, h));
      const tCanvas = document.createElement('canvas');
      tCanvas.width = Math.round(w * tRatio);
      tCanvas.height = Math.round(h * tRatio);
      const tCtx = tCanvas.getContext('2d');
      if (tCtx) {
        tCtx.fillStyle = '#ffffff';
        tCtx.fillRect(0, 0, tCanvas.width, tCanvas.height);
        tCtx.drawImage(canvas, 0, 0, tCanvas.width, tCanvas.height);
      }
      const thumbUrl = tCanvas.toDataURL('image/jpeg', 0.65);

      resolve({ fullBase64, mimeType: 'image/jpeg', thumbUrl });
    };
    img.src = dataUrl;
  });
}

export async function prepareTeacherUploadFile(file: File): Promise<PreparedTeacherFile> {
  const kind = detectTeacherFileKind(file);
  if (kind === 'legacy_doc') {
    throw new Error(
      'Định dạng Word cũ (.doc) chưa được hỗ trợ trực tiếp. Thầy/cô hãy mở file chọn "Save As -> .docx" hoặc xuất ".pdf" rồi tải lên nhé!'
    );
  }
  if (!kind) {
    throw new Error(
      'Định dạng file chưa hỗ trợ. Vui lòng chọn file Word (.docx), PDF (.pdf), văn bản (.txt) hoặc ảnh (JPG, PNG, WEBP).'
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dung lượng file vượt quá 15MB. Thầy/cô hãy nén nhẹ hoặc tách bớt trang rồi thử lại.');
  }

  if (kind === 'image') {
    const compressed = await compressImageFile(file);
    return {
      fileName: file.name,
      fileSize: file.size,
      kind,
      mimeType: compressed.mimeType,
      fileBase64: compressed.fullBase64,
      previewImageUrl: compressed.fullBase64,
      thumbUrl: compressed.thumbUrl,
    };
  }

  const dataUrl = await readFileAsDataUrl(file);
  const fallbackMime =
    kind === 'docx'
      ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : kind === 'pdf'
        ? 'application/pdf'
        : 'text/plain';

  return {
    fileName: file.name,
    fileSize: file.size,
    kind,
    mimeType: file.type || fallbackMime,
    fileBase64: dataUrl,
  };
}

export async function parseTeacherFileOnServer(params: {
  prepared: PreparedTeacherFile;
  subjectHint: 'auto' | Subject;
  mode: 'exam' | 'worksheet' | 'tutoring';
  customTitle?: string;
  onStage?: (stage: string) => void;
}): Promise<ScannedWorksheet> {
  return parseMultipleFilesOnServer({
    files: [params.prepared],
    subjectHint: params.subjectHint,
    mode: params.mode,
    customTitle: params.customTitle,
    onStage: params.onStage,
  });
}

function safeParseJson<T>(rawText: string): T | null {
  try {
    return rawText.trim() ? (JSON.parse(rawText.trim()) as T) : null;
  } catch {
    return null;
  }
}

function decodeBase64ToBytes(dataUrlOrB64: string): Uint8Array {
  const pureB64 = dataUrlOrB64.includes(',') ? dataUrlOrB64.split(',')[1] : dataUrlOrB64;
  const binary = atob(pureB64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function inflateRawInBrowser(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream unavailable');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  await writer.write(copy);
  await writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

function extractTextFromWordXmlBrowser(xml: string): string {
  const decodeEntities = (s: string) =>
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
      chunks.push(decodeEntities(match[1]));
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
}

async function extractDocxTextInBrowser(fileBase64: string): Promise<string | null> {
  try {
    const bytes = decodeBase64ToBytes(fileBase64);
    if (bytes.length < 22) return null;

    // Check OLE2 legacy .doc signature -> cannot unzip
    if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
      return null;
    }

    // Plain RTF or HTML saved with .docx extension
    const headStr = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, 64)).trimStart();
    if (headStr.startsWith('{\\rtf')) {
      const raw = new TextDecoder('latin1').decode(bytes);
      const rtfText = raw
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
        .trim();
      return rtfText.length >= 10 ? rtfText : null;
    }

    // ZIP signature PK\x03\x04
    if (!(bytes[0] === 0x50 && bytes[1] === 0x4b)) return null;

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) return null;

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    let pos = cdOffset;
    const decoder = new TextDecoder('utf-8');
    const parts: Array<{ name: string; text: string }> = [];

    for (let idx = 0; idx < totalEntries && pos + 46 <= bytes.length; idx += 1) {
      if (view.getUint32(pos, true) !== 0x02014b50) break;
      const compressionMethod = view.getUint16(pos + 10, true);
      const compressedSize = view.getUint32(pos + 20, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localHeaderOffset = view.getUint32(pos + 42, true);
      const entryName = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
      pos += 46 + nameLen + extraLen + commentLen;

      if (!/^word\/(?:document|header\d*|footer\d*|footnotes|endnotes)\.xml$/i.test(entryName)) {
        continue;
      }
      if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
        continue;
      }
      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const dataEnd = dataStart + compressedSize;
      if (dataEnd > bytes.length) continue;

      const slice = bytes.subarray(dataStart, dataEnd);
      let xmlBytes: Uint8Array | null = null;
      if (compressionMethod === 0) {
        xmlBytes = slice;
      } else if (compressionMethod === 8) {
        xmlBytes = await inflateRawInBrowser(slice);
      }
      if (!xmlBytes) continue;

      const text = extractTextFromWordXmlBrowser(decoder.decode(xmlBytes));
      if (text) {
        parts.push({ name: entryName, text });
      }
    }

    parts.sort((a, b) => {
      if (a.name.toLowerCase() === 'word/document.xml') return -1;
      if (b.name.toLowerCase() === 'word/document.xml') return 1;
      return a.name.localeCompare(b.name);
    });

    const combined = parts.map((p) => p.text).join('\n\n').trim();
    return combined.length >= 10 ? combined : null;
  } catch {
    return null;
  }
}

function buildLocalWorksheetFallback(params: {
  rawText: string;
  subjectHint: 'auto' | Subject;
  combinedFileNames: string;
  customTitle?: string;
  firstThumb?: string;
}): ScannedWorksheet | null {
  const normalized = params.rawText.replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim();
  if (normalized.length < 10) return null;

  const lower = normalized.toLowerCase();
  const subject: Subject =
    params.subjectHint !== 'auto'
      ? params.subjectHint
      : /\b(tiếng anh|english|unit \d+|fill in the blank|choose the correct|what is|how many)\b/i.test(lower)
        ? 'english'
        : /\b(tiếng việt|chính tả|luyện từ và câu|tập làm văn|từ láy|từ ghép|nhân hóa|so sánh|đọc hiểu|danh từ|động từ|tính từ)\b/i.test(
              lower
            )
          ? 'vietnamese'
          : 'math';

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  type RawBlock = { lines: string[] };
  const blocks: RawBlock[] = [];
  let current: RawBlock | null = null;

  const isHeader = (line: string) =>
    /^(?:PHẦN|Phần|I+|V|X)\s*[.:\-)]/i.test(line) && !/^(?:Câu|Bài|Question)\s*\d+/i.test(line);

  for (const line of lines) {
    if (isHeader(line)) continue;
    const explicit = line.match(/^(?:Câu|Bài|Question)\s*(\d+)\s*[.):\-–]?\s*(.*)$/i);
    const numbered = !explicit ? line.match(/^(\d{1,2})\s*[.)]\s+(.+)$/) : null;
    if (explicit || numbered) {
      if (current && current.lines.length > 0) blocks.push(current);
      const rest = (explicit ? explicit[2] : numbered?.[2] || '').trim();
      current = { lines: rest ? [rest] : [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current && current.lines.length > 0) blocks.push(current);

  if (blocks.length === 0) {
    const fallbackLines = lines.filter((l) => !isHeader(l) && l.length >= 6);
    for (let i = 0; i < Math.min(fallbackLines.length, 25); i += 1) {
      blocks.push({ lines: [fallbackLines[i]] });
    }
  }

  const questions: ScannedWorksheet['questions'] = [];
  for (let idx = 0; idx < blocks.length && questions.length < 30; idx += 1) {
    const joined = blocks[idx].lines.join('\n').trim();
    if (!joined) continue;

    const optRegex = /(?:^|\s)([A-Da-d])\s*[.)]\s+/g;
    const matches: Array<{ letter: string; idx: number; endIdx: number }> = [];
    let m: RegExpExecArray | null;
    while ((m = optRegex.exec(joined)) !== null) {
      matches.push({ letter: m[1].toUpperCase(), idx: m.index, endIdx: m.index + m[0].length });
    }
    const firstA = matches.findIndex((item) => item.letter === 'A');
    const seq = firstA >= 0 ? matches.slice(firstA) : [];
    const options: string[] = [];
    let promptStr = joined;
    if (seq.length >= 2) {
      promptStr = joined.slice(0, seq[0].idx).trim() || joined;
      for (let i = 0; i < seq.length; i += 1) {
        const start = seq[i].endIdx;
        const end = i + 1 < seq.length ? seq[i + 1].idx : joined.length;
        const opt = joined.slice(start, end).trim();
        if (opt) options.push(opt);
      }
    }

    const uniqueOpts = Array.from(new Set(options));
    const isMcq = uniqueOpts.length >= 2;

    questions.push({
      id: `file-local-${Date.now()}-${idx}`,
      subject,
      topic: 'Phiếu bài tập của cô',
      level: 'basic',
      cognitiveLevel: 2,
      part: isMcq ? 'trac_nghiem' : 'tu_luan',
      type: isMcq ? 'mcq' : 'fill',
      prompt: promptStr,
      options: isMcq ? uniqueOpts : undefined,
      answer: isMcq ? uniqueOpts[0] : '',
      hint:
        subject === 'english'
          ? 'Con đọc kỹ câu hỏi, chú ý từ khóa và ngữ pháp trong câu để làm bài nhé!'
          : subject === 'vietnamese'
            ? 'Con đọc kỹ yêu cầu đề bài, chú ý chính tả và dấu câu khi trả lời nhé!'
            : 'Con đọc kỹ đề bài, xác định dữ kiện đã cho và tính từng bước thật cẩn thận nhé!',
      explanation: 'Phiếu được trích xuất trực tiếp từ tệp Word. Con làm bài rồi nhờ bố mẹ hoặc Thầy/Cô AI kiểm tra nhé!',
      isAiGenerated: false,
    });
  }

  if (questions.length === 0) return null;

  const defaultTitle = params.combinedFileNames.replace(/\.[^.]+$/, '') || 'Phiếu bài tập của cô';
  return {
    id: `ws-file-${Date.now()}`,
    title: params.customTitle?.trim() || defaultTitle,
    subject,
    summary: `Trích xuất trực tiếp từ "${params.combinedFileNames}" (${questions.length} câu hỏi).`,
    sourceFileName: params.combinedFileNames,
    imageThumbnail: params.firstThumb,
    createdAt: new Date().toISOString(),
    questions,
  };
}

export async function parseMultipleFilesOnServer(params: {
  files: PreparedTeacherFile[];
  subjectHint: 'auto' | Subject;
  mode: 'exam' | 'worksheet' | 'tutoring';
  customTitle?: string;
  onStage?: (stage: string) => void;
}): Promise<ScannedWorksheet> {
  const firstThumb = params.files.find((f) => f.thumbUrl)?.thumbUrl;
  const combinedFileNames = params.files.map((f) => f.fileName).join(', ');

  // Build request payload; optionally convert .docx to extracted text if binary start fails
  const buildPayload = (
    fileList: Array<{ fileBase64: string; fileName: string; mimeType: string }>
  ) =>
    JSON.stringify({
      files: fileList,
      subjectHint: params.subjectHint,
      mode: params.mode,
      customTitle: params.customTitle?.trim() || undefined,
    });

  const initialFilesPayload = params.files.map((f) => ({
    fileBase64: f.fileBase64,
    fileName: f.fileName,
    mimeType: f.mimeType,
  }));

  const tryStartAsyncJob = async (
    payloadJson: string
  ): Promise<{ ok: true; jobId: string } | { ok: false; status: number; jsonError?: string; isHtml: boolean }> => {
    try {
      const res = await fetch('/api/ai/parse-file/start', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: payloadJson,
      });
      const raw = await res.text().catch(() => '');
      const data = safeParseJson<{ jobId?: string; error?: string }>(raw);
      const isHtml = /^\s*</.test(raw);
      if (res.ok && data?.jobId && !data.error) {
        return { ok: true, jobId: data.jobId };
      }
      return {
        ok: false,
        status: res.status,
        jsonError: data?.error,
        isHtml,
      };
    } catch {
      return { ok: false, status: 0, isHtml: false };
    }
  };

  const tryDirectSyncEndpoint = async (
    payloadJson: string
  ): Promise<
    { ok: true; worksheet: ScannedWorksheet } | { ok: false; status: number; jsonError?: string }
  > => {
    try {
      const res = await fetch('/api/ai/parse-file', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: payloadJson,
      });
      const raw = await res.text().catch(() => '');
      const data = safeParseJson<{ worksheet?: ScannedWorksheet; error?: string }>(raw);
      if (res.ok && data?.worksheet && !data.error) {
        return { ok: true, worksheet: data.worksheet };
      }
      return { ok: false, status: res.status, jsonError: data?.error };
    } catch {
      return { ok: false, status: 0 };
    }
  };

  const prepareDocxAsTextPayload = async (): Promise<{
    payloadFiles: Array<{ fileBase64: string; fileName: string; mimeType: string }>;
    combinedRawText: string;
  } | null> => {
    const extractedParts: string[] = [];
    const converted: Array<{ fileBase64: string; fileName: string; mimeType: string }> = [];

    for (const f of params.files) {
      if (f.kind === 'docx') {
        const text = await extractDocxTextInBrowser(f.fileBase64);
        if (!text) return null;
        extractedParts.push(text);
        converted.push({
          fileBase64: `data:text/plain;base64,${encodeUtf8ToBase64(text)}`,
          fileName: f.fileName.replace(/\.docx$/i, '.txt'),
          mimeType: 'text/plain',
        });
      } else if (f.kind === 'txt') {
        try {
          const text = new TextDecoder('utf-8').decode(decodeBase64ToBytes(f.fileBase64)).trim();
          if (text) extractedParts.push(text);
        } catch {
          // ignore
        }
        converted.push({
          fileBase64: f.fileBase64,
          fileName: f.fileName,
          mimeType: f.mimeType,
        });
      } else {
        converted.push({
          fileBase64: f.fileBase64,
          fileName: f.fileName,
          mimeType: f.mimeType,
        });
      }
    }

    if (extractedParts.length === 0) return null;
    return {
      payloadFiles: converted,
      combinedRawText: extractedParts.join('\n\n'),
    };
  };

  params.onStage?.(`Đang tải ${params.files.length} trang tài liệu lên máy chủ...`);

  const primaryPayload = buildPayload(initialFilesPayload);
  let startResult = await tryStartAsyncJob(primaryPayload);

  // Retry once automatically on transient empty / 5xx proxy responses
  if (
    !startResult.ok &&
    !startResult.jsonError &&
    (startResult.status === 0 || startResult.status >= 500)
  ) {
    await new Promise((r) => setTimeout(r, 800));
    startResult = await tryStartAsyncJob(primaryPayload);
  }

  let jobId: string | null = startResult.ok ? startResult.jobId : null;

  if (!startResult.ok) {
    // If server returned an explicit validation/domain JSON error, surface it immediately
    if (startResult.jsonError) {
      throw new Error(startResult.jsonError);
    }

    // 401 / 403 HTML usually means the AI Studio preview / PWA session cookie expired
    if (startResult.status === 401 || startResult.status === 403) {
      if (params.files.every((f) => f.kind === 'docx' || f.kind === 'txt')) {
        const localBackup = await prepareDocxAsTextPayload();
        if (localBackup?.combinedRawText) {
          const localWs = buildLocalWorksheetFallback({
            rawText: localBackup.combinedRawText,
            subjectHint: params.subjectHint,
            combinedFileNames,
            customTitle: params.customTitle,
            firstThumb,
          });
          if (localWs) {
            return {
              ...localWs,
              summary: `Trích xuất trực tiếp từ "${combinedFileNames}" (${localWs.questions.length} câu hỏi). Để AI tự giải & gợi ý sâu hơn, hãy mở lại ứng dụng trên trình duyệt Chrome rồi thử lại.`,
            };
          }
        }
      }
      throw new Error(
        `Phiên truy cập ứng dụng trên thiết bị đã hết hạn (HTTP ${startResult.status}). Phụ huynh hãy đóng rồi mở lại ứng dụng trên trình duyệt Chrome (hoặc tải lại trang) rồi bấm chuẩn hóa lại nhé!`
      );
    }

    if (startResult.status === 413) {
      throw new Error(
        'Dung lượng ảnh/tệp gửi lên quá lớn. Phụ huynh hãy tách bớt trang hoặc chọn ảnh nhẹ hơn nhé!'
      );
    }

    // Try lightweight client-side .docx text extraction -> send as clean UTF-8 text to server
    const hasDocx = params.files.some((f) => f.kind === 'docx');
    let browserTextBackup: {
      payloadFiles: Array<{ fileBase64: string; fileName: string; mimeType: string }>;
      combinedRawText: string;
    } | null = null;

    if (hasDocx) {
      params.onStage?.('Đang trích xuất nội dung file Word và thử gửi lại máy chủ...');
      browserTextBackup = await prepareDocxAsTextPayload();
      if (browserTextBackup) {
        const retryTextStart = await tryStartAsyncJob(buildPayload(browserTextBackup.payloadFiles));
        if (retryTextStart.ok) {
          jobId = retryTextStart.jobId;
        } else if (retryTextStart.jsonError) {
          throw new Error(retryTextStart.jsonError);
        }
      }
    }

    // Fallback to direct synchronous endpoint /api/ai/parse-file if /start returned 404/405/non-JSON
    if (!jobId) {
      params.onStage?.('Đang thử kết nối trực tiếp tới máy chủ AI...');
      const directPayload = browserTextBackup
        ? buildPayload(browserTextBackup.payloadFiles)
        : primaryPayload;
      const directResult = await tryDirectSyncEndpoint(directPayload);
      if (directResult.ok) {
        return {
          ...directResult.worksheet,
          sourceFileName: directResult.worksheet.sourceFileName || combinedFileNames,
          imageThumbnail: firstThumb,
        };
      }
      if (directResult.jsonError) {
        throw new Error(directResult.jsonError);
      }

      // Final offline/static-host fallback: if we already extracted text from .docx/.txt in browser, build worksheet locally
      if (!browserTextBackup && params.files.every((f) => f.kind === 'docx' || f.kind === 'txt')) {
        browserTextBackup = await prepareDocxAsTextPayload();
      }
      if (browserTextBackup?.combinedRawText) {
        const localWs = buildLocalWorksheetFallback({
          rawText: browserTextBackup.combinedRawText,
          subjectHint: params.subjectHint,
          combinedFileNames,
          customTitle: params.customTitle,
          firstThumb,
        });
        if (localWs) {
          return localWs;
        }
      }

      if (startResult.status === 502 || startResult.status === 503 || startResult.status === 504) {
        throw new Error(
          'Máy chủ AI đang bận tạm thời. Phụ huynh vui lòng chờ 10 giây rồi bấm chuẩn hóa lại nhé!'
        );
      }

      if (startResult.isHtml) {
        throw new Error(
          `Máy chủ đang trả về trang HTML thay vì API phân tích tài liệu (HTTP ${startResult.status}). Hãy tải lại trang (Ctrl+F5) hoặc cập nhật/Publish lại ứng dụng rồi thử lại nhé!`
        );
      }

      throw new Error(
        `Không thể kết nối máy chủ phân tích tài liệu (HTTP ${startResult.status || 'mạng'}). Phụ huynh hãy tải lại trang (Ctrl+F5) rồi thử lại nhé!`
      );
    }
  }

  if (!jobId) {
    throw new Error(
      `Không nhận được mã phiên phân tích tài liệu (HTTP ${startResult.ok ? 202 : startResult.status || 'mạng'}). Phụ huynh hãy tải lại trang (Ctrl+F5) rồi thử lại nhé!`
    );
  }

  const maxWaitMs = 180_000;
  const pollIntervalMs = 1_400;
  const startedAt = Date.now();
  let consecutiveFailures = 0;

  while (Date.now() - startedAt < maxWaitMs) {
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));

    try {
      const statusRes = await fetch(`/api/ai/parse-file/status/${encodeURIComponent(jobId)}`, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });

      const statusRaw = await statusRes.text().catch(() => '');
      const statusData = safeParseJson<{
        status?: 'processing' | 'done' | 'error';
        stage?: string;
        worksheet?: ScannedWorksheet;
        error?: string;
      }>(statusRaw);

      if (statusRes.status === 404) {
        throw new Error(
          statusData?.error ||
            'Phiên phân tích không tồn tại hoặc máy chủ vừa khởi động lại. Vui lòng bấm chuẩn hóa lại nhé!'
        );
      }

      if (!statusRes.ok || !statusData) {
        consecutiveFailures += 1;
        if (consecutiveFailures >= 5) {
          throw new Error(
            'Máy chủ AI đang bận hoặc kết nối bị gián đoạn. Phụ huynh vui lòng thử lại nhé!'
          );
        }
        continue;
      }

      consecutiveFailures = 0;

      if (statusData.stage) {
        params.onStage?.(statusData.stage);
      }

      if (statusData.status === 'done' && statusData.worksheet) {
        return {
          ...statusData.worksheet,
          sourceFileName: statusData.worksheet.sourceFileName || combinedFileNames,
          imageThumbnail: firstThumb,
        };
      }

      if (statusData.status === 'error') {
        throw new Error(
          statusData.error || 'Không thể phân tích file tài liệu lúc này. Vui lòng thử lại!'
        );
      }
    } catch (err) {
      if (
        err instanceof Error &&
        !err.message.includes('Failed to fetch') &&
        !err.message.includes('NetworkError') &&
        !err.message.includes('Load failed')
      ) {
        throw err;
      }
      consecutiveFailures += 1;
      if (consecutiveFailures >= 5) {
        throw new Error(
          'Mất kết nối mạng khi chờ AI đọc phiếu. Phụ huynh kiểm tra mạng và bấm thử lại nhé!'
        );
      }
    }
  }

  throw new Error(
    'Phiếu bài tập quá dài hoặc máy chủ AI đang xử lý chậm. Phụ huynh hãy thử lại hoặc tách bớt trang nhé!'
  );
}
