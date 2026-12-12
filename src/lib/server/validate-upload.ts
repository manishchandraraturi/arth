import { env } from '@/lib/env';
import { err, ok, type Result } from '@/lib/errors';
import {
  DOC_TYPES,
  LANGS,
  type DocType,
  type Lang,
} from '@/lib/types';
import type { AnalyzeFileInput } from '@/lib/llm/gemini';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_IMAGES = 6;
const MIN_TEXT_LEN = 200;
const MAX_TEXT_LEN = 20000;

export interface RawUploadFile {
  name: string;
  type: string;
  size: number;
  data: Uint8Array;
}

export interface ValidatedUpload {
  files: AnalyzeFileInput[];
  text?: string;
  docTypeHint: 'auto' | DocType;
  lang: Lang;
}

export function hasValidMagicBytes(mimeType: string, buf: Uint8Array): boolean {
  if (mimeType === 'application/pdf') {
    return (
      buf.length >= 4 &&
      buf[0] === 0x25 &&
      buf[1] === 0x50 &&
      buf[2] === 0x44 &&
      buf[3] === 0x46
    );
  }
  if (mimeType === 'image/jpeg') {
    return (
      buf.length >= 3 &&
      buf[0] === 0xff &&
      buf[1] === 0xd8 &&
      buf[2] === 0xff
    );
  }
  if (mimeType === 'image/png') {
    return (
      buf.length >= 4 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buf.length >= 12 &&
      buf[0] === 0x52 &&
      buf[1] === 0x49 &&
      buf[2] === 0x46 &&
      buf[3] === 0x46 &&
      buf[8] === 0x57 &&
      buf[9] === 0x45 &&
      buf[10] === 0x42 &&
      buf[11] === 0x50
    );
  }
  return false;
}

export function validateUpload(input: {
  files: RawUploadFile[];
  text?: string | null;
  docTypeHint?: string | null;
  lang?: string | null;
}): Result<ValidatedUpload> {
  const rawHint = input.docTypeHint ?? 'auto';
  if (
    rawHint !== 'auto' &&
    !(DOC_TYPES as readonly string[]).includes(rawHint)
  ) {
    return err('INVALID_INPUT', 'Invalid document type hint.');
  }
  const docTypeHint = rawHint as 'auto' | DocType;

  const rawLang = input.lang ?? 'en';
  if (!(LANGS as readonly string[]).includes(rawLang)) {
    return err('INVALID_INPUT', 'Invalid language.');
  }
  const lang = rawLang as Lang;

  const trimmedText = input.text?.trim() ?? '';
  const hasText = trimmedText.length > 0;
  const hasFiles = input.files.length > 0;

  if (hasText && hasFiles) {
    return err(
      'INVALID_INPUT',
      'Provide either uploaded files or pasted text, not both.',
    );
  }

  if (!hasText && !hasFiles) {
    return err(
      'INVALID_FILE',
      'Please upload a PDF or image, or paste your document text.',
    );
  }

  if (hasText) {
    if (
      trimmedText.length < MIN_TEXT_LEN ||
      trimmedText.length > MAX_TEXT_LEN
    ) {
      return err(
        'INVALID_INPUT',
        `Pasted text must be between ${MIN_TEXT_LEN} and ${MAX_TEXT_LEN} characters.`,
      );
    }
    return ok({
      files: [],
      text: trimmedText,
      docTypeHint,
      lang,
    });
  }

  for (const file of input.files) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return err(
        'INVALID_FILE',
        'Unsupported file type. Upload PDF, JPG, PNG, or WEBP.',
      );
    }
  }

  const pdfCount = input.files.filter(
    (f) => f.type === 'application/pdf',
  ).length;
  const imageCount = input.files.filter(
    (f) => f.type !== 'application/pdf',
  ).length;

  if (pdfCount > 0 && imageCount > 0) {
    return err(
      'INVALID_FILE',
      'Upload either 1 PDF or up to 6 images, not both.',
    );
  }
  if (pdfCount > 1) {
    return err('INVALID_FILE', 'Upload only 1 PDF at a time.');
  }
  if (imageCount > MAX_IMAGES) {
    return err('INVALID_FILE', `Upload at most ${MAX_IMAGES} images.`);
  }

  const maxBytes = env.MAX_UPLOAD_MB * 1024 * 1024;
  const totalBytes = input.files.reduce((sum, f) => sum + f.size, 0);
  if (totalBytes > maxBytes) {
    return err(
      'FILE_TOO_LARGE',
      `Total upload size exceeds ${env.MAX_UPLOAD_MB} MB.`,
    );
  }

  for (const file of input.files) {
    if (!hasValidMagicBytes(file.type, file.data)) {
      return err(
        'INVALID_FILE',
        'File contents do not match its declared file type.',
      );
    }
  }

  return ok({
    files: input.files.map((f) => ({ mimeType: f.type, data: f.data })),
    docTypeHint,
    lang,
  });
}
