'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';
import { GridFrame } from '@/components/layout/GridFrame';
import { LogoMark } from '@/components/layout/LogoMark';
import { Navbar } from '@/components/layout/Navbar';
import { UploadBox } from './UploadBox';
import { DocTypeChips, type DocTypeOption } from './DocTypeChips';

export interface HeroProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onFeedbackClick: () => void;
}

export function Hero({ lang, onLangChange, onFeedbackClick }: HeroProps) {
  const copy = getCopy(lang);
  const [docTypeHint, setDocTypeHint] = useState<DocTypeOption>('auto');

  return (
    <section lang={lang} className="w-full">
      <GridFrame>
        <div className="flex min-h-[720px] min-h-svh flex-col justify-between pb-8">
          <Navbar
            lang={lang}
            onLangChange={onLangChange}
            onFeedbackClick={onFeedbackClick}
          />

          {/* Desktop & Tablet structured band */}
          <div className="px-6 lg:px-0">
            {/* Mobile order (<768px): Logo left -> H1 -> paragraph -> UploadBox -> DocTypeChips */}
            <div className="flex flex-col gap-6 md:hidden">
              <LogoMark animated size={96} />
              <h1 className="text-[clamp(44px,6vw,96px)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
                {copy.hero.headline}
              </h1>
              <p className="text-[clamp(18px,1.9vw,28px)] leading-[1.3] text-ink-2">
                {copy.hero.paragraphPrefix}
                <span className="text-accent">
                  {copy.hero.paragraphHighlight}
                </span>
              </p>
              <UploadBox lang={lang} docTypeHint={docTypeHint} />
              <DocTypeChips
                lang={lang}
                value={docTypeHint}
                onChange={setDocTypeHint}
              />
            </div>

            {/* Tablet (768-1023px) & Desktop (>=1024px) */}
            <div className="hidden md:grid md:grid-cols-[40%_60%] lg:grid-cols-[34%_14%_52%] md:items-end">
              <div className="lg:pl-6 lg:pr-4 flex flex-col items-start gap-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.02em] text-ink-label leading-tight">
                  {copy.hero.labelLine1}
                  <br />
                  {copy.hero.labelLine2}
                </p>
                <div className="self-end">
                  <LogoMark animated size={160} />
                </div>
              </div>

              <div className="hidden lg:block" aria-hidden="true" />

              <div className="lg:pl-4 lg:pr-6 flex items-start justify-between gap-4">
                <div className="w-full max-w-[560px] flex flex-col gap-3">
                  <UploadBox lang={lang} docTypeHint={docTypeHint} />
                  <DocTypeChips
                    lang={lang}
                    value={docTypeHint}
                    onChange={setDocTypeHint}
                  />
                </div>
                <a
                  href="#how-it-works"
                  className="hidden lg:inline-block shrink-0 pt-2 text-[11px] font-medium uppercase tracking-[0.02em] text-ink-label hover:underline"
                >
                  {copy.hero.scrollDown}
                </a>
              </div>
            </div>
          </div>

          {/* Bottom row (Tablet & Desktop): H1 left (cols 1-2), Paragraph right (col 3) */}
          <div className="hidden md:grid md:grid-cols-[40%_60%] lg:grid-cols-[48%_52%] md:items-end px-6 lg:px-0 pt-8">
            <h1 className="lg:pl-6 lg:pr-8 text-[clamp(44px,6vw,96px)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
              {copy.hero.headline}
            </h1>
            <p className="lg:pl-4 lg:pr-6 text-[clamp(18px,1.9vw,28px)] leading-[1.3] text-ink-2">
              {copy.hero.paragraphPrefix}
              <span className="text-accent">
                {copy.hero.paragraphHighlight}
              </span>
            </p>
          </div>
        </div>
      </GridFrame>
    </section>
  );
}
