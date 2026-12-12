'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';

export interface FaqProps {
  lang: Lang;
}

export function Faq({ lang }: FaqProps) {
  const copy = getCopy(lang);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section lang={lang} className="mx-auto w-full max-w-[1440px] px-6 py-16">
      <h2 className="text-[clamp(32px,3.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
        {copy.faq.heading}
      </h2>

      <div className="mt-8 divide-y divide-grid-line border-t border-b border-grid-line">
        {copy.faq.items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question} className="py-5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-[20px] font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className="font-mono text-xl">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen ? (
                <p className="mt-3 max-w-3xl text-[16px] leading-[1.55] text-ink-2">
                  {item.answer}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
