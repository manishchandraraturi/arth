import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'light' | 'dark';
  children: ReactNode;
}

export function Card({
  variant = 'light',
  className = '',
  children,
  ...props
}: CardProps) {
  const surfaceClass =
    variant === 'dark'
      ? 'bg-card-on-dark text-surface-dark border-grid-line'
      : 'bg-surface text-ink border-grid-line';

  return (
    <div
      className={[
        'border rounded-none p-4 sm:p-6',
        surfaceClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
