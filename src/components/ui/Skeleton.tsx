export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={['bg-grid-line arth-skeleton-pulse rounded-none', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
