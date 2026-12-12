'use client';

import { useState } from 'react';
import type { GlossaryItem } from '@/lib/types';

export interface GlossaryTextProps {
  text: string;
  glossary: GlossaryItem[];
}

export function GlossaryText({ text, glossary }: GlossaryTextProps) {
  const [activeTerm, setActiveTerm] = useState<GlossaryItem | null>(null);

  if (glossary.length === 0) {
    return <>{text}</>;
  }

  const escaped = glossary
    .map((g) => g.term.trim())
    .filter((t) => t.length > 0)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) {
    return <>{text}</>;
  }

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const byLower = new Map(
    glossary.map((g) => [g.term.trim().toLowerCase(), g]),
  );

  return (
    <span className="relative">
      {parts.map((part, idx) => {
        const match = byLower.get(part.toLowerCase());
        if (!match) {
          return <span key={idx}>{part}</span>;
        }

        const isOpen =
          activeTerm?.term.toLowerCase() === match.term.toLowerCase();

        return (
          <span key={idx} className="relative inline-block">
            <button
              type="button"
              onClick={() => setActiveTerm(isOpen ? null : match)}
              className="cursor-pointer border-b border-dotted border-ink text-ink font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {part}
            </button>
            {isOpen ? (
              <span
                role="dialog"
                aria-label={match.term}
                className="absolute left-0 top-full z-30 mt-1 block w-60 max-w-[240px] bg-ink p-3 text-xs leading-relaxed text-bg rounded-none"
              >
                <strong className="block font-medium">{match.term}</strong>
                <span className="mt-1 block">{match.meaning}</span>
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
