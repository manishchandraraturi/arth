'use client';

import { useEffect, useState } from 'react';
import type { StatsData } from '@/lib/server/stats';

export function StatsBar() {
  const [stats, setStats] = useState<StatsData | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/stats')
      .then((res) => res.json())
      .then((json) => {
        if (active && json.ok && json.data?.configured) {
          setStats(json.data as StatsData);
        }
      })
      .catch(() => {
        // Ignore stats fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  if (!stats || !stats.configured) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-4 font-mono text-xs uppercase tracking-[0.02em] text-ink-2">
      DOCUMENTS CHECKED {stats.docs} · RED FLAGS FOUND {stats.flags}
    </div>
  );
}
