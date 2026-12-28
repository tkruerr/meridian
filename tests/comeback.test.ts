// Rückblick nach dem Laden: nur für laufende Partien, mit Krieg oder Frieden und der Forschung.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, startSaga } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { backLines, worthBack } from '../src/ui/comeback';
import { sagaRecap } from '../src/ui/saga';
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

it('In der Kampagne erzählt der Rückblick Kapitel, Aufgabe und die letzten Wendungen', () => {
  initI18n(); setLang('de');
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), c = { s, name: (i: number) => s.countries[i].tag, fmt: String } as unknown as WinCtx;
  expect(sagaRecap(c)).toBeUndefined();
  startSaga(s, 'DEU'); const x = s.saga!; s.day = 400; x.ch = 2; delete x.open; delete x.due;
  x.log = [{ id: 'start', opt: 2, day: 5 }, { id: 'order', opt: 0, day: 200 }, { id: 'heir', opt: 0, day: 210 }, { id: 'arms', opt: 1, day: 390 }];
  const r = sagaRecap(c)!; expect(r.now).toMatch(/^Kapitel 2: Der Marschall\. /);
  expect(r.past.map((l) => [l.day, l.cls])).toEqual([[390, 'bad'], [210, ''], [200, 'good']]); expect(r.past.map((l) => l.text).join()).not.toMatch(/sg_|\{\{/);
  x.open = true; expect(sagaRecap(c)!.now).toContain('Entscheidung');
  x.end = 'peace'; expect(sagaRecap(c)).toBeUndefined();
});
