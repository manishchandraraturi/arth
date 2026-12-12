import { z } from 'zod';

const optionalTrimmedString = z
  .string()
  .trim()
  .optional()
  .transform((v) => v ?? '');

const positiveIntWithDefault = (defaultValue: number, name: string) =>
  z.preprocess(
    (v) => (v === undefined || v === '' ? undefined : v),
    z.coerce
      .number({ message: `${name} must be a valid number` })
      .int({ message: `${name} must be an integer` })
      .positive({ message: `${name} must be greater than 0` })
      .default(defaultValue),
  );

const positiveNumberWithDefault = (defaultValue: number, name: string) =>
  z.preprocess(
    (v) => (v === undefined || v === '' ? undefined : v),
    z.coerce
      .number({ message: `${name} must be a valid number` })
      .positive({ message: `${name} must be greater than 0` })
      .default(defaultValue),
  );

export const envSchema = z.object({
  GEMINI_API_KEY: optionalTrimmedString,
  GEMINI_MODEL: z
    .string()
    .trim()
    .min(1)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : 'gemini-3.8-flash')),
  DAILY_ANALYSIS_CAP: positiveIntWithDefault(18, 'DAILY_ANALYSIS_CAP'),
  PER_IP_HOURLY_CAP: positiveIntWithDefault(6, 'PER_IP_HOURLY_CAP'),
  MAX_UPLOAD_MB: positiveNumberWithDefault(4, 'MAX_UPLOAD_MB'),
  UPSTASH_REDIS_REST_URL: optionalTrimmedString.refine(
    (v) => v === '' || /^https?:\/\/.+/.test(v),
    { message: 'UPSTASH_REDIS_REST_URL must be a valid http(s) URL' },
  ),
  UPSTASH_REDIS_REST_TOKEN: optionalTrimmedString,
  NEXT_PUBLIC_APP_URL: z.preprocess(
    (v) => (v === undefined || v === '' ? undefined : v),
    z
      .string()
      .trim()
      .url({ message: 'NEXT_PUBLIC_APP_URL must be a valid URL' })
      .default('http://localhost:3000'),
  ),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(
  raw: Record<string, string | undefined>,
): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}

export const env: Env = parseEnv(process.env);

export function isGeminiConfigured(): boolean {
  return env.GEMINI_API_KEY.length > 0;
}

export function isUpstashConfigured(): boolean {
  return (
    env.UPSTASH_REDIS_REST_URL.length > 0 &&
    env.UPSTASH_REDIS_REST_TOKEN.length > 0
  );
}
