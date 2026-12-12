import Link from 'next/link';
import { getCopy } from '@/lib/i18n';

export default function PrivacyPage() {
  const copy = getCopy('en');

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-6 py-8">
      <header className="flex h-14 items-center justify-between border-b border-dotted border-grid-line">
        <Link
          href="/"
          className="text-[16px] font-semibold uppercase tracking-[0.28em] text-ink"
        >
          ARTH
        </Link>
        <Link
          href="/"
          className="text-[12px] font-medium uppercase tracking-[0.02em] text-ink-nav hover:underline"
        >
          {copy.privacy.backHome}
        </Link>
      </header>

      <div className="mt-12 max-w-2xl">
        <h1 className="text-[clamp(32px,3.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
          {copy.privacy.title}
        </h1>
        <p className="mt-4 text-[18px] leading-[1.5] text-ink-2">
          {copy.privacy.intro}
        </p>

        <div className="mt-10 flex flex-col gap-8">
          {copy.privacy.sections.map((section) => (
            <section
              key={section.heading}
              className="border-t border-grid-line pt-6"
            >
              <h2 className="text-[22px] font-medium text-ink">
                {section.heading}
              </h2>
              <p className="mt-2 text-[16px] leading-[1.55] text-ink-2">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
