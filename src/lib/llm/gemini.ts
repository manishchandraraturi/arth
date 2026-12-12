import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from '@/lib/env';
import { err, ok, type Result } from '@/lib/errors';
import type { AnalysisCore, DocType, Lang } from '@/lib/types';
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
