import type { Lang } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export interface QuestionsCardProps {
  questions: string[];
  lang: Lang;
}

export function QuestionsCard({ questions, lang }: QuestionsCardProps) {
  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        Questions to ask before signing
      </h2>

      <ol className="mt-4 list-decimal pl-5 flex flex-col gap-3 text-[16px] leading-[1.55] text-ink-2">
        {questions.map((q, idx) => (
          <li key={`${idx}-${q.slice(0, 24)}`} className="pl-1">
            {q}
          </li>
        ))}
      </ol>
    </Card>
  );
}
