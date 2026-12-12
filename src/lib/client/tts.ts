import type { Lang } from '@/lib/types';

const LANG_PREFIX_MAP: Record<Lang, { preferred: string; prefix: string; name: string }> = {
  en: { preferred: 'en-IN', prefix: 'en', name: 'English' },
  hi: { preferred: 'hi-IN', prefix: 'hi', name: 'Hindi' },
  kn: { preferred: 'kn-IN', prefix: 'kn', name: 'Kannada' },
};

export interface VoiceAvailability {
  available: boolean;
  voice: SpeechSynthesisVoice | null;
  message: string | null;
}

export function findVoiceForLang(
  lang: Lang,
  voices: SpeechSynthesisVoice[],
): VoiceAvailability {
  if (voices.length === 0) {
    return {
      available: false,
      voice: null,
      message: `No ${LANG_PREFIX_MAP[lang].name} voice found on this device`,
    };
  }

  const { preferred, prefix, name } = LANG_PREFIX_MAP[lang];
  const exact = voices.find(
    (v) => v.lang.toLowerCase() === preferred.toLowerCase(),
  );
  if (exact) {
    return { available: true, voice: exact, message: null };
  }

  const fallback = voices.find((v) =>
    v.lang.toLowerCase().startsWith(prefix),
  );
  if (fallback) {
    return { available: true, voice: fallback, message: null };
  }

  return {
    available: false,
    voice: null,
    message: `No ${name} voice found on this device`,
  };
}

export function checkTtsSupport(lang: Lang): VoiceAvailability {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      available: false,
      voice: null,
      message: 'Speech not supported in this browser',
    };
  }
  const voices = window.speechSynthesis.getVoices();
  return findVoiceForLang(lang, voices);
}

export function speakText(
  text: string,
  lang: Lang,
  onEnd?: () => void,
): VoiceAvailability {
  const support = checkTtsSupport(lang);
  if (!support.available || !support.voice) {
    return support;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = support.voice;
  utterance.lang = support.voice.lang;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return support;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
