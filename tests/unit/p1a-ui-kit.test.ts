import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { LogoMark } from '@/components/layout/LogoMark';
import { GridFrame } from '@/components/layout/GridFrame';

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

describe('P1a UI kit', () => {
  it('renders Button variants and states', () => {
    const linkHtml = renderToStaticMarkup(
      React.createElement(Button, { variant: 'link', children: 'CHOOSE FILE' }),
    );
    expect(linkHtml).toContain('•');
    expect(linkHtml).toContain('CHOOSE FILE');

    const solidHtml = renderToStaticMarkup(
      React.createElement(Button, { variant: 'solid', children: 'Analyse' }),
    );
    expect(solidHtml).toContain('bg-ink');
    expect(solidHtml).toContain('Analyse');

    const ghostHtml = renderToStaticMarkup(
      React.createElement(Button, { variant: 'ghost', children: 'Cancel' }),
    );
    expect(ghostHtml).toContain('border-ink');

    const disabledHtml = renderToStaticMarkup(
      React.createElement(Button, { disabled: true, children: 'Disabled' }),
    );
    expect(disabledHtml).toContain('disabled=""');
    expect(disabledHtml).toContain('opacity-50');

    const loadingHtml = renderToStaticMarkup(
      React.createElement(Button, { loading: true, children: 'Submit' }),
    );
    expect(loadingHtml).toContain('aria-busy="true"');
    expect(loadingHtml).toContain('…');
  });

  it('renders Tag severities with icon + text (never colour alone)', () => {
    const riskHtml = renderToStaticMarkup(
      React.createElement(Tag, { severity: 'risk', children: 'RISK' }),
    );
    expect(riskHtml).toContain('▲');
    expect(riskHtml).toContain('RISK');

    const cautionHtml = renderToStaticMarkup(
      React.createElement(Tag, { severity: 'caution', children: 'CAUTION' }),
    );
    expect(cautionHtml).toContain('◆');
    expect(cautionHtml).toContain('CAUTION');

    const infoHtml = renderToStaticMarkup(
      React.createElement(Tag, { severity: 'info', children: 'INFO' }),
    );
    expect(infoHtml).toContain('●');
    expect(infoHtml).toContain('INFO');
  });

  it('renders LogoMark with CSS variables and static/animated modes', () => {
    const staticHtml = renderToStaticMarkup(
      React.createElement(LogoMark, { animated: false }),
    );
    expect(staticHtml).toContain('var(--ink)');
    expect(staticHtml).toContain('var(--accent-strong)');
    expect(staticHtml).not.toContain('arth-logo-spin');

    const animatedHtml = renderToStaticMarkup(
      React.createElement(LogoMark, { animated: true }),
    );
    expect(animatedHtml).toContain('arth-logo-spin');
  });

  it('renders GridFrame with children and guide lines', () => {
    const gridHtml = renderToStaticMarkup(
      React.createElement(GridFrame, null, React.createElement('div', null, 'Hero')),
    );
    expect(gridHtml).toContain('border-grid-line');
    expect(gridHtml).toContain('Hero');
  });

  it('contains zero hex colour literals in src/components/', () => {
    const componentsDir = path.resolve(process.cwd(), 'src/components');
    const files = collectComponentFiles(componentsDir);
    expect(files.length).toBeGreaterThan(0);

    const hexRegex = /#[0-9a-fA-F]{3,6}\b/g;
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const matches = content.match(hexRegex);
      expect(matches, `Found hex colour in ${file}: ${matches}`).toBeNull();
    }
  });
});
