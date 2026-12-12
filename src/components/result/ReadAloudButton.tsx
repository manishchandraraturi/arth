'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/types';
import { RESULT_COPY } from '@/lib/i18n';
import { speakText, stopSpeaking } from '@/lib/client/tts';
import { Button } from '@/components/ui/Button';

export interface ReadAloudButtonProps {
  text: string;
  lang: Lang;
}

export function ReadAloudButton({ text, lang }: ReadAloudButtonProps) {
  const copy = RESULT_COPY[lang];
  const [speaking, setSpeaking] = useState(false);
  const [unavailableMsg, setUnavailableMsg] = useState<string | null>(null);

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }

    const res = speakText(text, lang, () => setSpeaking(false));
    if (!res.available) {
      setUnavailableMsg(res.message);
      setSpeaking(false);
      return;
    }

    setUnavailableMsg(null);
    setSpeaking(true);
  };

  return (
    <div className="inline-flex flex-col gap-1">
      <Button
        variant="link"
        onClick={handleToggle}
        className="text-sm uppercase"
      >
        {speaking ? 'STOP READING' : copy.actions.readAloud}
      </Button>
      {unavailableMsg ? (
        <span className="font-mono text-xs text-ink-2">{unavailableMsg}</span>
      ) : null}
    </div>
  );
}
