import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { cardTopic } from '../src/ui/help';

it('jede Karte aus der Warteschlange hat einen Hilfeknopf', () => {
  const src = readFileSync('src/main.ts', 'utf8'), at = src.indexOf('add(cogOpen(s)');
  const queue = src.slice(src.lastIndexOf('\nfunction ', at), src.indexOf('\n}', at));
  const play = /\nconst PLAY[^=]*=([\s\S]*?)\n?\};/.exec(src)![1];
  const plays = new Set([...play.matchAll(/\b([a-zA-Z]+):/g)].map((m) => m[1]));
  const ids = new Set([...queue.matchAll(/\badd\([^\n]*?['`]([a-zA-Z]+)(?=[:'`$])/g)].map((m) => m[1]));
  expect(ids.size).toBeGreaterThan(100);
  expect([...ids].filter((id) => cardTopic(id, plays.has(id)) < 0)).toEqual([]);
});
it('negative Zahlen bekommen ein echtes Minuszeichen', async () => {
  const { initI18n, setLang, t } = await import('../src/ui/i18n');
  initI18n(); setLang('de');
  expect(t('stm_rule', { v: '9,3', n: -2 })).toContain('(−2)');
});
