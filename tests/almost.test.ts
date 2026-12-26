// Ein offener Auftrag zeigt nie denselben Stand wie sein Ziel.
import { expect, it, vi } from 'vitest';
import { initI18n, setLang } from '../src/ui/i18n';
import { almost } from '../src/ui/windows';

vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));

it('zeigt knapp verfehlte Ziele genauer', () => {
  initI18n(); setLang('de');
  const fmt = (v: number) => v.toLocaleString('de-DE', { maximumFractionDigits: 1 });
  expect(almost(1.06, 1.1, fmt)).toBe('1,06');
  expect(almost(1.0999, 1.1, fmt)).toBe('1,09');
  expect(almost(0.8, 1.1, fmt)).toBe('0,8');
  expect(almost(1.1, 1.1, fmt)).toBe('1,1');
});
