'use client';

import Link from 'next/link';
import type { Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';
import { LanguageSwitch } from './LanguageSwitch';

export interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onFeedbackClick: () => void;
}

export function Navbar({ lang, onLangChange, onFeedbackClick }: NavbarProps) {
  const copy = getCopy(lang);

  const linkClass =
    'text-[12px] font-medium uppercase tracking-[0.02em] text-ink-nav underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

  return (
    <header className="h-14 w-full px-6 flex items-center justify-between lg:grid lg:grid-cols-[34%_14%_52%] lg:px-0">
      <div className="flex items-center justify-between lg:pl-6 lg:pr-4">
        <Link
          href="/"
          className="text-[16px] font-semibold uppercase tracking-[0.28em] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          ARTH
        </Link>
        <Link href="/compare" className={`hidden md:inline-block ${linkClass}`}>
          {copy.nav.documents}
        </Link>
      </div>

      <div className="hidden lg:block" aria-hidden="true" />

      <nav
        aria-label="Primary"
        className="flex items-center justify-end gap-6 lg:justify-between lg:pl-4 lg:pr-6"
      >
        <a href="#how-it-works" className={`hidden md:inline-block ${linkClass}`}>
          {copy.nav.howItWorks}
        </a>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={onFeedbackClick}
            className={`cursor-pointer ${linkClass}`}
          >
            {copy.nav.feedback}
          </button>
          <LanguageSwitch lang={lang} onChange={onLangChange} />
        </div>
      </nav>
    </header>
  );
}
