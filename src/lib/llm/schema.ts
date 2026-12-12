import { z } from 'zod';
import {
  ALLOWED_MISSING_IDS_BY_DOC_TYPE,
  ALLOWED_TAGS_BY_DOC_TYPE,
  DOC_TYPES,
  SEVERITIES,
  type Facts,
} from '@/lib/types';

export const FactsSchema: z.ZodType<Facts> = z.object({
  // rental
  monthlyRent: z.number().nullable(),
  securityDeposit: z.number().nullable(),
  agreementMonths: z.number().nullable(),
  lockInMonths: z.number().nullable(),
  noticeDays: z.number().nullable(),
  annualHikePercent: z.number().nullable(),
  exitPenaltyType: z
    .enum(['none', 'fixed_months', 'remaining_rent', 'unclear'])
    .nullable(),
  exitPenaltyMonths: z.number().nullable(),
  depositRefundDays: z.number().nullable(),
  startDate: z.string().nullable(),

  // job
  ctcAnnual: z.number().nullable(),
  fixedAnnual: z.number().nullable(),
  variableAnnual: z.number().nullable(),
  noticePeriodDays: z.number().nullable(),
  bondMonths: z.number().nullable(),
  bondPenaltyAmount: z.number().nullable(),
  probationMonths: z.number().nullable(),
  feeAskedFromCandidate: z.boolean().nullable(),
  joiningDate: z.string().nullable(),

  // loan
  principal: z.number().nullable(),
  annualRatePercent: z.number().nullable(),
  tenureMonths: z.number().nullable(),
  processingFeePercent: z.number().nullable(),
  prepaymentPenaltyPercent: z.number().nullable(),
  rateType: z.enum(['fixed', 'floating', 'unclear']).nullable(),
  latePenaltyPercentPerMonth: z.number().nullable(),
  insuranceBundled: z.boolean().nullable(),

  // insurance
  sumInsured: z.number().nullable(),
  premiumAnnual: z.number().nullable(),
  coPayPercent: z.number().nullable(),
  waitingPeriodMonthsPED: z.number().nullable(),
  roomRentCapPerDay: z.number().nullable(),
  hasSubLimits: z.boolean().nullable(),

  // terms_conditions
  price: z.number().nullable(),
  billingCycle: z
    .enum(['weekly', 'monthly', 'quarterly', 'yearly', 'one_time', 'unclear'])
    .nullable(),
  autoRenew: z.boolean().nullable(),
  sharesDataWithThirdParties: z.boolean().nullable(),
  priceChangeWithoutNotice: z.boolean().nullable(),
  refundAllowed: z.boolean().nullable(),
});

export const ModelOutputSchema = z
  .object({
    readable: z.boolean(),
    unreadableReason: z.string().nullable(),
    docType: z.enum(DOC_TYPES),
    docTypeConfidence: z.number().min(0).max(1),
    summary: z.string().max(900),
    extractedText: z.string().max(8000),
    facts: FactsSchema,
    keyTerms: z.array(
      z.object({
        key: z.string(),
        label: z.string(),
        value: z.string(),
        sourceQuote: z.string().nullable(),
      }),
    ),
    clauses: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          quote: z.string(),
          plainMeaning: z.string(),
          severity: z.enum(SEVERITIES),
          tag: z.string().nullable(),
        }),
      )
      .max(15),
    missing: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        why: z.string(),
      }),
    ),
    scamSignals: z.array(z.string()),
    questionsToAsk: z.array(z.string()).max(5),
    negotiationMessage: z.string(),
    keyDates: z.array(
      z.object({
        label: z.string(),
        isoDate: z.string().nullable(),
        rule: z.string(),
        sourceQuote: z.string().nullable(),
      }),
    ),
    glossary: z
      .array(
        z.object({
          term: z.string(),
          meaning: z.string(),
        }),
      )
      .max(6),
  })
  .superRefine((val, ctx) => {
    if (val.readable && val.questionsToAsk.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        minimum: 3,
        origin: 'array',
        path: ['questionsToAsk'],
        message: 'questionsToAsk must contain 3 to 5 items when readable=true',
      });
    }
  });

export type ModelOutput = z.infer<typeof ModelOutputSchema>;

export interface SanitizedModelResult {
  ok: true;
  data: ModelOutput;
  droppedTags: number;
  droppedMissingIds: number;
}

export interface SanitizedModelError {
  ok: false;
  error: string;
}

export function parseAndSanitizeModelOutput(
  raw: unknown,
): SanitizedModelResult | SanitizedModelError {
  const parsed = ModelOutputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues
        .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
        .join('; '),
    };
  }

  const data = parsed.data;
  const allowedTags = new Set(ALLOWED_TAGS_BY_DOC_TYPE[data.docType]);
  const allowedMissing = new Set(ALLOWED_MISSING_IDS_BY_DOC_TYPE[data.docType]);

  let droppedTags = 0;
  const sanitizedClauses = data.clauses.map((clause) => {
    if (clause.tag !== null && !allowedTags.has(clause.tag)) {
      droppedTags += 1;
      return { ...clause, tag: null };
    }
    return clause;
  });

  let droppedMissingIds = 0;
  const sanitizedMissing = data.missing.filter((item) => {
    if (!allowedMissing.has(item.id)) {
      droppedMissingIds += 1;
      return false;
    }
    return true;
  });

  return {
    ok: true,
    data: {
      ...data,
      clauses: sanitizedClauses,
      missing: sanitizedMissing,
    },
    droppedTags,
    droppedMissingIds,
  };
}

export const MODEL_OUTPUT_JSON_SCHEMA = {
  type: 'object',
  required: [
    'readable',
    'unreadableReason',
    'docType',
    'docTypeConfidence',
    'summary',
    'extractedText',
    'facts',
    'keyTerms',
    'clauses',
    'missing',
    'scamSignals',
    'questionsToAsk',
    'negotiationMessage',
    'keyDates',
    'glossary',
  ],
  properties: {
    readable: { type: 'boolean' },
    unreadableReason: { type: ['string', 'null'] },
    docType: { type: 'string', enum: [...DOC_TYPES] },
    docTypeConfidence: { type: 'number' },
    summary: { type: 'string' },
    extractedText: { type: 'string' },
    facts: { type: 'object' },
    keyTerms: {
      type: 'array',
      items: {
        type: 'object',
        required: ['key', 'label', 'value', 'sourceQuote'],
        properties: {
          key: { type: 'string' },
          label: { type: 'string' },
          value: { type: 'string' },
          sourceQuote: { type: ['string', 'null'] },
        },
      },
    },
    clauses: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'quote', 'plainMeaning', 'severity', 'tag'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          quote: { type: 'string' },
          plainMeaning: { type: 'string' },
          severity: { type: 'string', enum: [...SEVERITIES] },
          tag: { type: ['string', 'null'] },
        },
      },
    },
    missing: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'label', 'why'],
        properties: {
          id: { type: 'string' },
          label: { type: 'string' },
          why: { type: 'string' },
        },
      },
    },
    scamSignals: { type: 'array', items: { type: 'string' } },
    questionsToAsk: { type: 'array', items: { type: 'string' } },
    negotiationMessage: { type: 'string' },
    keyDates: {
      type: 'array',
      items: {
        type: 'object',
        required: ['label', 'isoDate', 'rule', 'sourceQuote'],
        properties: {
          label: { type: 'string' },
          isoDate: { type: ['string', 'null'] },
          rule: { type: 'string' },
          sourceQuote: { type: ['string', 'null'] },
        },
      },
    },
    glossary: {
      type: 'array',
      items: {
        type: 'object',
        required: ['term', 'meaning'],
        properties: {
          term: { type: 'string' },
          meaning: { type: 'string' },
        },
      },
    },
  },
} as const;
