import { beforeAll, expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import type { GameState } from '../src/sim';
import { goalText } from '../src/ui/goal';
import { initI18n, setLang } from '../src/ui/i18n';

beforeAll(() => { initI18n(); setLang('de'); });
const game = (over: object, victory: object) => ({ player: 0, day: 100, result: null, prosperityDays: 0, countries: [{ id: 0, alive: true, wonders: ['a'] }], settings: { victory }, ...over }) as unknown as GameState;
const fmt = (v: number) => String(Math.round(v * 10) / 10);

it('nennt Ziel, Stand und Anteil des Weges', () => {
  const g = goalText(game({ prosperityDays: 730 }, { type: 'prosperity' }), fmt)!;
  expect(g.label).toBe('Wohlstand');
  expect(g.value).toBe('2 von 10 Jahren');
  expect(g.part).toBeCloseTo(0.2);
  expect(g.about).toContain('10 Jahre');
  expect(goalText(game({}, { type: 'wonders' }), fmt)!.part).toBeCloseTo(1 / 3);
});
it('ohne Ziel gibt es keinen Stand, nach dem Ende steht das Ergebnis da', () => {
  expect(goalText(game({}, { type: 'endless' }), fmt)).toBeNull();
  expect(goalText(game({ result: { won: true, goal: 'wonders', day: 9 } }, { type: 'wonders' }), fmt)!.value).toBe('Sieg!');
});
