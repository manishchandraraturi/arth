import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
import { validateSelectedFiles } from '@/components/landing/UploadBox';
import { Hero } from '@/components/landing/Hero';
import { COPY } from '@/lib/i18n';
import { LANGS } from '@/lib/types';

function makeFakeFile(name: string, type: string, size: number): File {
  return { name, type, size } as File;
}

function collectComponentFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectComponentFiles(fullPath));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('P1b UploadBox file validation', () => {
  it('accepts a valid PDF and valid images up to 6 files and <= 4 MB', () => {
    const pdf = makeFakeFile('lease.pdf', 'application/pdf', 1024 * 500);
    const pdfRes = validateSelectedFiles([pdf], []);
    expect(pdfRes.ok).toBe(true);
    expect(pdfRes.files).toHaveLength(1);
    expect(pdfRes.error).toBeNull();

    const imgs = [
      makeFakeFile('p1.jpg', 'image/jpeg', 200_000),
      makeFakeFile('p2.png', 'image/png', 200_000),
      makeFakeFile('p3.webp', 'image/webp', 200_000),
    ];
    const imgRes = validateSelectedFiles(imgs, []);
    expect(imgRes.ok).toBe(true);
    expect(imgRes.files).toHaveLength(3);
    expect(imgRes.error).toBeNull();
  });

  it('rejects mixed PDF + images, >6 images, and >4 MB total', () => {
    const pdf = makeFakeFile('lease.pdf', 'application/pdf', 100_000);
    const img = makeFakeFile('page.jpg', 'image/jpeg', 100_000);

    const mixed = validateSelectedFiles([img], [pdf]);
    expect(mixed.ok).toBe(false);
    expect(mixed.error).toContain('either 1 PDF or up to 6 images');

    const sixImgs = Array.from({ length: 6 }, (_, i) =>
      makeFakeFile(`p${i}.jpg`, 'image/jpeg', 100_000),
    );
    const sevenImgs = validateSelectedFiles([img], sixImgs);
    expect(sevenImgs.ok).toBe(false);
    expect(sevenImgs.error).toContain('up to 6 images');

    const huge = makeFakeFile('huge.pdf', 'application/pdf', 5 * 1024 * 1024);
    const tooLarge = validateSelectedFiles([huge], []);
    expect(tooLarge.ok).toBe(false);
    expect(tooLarge.error).toContain('4 MB');
  });

  it('NEGATIVE: rejects .exe (application/x-msdownload) with an error message', () => {
    const exe = makeFakeFile('setup.exe', 'application/x-msdownload', 1024);
    const res = validateSelectedFiles([exe], []);
    expect(res.ok).toBe(false);
    expect(res.files).toHaveLength(0);
    expect(res.error).toContain('Unsupported file type');
  });
});

describe('P1b i18n and Landing rendering', () => {
  it('provides non-empty Landing copy for en, hi, and kn', () => {
    for (const lang of LANGS) {
      const c = COPY[lang];
      expect(c.hero.headline.length).toBeGreaterThan(0);
      expect(c.upload.title.length).toBeGreaterThan(0);
      expect(c.howItWorks.steps).toHaveLength(3);
      expect(c.faq.items).toHaveLength(5);
    }
  });

  it('changes visible headline and label strings when rendered in kn vs en', () => {
    const enHtml = renderToStaticMarkup(
      React.createElement(Hero, {
        lang: 'en',
        onLangChange: () => {},
        onFeedbackClick: () => {},
      }),
    );
    const knHtml = renderToStaticMarkup(
      React.createElement(Hero, {
        lang: 'kn',
        onLangChange: () => {},
        onFeedbackClick: () => {},
      }),
    );

    expect(enHtml).toContain('Know what you&#x27;re signing.');
    expect(knHtml).toContain(COPY.kn.hero.headline);
    expect(enHtml).not.toContain(COPY.kn.hero.headline);
  });

  it('contains zero hex colour literals in src/components/', () => {
    const componentsDir = path.resolve(process.cwd(), 'src/components');
    const files = collectComponentFiles(componentsDir);
    const hexRegex = /#[0-9a-fA-F]{3,6}\b/g;

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const matches = content.match(hexRegex);
      expect(matches, `Found hex colour in ${file}: ${matches}`).toBeNull();
    }
  });
});
