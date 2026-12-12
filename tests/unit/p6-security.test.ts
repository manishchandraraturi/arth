import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import { COPY } from '@/lib/i18n';

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

describe('P6b security checks', () => {
  it('configures required security headers in next.config.ts', async () => {
    expect(typeof nextConfig.headers).toBe('function');
    const rules = await nextConfig.headers!();
    expect(rules).toHaveLength(1);
    const headerKeys = rules[0].headers.map((h) => h.key);
    expect(headerKeys).toContain('X-Content-Type-Options');
    expect(headerKeys).toContain('X-Frame-Options');
    expect(headerKeys).toContain('Referrer-Policy');
    expect(headerKeys).toContain('Permissions-Policy');
    expect(headerKeys).toContain('Content-Security-Policy');
  });

  it('privacy copy contains honest statements and zero forbidden claims', () => {
    const privacyText = COPY.en.privacy.sections
      .map((s) => `${s.heading} ${s.body}`)
      .join(' ');
    expect(privacyText).toContain("Google's Gemini API");
    expect(privacyText).toContain('free API tier');
    expect(privacyText).toContain('Please do not upload ID pages');

    const lower = privacyText.toLowerCase();
    expect(lower).not.toContain('never leaves your device');
    expect(lower).not.toContain('100% private');
    expect(lower).not.toContain('fully offline');
  });

  it('reads process.env ONLY in src/lib/env.ts within src/', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = walkFiles(srcDir);
    const envPath = path.resolve(srcDir, 'lib/env.ts');

    for (const file of files) {
      if (path.resolve(file) === envPath) continue;
      const content = fs.readFileSync(file, 'utf8');
      expect(
        content.includes('process.env'),
        `Unexpected process.env in ${file}`,
      ).toBe(false);
    }
  });

  it('imports @google/genai ONLY in src/lib/llm/gemini.ts within src/', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = walkFiles(srcDir);
    const geminiPath = path.resolve(srcDir, 'lib/llm/gemini.ts');

    for (const file of files) {
      if (path.resolve(file) === geminiPath) continue;
      const content = fs.readFileSync(file, 'utf8');
      expect(
        content.includes('@google/genai'),
        `Unexpected @google/genai import in ${file}`,
      ).toBe(false);
    }
  });
});
