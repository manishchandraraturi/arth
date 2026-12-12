import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>();
  return {
    ...actual,
    connection: vi.fn().mockResolvedValue(undefined),
  };
});

describe('GET /api/health', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('returns ok:true, booleans, model, version, no-store header, and leaks no secrets when configured', async () => {
    const fakeSecret = 'AIzaSyFakeTestSecretKeyDoNotLeak999';
    vi.stubEnv('GEMINI_API_KEY', fakeSecret);
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    vi.resetModules();

    const { GET } = await import('@/app/api/health/route');
    const response = await GET();
    const rawBody = await response.text();
    const json = JSON.parse(rawBody);

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(json).toEqual({
      ok: true,
      data: {
        ok: true,
        geminiConfigured: true,
        upstashConfigured: false,
        model: 'gemini-3.8-flash',
        version: '0.1.0',
      },
    });
    expect(rawBody).not.toContain(fakeSecret);
  });

  it('returns geminiConfigured:false cleanly when GEMINI_API_KEY is missing or empty', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    vi.resetModules();

    const { GET } = await import('@/app/api/health/route');
    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(json).toEqual({
      ok: true,
      data: {
        ok: true,
        geminiConfigured: false,
        upstashConfigured: false,
        model: 'gemini-3.8-flash',
        version: '0.1.0',
      },
    });
  });
});
