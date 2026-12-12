import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'link' | 'solid' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  link: 'inline-flex items-center gap-1.5 bg-transparent border-0 p-0 text-ink font-medium underline-offset-4 hover:underline',
  solid:
    'inline-flex items-center justify-center bg-ink text-bg min-h-12 px-6 font-medium rounded-none hover:bg-ink-2',
  ghost:
    'inline-flex items-center justify-center bg-transparent text-ink border border-ink min-h-12 px-6 font-medium rounded-none hover:bg-surface',
};

export function Button({
  variant = 'solid',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        'cursor-pointer transition-colors duration-150',
        'active:translate-y-px',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        isDisabled ? 'opacity-50 pointer-events-none' : '',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {variant === 'link' && !loading ? (
        <span aria-hidden="true">•</span>
      ) : null}
      {loading ? '…' : children}
    </button>
  );
}
