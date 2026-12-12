'use client';

import { useEffect, useState } from 'react';
import { LANGS, type Lang } from '@/lib/types';
import { LANG_STORAGE_KEY } from '@/components/layout/LanguageSwitch';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { StatsBar } from '@/components/landing/StatsBar';
import { Faq } from '@/components/landing/Faq';
import { Footer } from '@/components/layout/Footer';
import { FeedbackModal } from '@/components/landing/FeedbackModal';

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

  return (
    <main className="flex flex-col flex-1">
      <Hero
        lang={lang}
        onLangChange={setLang}
        onFeedbackClick={() => setFeedbackOpen(true)}
      />
      <HowItWorks lang={lang} />
      <StatsBar />
      <Faq lang={lang} />
      <Footer lang={lang} onFeedbackClick={() => setFeedbackOpen(true)} />

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </main>
  );
}
