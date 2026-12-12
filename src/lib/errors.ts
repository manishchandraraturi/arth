export type ErrorCode =
  | 'INVALID_FILE'
  | 'INVALID_INPUT'
  | 'FILE_TOO_LARGE'
  | 'UNREADABLE_DOCUMENT'
  | 'RATE_LIMITED'
  | 'DAILY_CAP'
  | 'LLM_QUOTA'
  | 'LLM_FAILED'
  | 'LLM_BAD_OUTPUT'
  | 'NOT_CONFIGURED'
  | 'INTERNAL';

export type Ok<T> = { ok: true; data: T };

export type Err = {
  ok: false;
  error: {
    code: ErrorCode;
    message: string;
  };
};

export type Result<T> = Ok<T> | Err;

export const ERROR_HTTP_STATUS: Record<ErrorCode, number> = {
  INVALID_FILE: 400,
  INVALID_INPUT: 400,
  FILE_TOO_LARGE: 413,
  UNREADABLE_DOCUMENT: 422,
  RATE_LIMITED: 429,
  DAILY_CAP: 429,
  LLM_QUOTA: 429,
  LLM_FAILED: 502,
  LLM_BAD_OUTPUT: 502,
  NOT_CONFIGURED: 503,
  INTERNAL: 500,
};

export function ok<T>(data: T): Ok<T> {
  return { ok: true, data };
}

export function err(code: ErrorCode, message: string): Err {
  return { ok: false, error: { code, message } };
}
