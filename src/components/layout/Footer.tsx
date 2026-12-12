import Link from 'next/link';
import type { Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';

export interface FooterProps {
  lang: Lang;
  onFeedbackClick: () => void;
}

export function Footer({ lang, onFeedbackClick }: FooterProps) {
  const copy = getCopy(lang);
  const linkClass =
    'text-[12px] font-medium uppercase tracking-[0.02em] text-ink-nav underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

  return (
    <footer className="w-full border-t border-dotted border-grid-line px-6 py-8">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-[16px] font-semibold uppercase tracking-[0.28em] text-ink"
          >
            ARTH
          </Link>
          <span className="text-sm text-ink-2">{copy.footer.disclaimer}</span>
        </div>

        <div className="flex items-center gap-6">
          <Link href="/privacy" className={linkClass}>
            {copy.nav.privacy}
          </Link>
          <button
            type="button"
            onClick={onFeedbackClick}
            className={`cursor-pointer ${linkClass}`}
          >
            {copy.nav.feedback}
          </button>
        </div>
      </div>
    </footer>
  );
}
