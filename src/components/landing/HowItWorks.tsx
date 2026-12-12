import type { Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';

export interface HowItWorksProps {
  lang: Lang;
}

export function HowItWorks({ lang }: HowItWorksProps) {
  const copy = getCopy(lang);

  return (
    <section
      id="how-it-works"
      lang={lang}
      className="edge-frame w-full bg-surface-dark text-on-dark px-6 py-12 lg:min-h-svh flex flex-col justify-between"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.02em] text-on-dark-2">
          <span className="text-[16px] font-semibold tracking-[0.28em] text-on-dark">
            ARTH
          </span>
          <span>{copy.nav.howItWorks}</span>
        </div>

        <h2 className="mt-12 text-[clamp(32px,3.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-on-dark">
          {copy.howItWorks.headingPrefix}
          <span className="text-accent-on-dark">
            {copy.howItWorks.headingAccent}
          </span>
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-3">
          {copy.howItWorks.steps.map((step, index) => (
            <div key={step.title} className="flex flex-col gap-5">
              <div className="bg-card-on-dark border border-grid-line p-6 h-48 flex items-center justify-center rounded-none">
                {index === 0 ? (
                  <div className="w-28 h-32 border border-dashed border-ink-2 flex items-center justify-center text-2xl font-mono text-ink">
                    +
                  </div>
                ) : null}
                {index === 1 ? (
                  <div className="w-36 flex flex-col gap-2.5">
                    <div className="h-2 bg-ink" />
                    <div className="h-2 bg-accent-on-dark" />
                    <div className="h-2 bg-ink" />
                    <div className="h-2 bg-accent-on-dark" />
                    <div className="h-2 bg-ink" />
                  </div>
                ) : null}
                {index === 2 ? (
                  <div className="border border-ink bg-bg px-4 py-3 text-ink flex items-baseline gap-3">
                    <span className="text-xs font-mono uppercase">
                      Negotiate
                    </span>
                    <span className="text-2xl font-medium tabular-nums">
                      54
                    </span>
                  </div>
                ) : null}
              </div>

              <h3 className="text-[26px] font-medium leading-tight text-accent-on-dark">
                {step.title}
              </h3>
              <p className="font-mono text-[15px] leading-[1.6] text-on-dark-2">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
