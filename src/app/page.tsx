'use client';

import { useEffect, useState } from 'react';
import { LANGS, type Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';
import { LANG_STORAGE_KEY } from '@/components/layout/LanguageSwitch';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Faq } from '@/components/landing/Faq';
import { Footer } from '@/components/layout/Footer';
import { Modal } from '@/components/ui/Modal';

export default function Home() {
  const [lang, setLang] = useState<Lang>('en');
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && (LANGS as readonly string[]).includes(saved)) {
        queueMicrotask(() => setLang(saved as Lang));
      }
    } catch {
      // localStorage unavailable; keep default 'en'
    }
  }, []);

  const copy = getCopy(lang);

  return (
    <main className="flex flex-col flex-1">
      <Hero
        lang={lang}
        onLangChange={setLang}
        onFeedbackClick={() => setFeedbackOpen(true)}
      />
      <HowItWorks lang={lang} />
      <Faq lang={lang} />
      <Footer lang={lang} onFeedbackClick={() => setFeedbackOpen(true)} />

      <Modal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title={copy.nav.feedbackNoticeTitle}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-medium text-ink">
            {copy.nav.feedbackNoticeTitle}
          </h2>
          <button
            type="button"
            onClick={() => setFeedbackOpen(false)}
            className="cursor-pointer text-[12px] font-medium uppercase tracking-[0.02em] text-ink-nav hover:underline"
          >
            {copy.nav.close}
          </button>
        </div>
        <p className="mt-4 text-[16px] text-ink-2">
          {copy.nav.feedbackNoticeBody}
        </p>
      </Modal>
    </main>
  );
}
