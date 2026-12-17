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
      ctx.drawImage(img, 0, 0, w, h);
      const fullBase64 = canvas.toDataURL('image/jpeg', 0.84);

      const tMax = 240;
      const tRatio = Math.min(1, tMax / Math.max(w, h));
      const tCanvas = document.createElement('canvas');
      tCanvas.width = Math.round(w * tRatio);
      tCanvas.height = Math.round(h * tRatio);
      const tCtx = tCanvas.getContext('2d');
      tCtx?.drawImage(canvas, 0, 0, tCanvas.width, tCanvas.height);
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
}): Promise<ScannedWorksheet> {
  return parseMultipleFilesOnServer({
    files: [params.prepared],
    subjectHint: params.subjectHint,
    mode: params.mode,
    customTitle: params.customTitle,
  });
}

export async function parseMultipleFilesOnServer(params: {
  files: PreparedTeacherFile[];
  subjectHint: 'auto' | Subject;
  mode: 'exam' | 'worksheet' | 'tutoring';
  customTitle?: string;
}): Promise<ScannedWorksheet> {
  const firstThumb = params.files.find((f) => f.thumbUrl)?.thumbUrl;
  const combinedFileNames = params.files.map((f) => f.fileName).join(', ');

  const res = await fetch('/api/ai/parse-file', {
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

  const rawText = await res.text().catch(() => '');
  let data: { error?: string; worksheet?: ScannedWorksheet } = {};
  try {
    data = rawText.trim() ? JSON.parse(rawText.trim()) : {};
  } catch {
    data = {};
  }

  if (!res.ok || data.error || !data.worksheet) {
    if (data.error) {
      throw new Error(data.error);
    }
    if (res.status === 504 || res.status === 503) {
      throw new Error(
        'Máy chủ AI đang bận hoặc xử lý hơi lâu. Phụ huynh vui lòng chờ 10 giây rồi bấm chuẩn hóa lại nhé!'
      );
    }
    throw new Error('Không thể phân tích file tài liệu. Vui lòng thử lại.');
  }

  return {
    ...data.worksheet,
    sourceFileName: data.worksheet.sourceFileName || combinedFileNames,
    imageThumbnail: firstThumb,
  };
}
