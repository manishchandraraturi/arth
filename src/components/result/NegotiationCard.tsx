'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';

export interface NegotiationCardProps {
  message: string;
  lang: Lang;
}

export function NegotiationCard({ message, lang }: NegotiationCardProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        setToastMsg('Message copied to clipboard.');
      }
    } catch {
      // Clipboard unavailable
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        What to say
      </h2>

      <p className="mt-4 border border-grid-line bg-bg p-4 text-[16px] leading-[1.55] text-ink">
        {message}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <Button variant="link" onClick={handleCopy} className="text-sm uppercase">
          COPY
        </Button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium uppercase text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <span aria-hidden="true">•</span>
          <span>OPEN IN WHATSAPP</span>
        </a>
      </div>

      <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </Card>
  );
}
