'use client';

import type { Lang } from '@/lib/types';

export interface LanguageSwitchProps {
  lang: Lang;
  onChange: (lang: Lang) => void;
  tone?: 'light' | 'dark';
}

const LANG_OPTIONS: { code: Lang; label: string; name: string }[] = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हि', name: 'Hindi' },
  { code: 'kn', label: 'ಕ', name: 'Kannada' },
];

export const LANG_STORAGE_KEY = 'arth:lang';

export function persistLang(lang: Lang): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    }
  } catch {
    // localStorage unavailable (private mode / SSR); ignore safely
  }
}

export function LanguageSwitch({
  lang,
  onChange,
  tone = 'light',
}: LanguageSwitchProps) {
  const baseText = tone === 'dark' ? 'text-on-dark-2' : 'text-ink-nav';
  const activeText =
    tone === 'dark'
      ? 'text-on-dark underline decoration-accent-on-dark'
      : 'text-ink underline decoration-accent-ink';

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.02em]"
    >
      {LANG_OPTIONS.map((option) => {
        const isActive = lang === option.code;
        return (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            aria-label={option.name}
            aria-pressed={isActive}
            onClick={() => {
              persistLang(option.code);
              onChange(option.code);
            }}
            className={[
              'cursor-pointer underline-offset-4 transition-colors duration-150 hover:underline',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
              isActive ? activeText : baseText,
            ].join(' ')}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
