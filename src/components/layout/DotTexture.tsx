import type { HTMLAttributes, ReactNode } from 'react';

export interface DotTextureProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function DotTexture({
  className = '',
  children,
  ...props
}: DotTextureProps) {
  return (
    <div className={['dots', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </div>
  );
}
