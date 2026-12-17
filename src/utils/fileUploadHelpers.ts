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

export async function parseMultipleFilesOnServer(params: {
  files: PreparedTeacherFile[];
  subjectHint: 'auto' | Subject;
  mode: 'exam' | 'worksheet' | 'tutoring';
  customTitle?: string;
  onStage?: (stage: string) => void;
}): Promise<ScannedWorksheet> {
  const firstThumb = params.files.find((f) => f.thumbUrl)?.thumbUrl;
  const combinedFileNames = params.files.map((f) => f.fileName).join(', ');

  params.onStage?.(`Đang tải ${params.files.length} trang tài liệu lên máy chủ...`);

  const startRes = await fetch('/api/ai/parse-file/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      files: params.files.map((f) => ({
        fileBase64: f.fileBase64,
        fileName: f.fileName,
        mimeType: f.mimeType,
      })),
      subjectHint: params.subjectHint,
      mode: params.mode,
      customTitle: params.customTitle?.trim() || undefined,
    }),
  });

  const startRaw = await startRes.text().catch(() => '');
  const startData = safeParseJson<{ jobId?: string; error?: string }>(startRaw) || {};

  if (!startRes.ok || startData.error || !startData.jobId) {
    if (startData.error) {
      throw new Error(startData.error);
    }
    if (startRes.status === 413) {
      throw new Error('Dung lượng ảnh/tệp gửi lên quá lớn. Phụ huynh hãy tách bớt trang hoặc chọn ảnh nhẹ hơn nhé!');
    }
    if (startRes.status === 502 || startRes.status === 503 || startRes.status === 504) {
      throw new Error(
        'Máy chủ AI đang bận tạm thời. Phụ huynh vui lòng chờ 10 giây rồi bấm chuẩn hóa lại nhé!'
      );
    }
    throw new Error('Không thể khởi tạo phân tích file tài liệu. Vui lòng thử lại.');
  }

  const jobId = startData.jobId;
  const maxWaitMs = 180_000;
  const pollIntervalMs = 1_400;
  const startedAt = Date.now();
  let consecutiveFailures = 0;

  while (Date.now() - startedAt < maxWaitMs) {
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));

    try {
      const statusRes = await fetch(`/api/ai/parse-file/status/${encodeURIComponent(jobId)}`, {
        method: 'GET',
        cache: 'no-store',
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
