export interface LogoMarkProps {
  animated?: boolean;
  size?: number;
  className?: string;
}

export function LogoMark({
  animated = false,
  size = 130,
  className = '',
}: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 130 120"
      width={size}
      height={Math.round((size * 120) / 130)}
      role="img"
      aria-label="Arth logo"
      className={[animated ? 'arth-logo-spin' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      <defs>
        <clipPath id="arth-logo-coin">
          <circle cx="60" cy="60" r="44" />
        </clipPath>
      </defs>
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="3"
      />
      <g clipPath="url(#arth-logo-coin)" fill="var(--ink)">
        <rect x="0" y="29" width="120" height="6" rx="3" />
        <rect x="0" y="43" width="120" height="6" rx="3" />
        <rect x="0" y="71" width="120" height="6" rx="3" />
        <rect x="0" y="85" width="120" height="6" rx="3" />
      </g>
      <rect
        x="24"
        y="57"
        width="98"
        height="6"
        rx="3"
        fill="var(--accent-strong)"
      />
    </svg>
  );
}
