import type { Lang } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';

const SCAM_LABELS: Record<string, string> = {
  asks_payment: 'Asks candidate for money or a fee',
  free_email_sender: 'Uses a free webmail address instead of a company domain',
  no_company_details: 'Missing verifiable company address or registration',
  pressure_to_accept: 'Pressures you to accept immediately',
  whatsapp_only_contact: 'Communicates only over WhatsApp',
};

export interface ScamSignalsCardProps {
  scamSignals: string[];
  lang: Lang;
}

export function ScamSignalsCard({ scamSignals, lang }: ScamSignalsCardProps) {
  if (scamSignals.length === 0) {
    return null;
  }

  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        Scam signals
      </h2>
      <ul className="mt-4 divide-y divide-grid-line border-t border-grid-line">
        {scamSignals.map((signal) => (
          <li key={signal} className="py-3 flex flex-wrap items-center gap-3">
            <Tag severity="risk">RISK</Tag>
            <span className="text-[16px] text-ink">
              {SCAM_LABELS[signal] ?? signal}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
