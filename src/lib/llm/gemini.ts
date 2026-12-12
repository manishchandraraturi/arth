import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from '@/lib/env';
import { err, ok, type Result } from '@/lib/errors';
import type {
  AnalysisCore,
  DocType,
  Lang,
  TranslatablePayload,
} from '@/lib/types';
import { buildAnalyzeSystemPrompt } from './prompts';
import {
  MODEL_OUTPUT_JSON_SCHEMA,
  parseAndSanitizeModelOutput,
} from './schema';
import { verifyQuotes } from './verify-quotes';

export interface AnalyzeFileInput {
  mimeType: string;
  data: Buffer | Uint8Array;
}

export interface AnalyzeDocumentInput {
  files?: AnalyzeFileInput[];
  text?: string;
  docTypeHint: 'auto' | DocType;
  lang: Lang;
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    data: string;
    mimeType: string;
  };
}

export type GeminiTransport = (params: {
  model: string;
  systemInstruction: string;
  parts: GeminiPart[];
}) => Promise<string>;

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  const status = (error as { status?: number }).status;
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
}

function createDefaultTransport(): GeminiTransport {
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  return async ({ model, systemInstruction, parts }) => {
    const response = await ai.models.generateContent({
      model,
      contents: parts,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseJsonSchema: MODEL_OUTPUT_JSON_SCHEMA,
      },
    });
    return response.text ?? '';
  };
}

export async function analyzeDocument(
  input: AnalyzeDocumentInput,
  transport?: GeminiTransport,
): Promise<Result<AnalysisCore>> {
  if (!transport && !isGeminiConfigured()) {
    return err(
      'NOT_CONFIGURED',
      'Reading is not set up on this server yet.',
    );
  }

  const runTransport = transport ?? createDefaultTransport();
  const baseSystemInstruction = buildAnalyzeSystemPrompt(
    input.docTypeHint,
    input.lang,
  );

  const parts: GeminiPart[] = [];
  if (input.text && input.text.trim().length > 0) {
    parts.push({ text: input.text });
  }
  for (const file of input.files ?? []) {
    parts.push({
      inlineData: {
        data: Buffer.from(file.data).toString('base64'),
        mimeType: file.mimeType,
      },
    });
  }

  let rawText = '';
  let networkAttempts = 0;
  let jsonAttempts = 0;

  while (true) {
    const systemInstruction =
      jsonAttempts > 0
        ? `${baseSystemInstruction}\nReturn valid JSON only.`
        : baseSystemInstruction;

    try {
      rawText = await runTransport({
        model: env.GEMINI_MODEL,
        systemInstruction,
        parts,
      });
    } catch (error) {
      if (isQuotaError(error)) {
        return err(
          'LLM_QUOTA',
          'Our reading service is busy right now. Please try again in a minute.',
        );
      }
      networkAttempts += 1;
      if (networkAttempts <= 1) {
        continue;
      }
      return err(
        'LLM_FAILED',
        'Could not reach the reading service. Please try again.',
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      jsonAttempts += 1;
      if (jsonAttempts <= 1) {
        continue;
      }
      return err(
        'LLM_BAD_OUTPUT',
        'The reading service returned an unexpected format. Please try again.',
      );
    }

    const sanitized = parseAndSanitizeModelOutput(parsedJson);
    if (!sanitized.ok) {
      jsonAttempts += 1;
      if (jsonAttempts <= 1) {
        continue;
      }
      return err(
        'LLM_BAD_OUTPUT',
        'The reading service returned an incomplete response. Please try again.',
      );
    }

    const modelOutput = sanitized.data;
    if (!modelOutput.readable) {
      return err(
        'UNREADABLE_DOCUMENT',
        modelOutput.unreadableReason ||
          'This document could not be read. Please upload a clearer photo or PDF.',
      );
    }

    const verified = verifyQuotes(modelOutput.extractedText, {
      clauses: modelOutput.clauses,
      keyTerms: modelOutput.keyTerms,
      keyDates: modelOutput.keyDates,
    });

    const core: AnalysisCore = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      isSample: false,
      outputLanguage: input.lang,
      docType: modelOutput.docType,
      docTypeConfidence: modelOutput.docTypeConfidence,
      summary: modelOutput.summary,
      extractedText: modelOutput.extractedText,
      extractedTextTruncated: modelOutput.extractedText.length >= 8000,
      facts: modelOutput.facts,
      keyTerms: verified.keyTerms,
      clauses: verified.clauses,
      missing: modelOutput.missing,
      scamSignals: modelOutput.scamSignals,
      questionsToAsk: modelOutput.questionsToAsk,
      negotiationMessage: modelOutput.negotiationMessage,
      keyDates: verified.keyDates,
      glossary: modelOutput.glossary,
    };

    return ok(core);
  }
}

const TRANSLATE_LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  kn: 'Kannada (ಕನ್ನಡ)',
};

function isMatchingTranslatableShape(
  input: TranslatablePayload,
  output: unknown,
): output is TranslatablePayload {
  if (!output || typeof output !== 'object') return false;
  const o = output as Record<string, unknown>;

  if (
    typeof o.summary !== 'string' ||
    typeof o.negotiationMessage !== 'string' ||
    !o.keyTermLabels ||
    typeof o.keyTermLabels !== 'object' ||
    !Array.isArray(o.clauses) ||
    !Array.isArray(o.missing) ||
    !Array.isArray(o.questionsToAsk) ||
    !Array.isArray(o.keyDates) ||
    !Array.isArray(o.glossary)
  ) {
    return false;
  }

  const inputTermKeys = Object.keys(input.keyTermLabels).sort();
  const outTermKeys = Object.keys(
    o.keyTermLabels as Record<string, unknown>,
  ).sort();
  if (
    inputTermKeys.length !== outTermKeys.length ||
    inputTermKeys.some((k, i) => k !== outTermKeys[i])
  ) {
    return false;
  }

  if (
    o.clauses.length !== input.clauses.length ||
    o.missing.length !== input.missing.length ||
    o.questionsToAsk.length !== input.questionsToAsk.length ||
    o.keyDates.length !== input.keyDates.length ||
    o.glossary.length !== input.glossary.length
  ) {
    return false;
  }

  for (let i = 0; i < input.clauses.length; i++) {
    const c = o.clauses[i] as Record<string, unknown>;
    if (!c || c.id !== input.clauses[i].id || typeof c.title !== 'string' || typeof c.plainMeaning !== 'string') {
      return false;
    }
  }

  for (let i = 0; i < input.missing.length; i++) {
    const m = o.missing[i] as Record<string, unknown>;
    if (!m || m.id !== input.missing[i].id || typeof m.label !== 'string' || typeof m.why !== 'string') {
      return false;
    }
  }

  return true;
}

export async function translateResult(
  input: { payload: TranslatablePayload; lang: Lang },
  transport?: GeminiTransport,
): Promise<Result<TranslatablePayload>> {
  if (!transport && !isGeminiConfigured()) {
    return err(
      'NOT_CONFIGURED',
      'Reading is not set up on this server yet.',
    );
  }

  const runTransport = transport ?? createDefaultTransport();
  const basePrompt = `Translate the human-readable string values of the JSON into ${TRANSLATE_LANGUAGE_NAMES[input.lang]}. Keep every id, key and array length unchanged. Keep numbers as numerals and proper names unchanged. Plain words a 15-year-old understands. Return only JSON with the same shape.`;

  let rawText = '';
  let networkAttempts = 0;
  let jsonAttempts = 0;

  while (true) {
    const systemInstruction =
      jsonAttempts > 0 ? `${basePrompt}\nReturn valid JSON only.` : basePrompt;

    try {
      rawText = await runTransport({
        model: env.GEMINI_MODEL,
        systemInstruction,
        parts: [{ text: JSON.stringify(input.payload) }],
      });
    } catch (error) {
      if (isQuotaError(error)) {
        return err(
          'LLM_QUOTA',
          'Our reading service is busy right now. Please try again in a minute.',
        );
      }
      networkAttempts += 1;
      if (networkAttempts <= 1) {
        continue;
      }
      return err(
        'LLM_FAILED',
        'Could not reach the translation service. Please try again.',
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      jsonAttempts += 1;
      if (jsonAttempts <= 1) {
        continue;
      }
      return err(
        'LLM_BAD_OUTPUT',
        'The translation service returned an unexpected format.',
      );
    }

    if (!isMatchingTranslatableShape(input.payload, parsedJson)) {
      jsonAttempts += 1;
      if (jsonAttempts <= 1) {
        continue;
      }
      return err(
        'LLM_BAD_OUTPUT',
        'The translation service returned a mismatched structure.',
      );
    }

    return ok(parsedJson);
  }
}
