// Rückblick nach dem Laden: nur für laufende Partien, mit Krieg oder Frieden und der Forschung.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { backLines, worthBack } from '../src/ui/comeback';
import { initI18n, setLang } from '../src/ui/i18n';
import type { WinCtx } from '../src/ui/windows';

vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' })); // Flaggen brauchen einen Browser
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));

it('Zeigt Krieg, Forschung und nur dann etwas, wenn es etwas zu erzählen gibt', () => {
  initI18n(); setLang('de');
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU'));
  const c = { s, name: (i: number) => s.countries[i].tag, fmt: String } as unknown as WinCtx, text = () => backLines(c).map((x) => x.text).join('|');
  expect(worthBack(s)).toBe(false);
  s.day = 100;
  expect(worthBack(s)).toBe(true);
  s.countries[p].research = undefined;
  expect(text()).toBe('Dein Land lebt in Frieden.|Gerade wird nichts erforscht.');
  openWar(s, id('POL'), p);
  expect(text()).toContain('POL');
  s.player = -1;
  expect(worthBack(s)).toBe(false);
});
