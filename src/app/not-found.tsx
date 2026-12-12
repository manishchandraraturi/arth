import Link from 'next/link';
import { getCopy } from '@/lib/i18n';

export default function NotFound() {
  const copy = getCopy('en');

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col items-start justify-center px-6">
      <p className="font-mono text-[12px] uppercase tracking-[0.02em] text-ink-label">
        404
      </p>
      <h1 className="mt-3 text-[clamp(32px,3.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
        {copy.notFound.title}
      </h1>
      <p className="mt-3 text-[16px] text-ink-2">{copy.notFound.body}</p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-12 items-center bg-ink px-6 font-medium text-bg hover:bg-ink-2"
      >
        {copy.notFound.backHome}
      </Link>
    </main>
  );
}
