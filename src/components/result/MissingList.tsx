import type { Lang, MissingItem } from '@/lib/types';
import { RESULT_COPY } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';

export interface MissingListProps {
  missing: MissingItem[];
  lang: Lang;
}

export function MissingList({ missing, lang }: MissingListProps) {
  const copy = RESULT_COPY[lang];

  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        {copy.sections.missing}
      </h2>

      {missing.length === 0 ? (
        <p className="mt-4 text-sm text-ink-2">{copy.emptyMissing}</p>
      ) : (
        <ul className="mt-4 divide-y divide-grid-line border-t border-grid-line">
          {missing.map((item) => (
            <li key={item.id} className="py-4 flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.02em] text-ink-label">
                {copy.notFoundInDoc}
              </span>
              <h3 className="text-[18px] font-medium text-ink">{item.label}</h3>
              <p className="text-[16px] leading-[1.55] text-ink-2">
                {item.why}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
