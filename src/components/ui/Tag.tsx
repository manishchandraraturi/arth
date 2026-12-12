import type { ReactNode } from 'react';
import type { Severity } from '@/lib/types';

export interface TagProps {
  severity?: Severity;
  children?: ReactNode;
  className?: string;
}

const SEVERITY_CONFIG: Record<Severity, { icon: string; classes: string }> = {
  risk: {
    icon: '▲',
    classes: 'border-error text-error',
  },
  caution: {
    icon: '◆',
    classes: 'border-warning text-warning',
  },
  info: {
    icon: '●',
    classes: 'border-ink-2 text-ink-2',
  },
};

export function Tag({
  severity = 'info',
  children,
  className = '',
}: TagProps) {
  const { icon, classes } = SEVERITY_CONFIG[severity];

  return (
    <span
      className={[
        'inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.02em] rounded-none',
        classes,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span aria-hidden="true">{icon}</span>
      <span>{children}</span>
    </span>
  );
}
