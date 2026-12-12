'use client';

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import type { AnalysisResult, DocType, Lang } from '@/lib/types';
import type { ErrorCode, Result } from '@/lib/errors';
import {
  ANALYSE_STATUS_MESSAGES,
  API_ERROR_MESSAGES,
  getCopy,
} from '@/lib/i18n';
import { compressImageIfNeeded } from '@/lib/client/compress-image';
import {
  computeContentHash,
  loadCachedResult,
  saveResult,
} from '@/lib/client/session';
import { Button } from '@/components/ui/Button';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_IMAGES = 6;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;

export interface FileValidationResult {
  ok: boolean;
  files: File[];
  error: string | null;
}

export function validateSelectedFiles(
  incoming: File[],
  existing: File[],
  lang: Lang = 'en',
): FileValidationResult {
  const copy = getCopy(lang);
  if (incoming.length === 0) {
    return { ok: true, files: existing, error: null };
  }

  for (const file of incoming) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return {
        ok: false,
        files: existing,
        error: copy.upload.errors.invalidType,
      };
    }
  }

  const combined = [...existing, ...incoming];
  const pdfCount = combined.filter((f) => f.type === 'application/pdf').length;
  const imageCount = combined.filter((f) => f.type !== 'application/pdf').length;

  if (pdfCount > 0 && imageCount > 0) {
    return {
      ok: false,
      files: existing,
      error: copy.upload.errors.mixedPdfAndImages,
    };
  }
  if (pdfCount > 1) {
    return {
      ok: false,
      files: existing,
      error: copy.upload.errors.multiplePdfs,
    };
  }
  if (imageCount > MAX_IMAGES) {
    return {
      ok: false,
      files: existing,
      error: copy.upload.errors.tooManyImages,
    };
  }

  const totalBytes = combined.reduce((sum, f) => sum + f.size, 0);
  if (totalBytes > MAX_TOTAL_BYTES) {
    return {
      ok: false,
      files: existing,
      error: copy.upload.errors.tooLarge,
    };
  }

  return { ok: true, files: combined, error: null };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export interface UploadBoxProps {
  lang: Lang;
  docTypeHint?: 'auto' | DocType;
}

export function UploadBox({ lang, docTypeHint = 'auto' }: UploadBoxProps) {
  const copy = getCopy(lang);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAnalysing) return;
    const timer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % ANALYSE_STATUS_MESSAGES[lang].length);
    }, 2500);
    return () => clearInterval(timer);
  }, [isAnalysing, lang]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || isAnalysing) return;
    const result = validateSelectedFiles(Array.from(fileList), files, lang);
    setFiles(result.files);
    setError(result.error);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || isAnalysing) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  const removeFile = (index: number) => {
    if (isAnalysing) return;
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setError(null);
  };

  const handleAnalyse = async () => {
    if (isAnalysing) return;
    setError(null);
    setIsAnalysing(true);
    setStatusIndex(0);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const trimmedText = pastedText.trim();
      const hash = await computeContentHash({
        files,
        text: trimmedText,
        docTypeHint,
        lang,
      });

      const cached = loadCachedResult(hash);
      if (cached) {
        saveResult(cached, hash);
        router.push('/result');
        return;
      }

      const formData = new FormData();
      formData.set('docTypeHint', docTypeHint);
      formData.set('lang', lang);

      if (files.length > 0) {
        for (const file of files) {
          const processed = await compressImageIfNeeded(file);
          formData.append('files', processed);
        }
      } else if (trimmedText.length > 0) {
        formData.set('text', trimmedText);
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const payload = (await res.json()) as Result<AnalysisResult>;
      if (!payload.ok) {
        const code: ErrorCode = payload.error.code;
        setError(API_ERROR_MESSAGES[lang][code] ?? payload.error.message);
        return;
      }

      saveResult(payload.data, hash);
      router.push('/result');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setError(API_ERROR_MESSAGES[lang].LLM_FAILED);
    } finally {
      setIsAnalysing(false);
      abortRef.current = null;
    }
  };

  const handleTrySample = async () => {
    if (isAnalysing) return;
    setError(null);
    try {
      const res = await fetch('/samples/rental-sample.result.json');
      if (!res.ok) {
        setError('Sample document is not available yet.');
        return;
      }
      const sample = (await res.json()) as AnalysisResult;
      saveResult({ ...sample, isSample: true });
      router.push('/result');
    } catch {
      setError('Sample document could not be loaded.');
    }
  };

  const hasContent = files.length > 0 || pastedText.trim().length > 0;
  const statusMessages = ANALYSE_STATUS_MESSAGES[lang];

  return (
    <div id="upload-box" className="w-full">
      <div
        role="region"
        aria-label={copy.upload.title}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isAnalysing) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={[
          'w-full min-h-[150px] p-6 rounded-none transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
          isDragging
            ? 'border border-solid border-accent-strong'
            : 'border border-dashed border-ink-2',
        ].join(' ')}
      >
        <p className="font-mono text-[12px] uppercase tracking-[0.02em] text-ink-label">
          {isDragging ? copy.upload.dragOverLabel : copy.upload.dropLabel}
        </p>

        <p className="mt-2 text-[24px] sm:text-[28px] font-medium leading-tight text-ink">
          {copy.upload.title}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Button
            variant="link"
            disabled={isAnalysing}
            onClick={() => fileInputRef.current?.click()}
            className="text-[16px] uppercase"
          >
            {copy.upload.chooseFile}
          </Button>

          <Button
            variant="link"
            disabled={isAnalysing}
            onClick={() => cameraInputRef.current?.click()}
            className="text-[16px] uppercase md:hidden"
          >
            {copy.upload.useCamera}
          </Button>

          <Button
            variant="link"
            disabled={isAnalysing}
            onClick={() => setPasteOpen((prev) => !prev)}
            className="text-[16px] uppercase"
          >
            {pasteOpen ? copy.upload.hidePasteText : copy.upload.pasteText}
          </Button>

          <Button
            variant="link"
            disabled={isAnalysing}
            onClick={handleTrySample}
            className="text-[16px] uppercase text-accent-ink"
          >
            TRY A SAMPLE
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          disabled={isAnalysing}
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label={copy.upload.chooseFile}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <input
          ref={cameraInputRef}
          type="file"
          disabled={isAnalysing}
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="sr-only"
          aria-label={copy.upload.useCamera}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {pasteOpen ? (
          <div className="mt-4">
            <label htmlFor="paste-document-text" className="sr-only">
              {copy.upload.pasteText}
            </label>
            <textarea
              id="paste-document-text"
              rows={4}
              disabled={isAnalysing}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={copy.upload.pastePlaceholder}
              className="w-full border border-grid-line bg-surface p-3 text-sm text-ink placeholder:text-ink-2/60 rounded-none focus:outline-none focus:border-accent-strong"
            />
          </div>
        ) : null}

        {files.length > 0 ? (
          <ul className="mt-4 divide-y divide-grid-line border-t border-grid-line">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${file.size}-${idx}`}
                className="flex items-center justify-between gap-4 py-2 text-sm"
              >
                <span className="truncate text-ink">
                  {file.name}{' '}
                  <span className="font-mono text-xs text-ink-2">
                    ({formatFileSize(file.size)})
                  </span>
                </span>
                <button
                  type="button"
                  disabled={isAnalysing}
                  onClick={() => removeFile(idx)}
                  className="cursor-pointer font-mono text-xs uppercase text-accent-ink hover:underline disabled:opacity-50"
                >
                  {copy.upload.remove}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {hasContent ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              variant="solid"
              loading={isAnalysing}
              disabled={isAnalysing}
              onClick={handleAnalyse}
            >
              {copy.upload.analyseButton}
            </Button>
            {isAnalysing ? (
              <Button
                variant="ghost"
                onClick={() => abortRef.current?.abort()}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        ) : null}

        {isAnalysing ? (
          <div className="mt-4" aria-live="polite">
            <div className="h-[2px] w-full bg-grid-line overflow-hidden">
              <div className="h-full w-1/3 bg-accent-strong arth-skeleton-pulse" />
            </div>
            <p className="mt-2 font-mono text-xs text-ink-2">
              {statusMessages[statusIndex]}
            </p>
          </div>
        ) : null}

        <p className="mt-4 font-mono text-[12px] text-ink-2">
          {copy.upload.note}
        </p>
      </div>

      <div aria-live="polite" className="mt-2 min-h-[20px]">
        {error ? <p className="text-sm text-error">{error}</p> : null}
      </div>
    </div>
  );
}
