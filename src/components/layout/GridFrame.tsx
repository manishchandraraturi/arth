import type { ReactNode } from 'react';

export interface GridFrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Draws the 1px dotted guide lines from DESIGN.md §6:
 * - Desktop (>=1024px): 3 columns (34% | 14% | 52%), 3 rows (36% | 23% | 41%)
 * - Tablet (768-1023px): 2 columns (40% | 60%), 3 rows (36% | 23% | 41%)
 * - Mobile (<768px): horizontal dotted row lines only
 */
export function GridFrame({ children, className = '' }: GridFrameProps) {
  return (
    <div
      className={['relative w-full min-h-[720px] min-h-svh', className]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Vertical dotted guide lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block"
      >
        {/* Tablet 40% line */}
        <div className="absolute top-0 bottom-0 left-[40%] border-l border-dotted border-grid-line lg:hidden" />
        {/* Desktop 34% and 48% (34% + 14%) lines */}
        <div className="absolute top-0 bottom-0 left-[34%] hidden border-l border-dotted border-grid-line lg:block" />
        <div className="absolute top-0 bottom-0 left-[48%] hidden border-l border-dotted border-grid-line lg:block" />
      </div>

      {/* Horizontal dotted guide lines (36% and 59% = 36% + 23%) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 right-0 top-[36%] border-t border-dotted border-grid-line" />
        <div className="absolute left-0 right-0 top-[59%] border-t border-dotted border-grid-line" />
      </div>

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
