export const DOC_TYPES = [
  'rental_agreement',
  'job_offer',
  'loan_agreement',
  'insurance_policy',
  'terms_conditions',
  'other',
] as const;

export type DocType = (typeof DOC_TYPES)[number];

export const LANGS = ['en', 'hi', 'kn'] as const;
export type Lang = (typeof LANGS)[number];

export const SEVERITIES = ['info', 'caution', 'risk'] as const;
export type Severity = (typeof SEVERITIES)[number];

export const VERDICTS = ['sign', 'negotiate', 'walk_away'] as const;
export type Verdict = (typeof VERDICTS)[number];

export type ExitPenaltyType =
  | 'none'
  | 'fixed_months'
  | 'remaining_rent'
  | 'unclear';

export type LoanRateType = 'fixed' | 'floating' | 'unclear';

export type BillingCycle =
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'yearly'
  | 'one_time'
  | 'unclear';

export interface Facts {
  // rental
  monthlyRent: number | null;
  securityDeposit: number | null;
  agreementMonths: number | null;
  lockInMonths: number | null;
  noticeDays: number | null;
  annualHikePercent: number | null;
  exitPenaltyType: ExitPenaltyType | null;
  exitPenaltyMonths: number | null;
  depositRefundDays: number | null;
  startDate: string | null;

  // job
  ctcAnnual: number | null;
  fixedAnnual: number | null;
  variableAnnual: number | null;
  noticePeriodDays: number | null;
  bondMonths: number | null;
  bondPenaltyAmount: number | null;
  probationMonths: number | null;
  feeAskedFromCandidate: boolean | null;
  joiningDate: string | null;

  // loan
  principal: number | null;
  annualRatePercent: number | null;
  tenureMonths: number | null;
  processingFeePercent: number | null;
  prepaymentPenaltyPercent: number | null;
  rateType: LoanRateType | null;
  latePenaltyPercentPerMonth: number | null;
  insuranceBundled: boolean | null;

  // insurance
  sumInsured: number | null;
  premiumAnnual: number | null;
  coPayPercent: number | null;
  waitingPeriodMonthsPED: number | null;
  roomRentCapPerDay: number | null;
  hasSubLimits: boolean | null;

  // terms_conditions
  price: number | null;
  billingCycle: BillingCycle | null;
  autoRenew: boolean | null;
  sharesDataWithThirdParties: boolean | null;
  priceChangeWithoutNotice: boolean | null;
  refundAllowed: boolean | null;
}

export const ALLOWED_TAGS_BY_DOC_TYPE: Record<DocType, readonly string[]> = {
  rental_agreement: [
    'entry_without_notice',
    'unilateral_deductions',
    'landlord_can_terminate_anytime',
    'tenant_pays_structural_repairs',
    'rent_hike_uncapped',
  ],
  job_offer: [
    'unpaid_notice',
    'bond_clawback',
    'non_compete_broad',
    'variable_pay_discretionary',
    'unilateral_role_change',
  ],
  loan_agreement: [
    'hidden_fees',
    'floating_rate_reset',
    'forced_insurance_bundle',
    'harsh_default_terms',
    'foreclosure_charge',
  ],
  insurance_policy: [
    'broad_exclusions',
    'room_rent_cap',
    'copay_clause',
    'claim_rejection_broad',
    'ped_long_wait',
  ],
  terms_conditions: [
    'auto_renew_trap',
    'hard_to_cancel',
    'broad_data_sharing',
    'unilateral_change',
    'forced_arbitration',
  ],
  other: [],
};

export const ALLOWED_MISSING_IDS_BY_DOC_TYPE: Record<
  DocType,
  readonly string[]
> = {
  rental_agreement: [
    'deposit_refund_timeline',
    'deduction_itemisation',
    'repair_responsibility',
    'notice_for_entry',
    'maintenance_charges_defined',
  ],
  job_offer: [
    'ctc_breakdown',
    'notice_pay_terms',
    'bond_exit_terms',
    'probation_terms',
    'role_and_location',
  ],
  loan_agreement: [
    'total_cost_disclosure',
    'prepayment_terms',
    'rate_reset_terms',
    'grievance_contact',
    'late_fee_terms',
  ],
  insurance_policy: [
    'exclusions_list',
    'claim_process',
    'waiting_period_terms',
    'renewal_terms',
    'network_hospitals',
  ],
  terms_conditions: [
    'cancellation_process',
    'refund_terms',
    'data_retention',
    'price_change_notice',
    'grievance_contact',
  ],
  other: [],
};

export const FACT_FIELDS_BY_DOC_TYPE: Record<
  DocType,
  readonly (keyof Facts)[]
> = {
  rental_agreement: [
    'monthlyRent',
    'securityDeposit',
    'agreementMonths',
    'lockInMonths',
    'noticeDays',
    'annualHikePercent',
    'exitPenaltyType',
    'exitPenaltyMonths',
    'depositRefundDays',
    'startDate',
  ],
  job_offer: [
    'ctcAnnual',
    'fixedAnnual',
    'variableAnnual',
    'noticePeriodDays',
    'bondMonths',
    'bondPenaltyAmount',
    'probationMonths',
    'feeAskedFromCandidate',
    'joiningDate',
  ],
  loan_agreement: [
    'principal',
    'annualRatePercent',
    'tenureMonths',
    'processingFeePercent',
    'prepaymentPenaltyPercent',
    'rateType',
    'latePenaltyPercentPerMonth',
    'insuranceBundled',
  ],
  insurance_policy: [
    'sumInsured',
    'premiumAnnual',
    'coPayPercent',
    'waitingPeriodMonthsPED',
    'roomRentCapPerDay',
    'hasSubLimits',
  ],
  terms_conditions: [
    'price',
    'billingCycle',
    'autoRenew',
    'sharesDataWithThirdParties',
    'priceChangeWithoutNotice',
    'refundAllowed',
  ],
  other: [],
};

export const SCAM_SIGNALS = [
  'asks_payment',
  'free_email_sender',
  'no_company_details',
  'pressure_to_accept',
  'whatsapp_only_contact',
] as const;

export type ScamSignal = (typeof SCAM_SIGNALS)[number];

export interface KeyTerm {
  key: string;
  label: string;
  value: string;
  sourceQuote: string | null;
}

export interface Clause {
  id: string;
  title: string;
  quote: string;
  plainMeaning: string;
  severity: Severity;
  tag: string | null;
  quoteVerified: boolean;
}

export interface MissingItem {
  id: string;
  label: string;
  why: string;
}

export interface KeyDate {
  label: string;
  isoDate: string | null;
  rule: string;
  sourceQuote: string | null;
}

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export interface RuleHit {
  ruleId: string;
  severity: Severity;
  weight: number;
  params: Record<string, string | number>;
}

export type CalculatorKind = 'rental_exit' | 'loan' | 'job' | 'subscription';

export interface CalculatorResult {
  kind: CalculatorKind;
  inputs: Record<string, number | string | null>;
  outputs: Record<string, number | null | number[]>;
  notes: string[];
}

export interface AnalysisCore {
  id: string;
  createdAt: string;
  isSample: boolean;
  outputLanguage: Lang;
  docType: DocType;
  docTypeConfidence: number;
  summary: string;
  extractedText: string;
  extractedTextTruncated: boolean;
  facts: Facts;
  keyTerms: KeyTerm[];
  clauses: Clause[];
  missing: MissingItem[];
  scamSignals: string[];
  questionsToAsk: string[];
  negotiationMessage: string;
  keyDates: KeyDate[];
  glossary: GlossaryItem[];
}

export type AnalysisResult = AnalysisCore & {
  rules: {
    hits: RuleHit[];
    score: number;
    verdict: Verdict;
  };
  calculators: CalculatorResult[];
  disclaimer: string;
};

export interface TranslatablePayload {
  summary: string;
  keyTermLabels: Record<string, string>;
  clauses: { id: string; title: string; plainMeaning: string }[];
  missing: { id: string; label: string; why: string }[];
  questionsToAsk: string[];
  negotiationMessage: string;
  keyDates: { label: string; rule: string }[];
  glossary: { term: string; meaning: string }[];
}
