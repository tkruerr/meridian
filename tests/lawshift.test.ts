// Steuern, Wehrform und Kurs: Die Zeile „Gegenüber jetzt“ nennt, was nach dem Wechsel wirklich anders ist.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { COURSES, createGame, DRAFT, lawShift, TAX, tick } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it.each(['DEU', 'BRA', 'POL'])('Die Zahlen stimmen in %s', (tag) => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), k = s.countries[p];
  for (let i = 0; i < 60; i++) tick(s);
  const look = () => { refreshMods(s); updateStats(s); return { net: s.stats[p].income - s.stats[p].upkeep, men: s.stats[p].manpowerCap }; };
  const near = (is: number, says: number, tol: number) => expect(Math.abs(is - says), `${is} statt ${says}`).toBeLessThan(Math.max(tol, Math.abs(is) * 0.15));
  k.tax = 0; k.draft = 0; k.course = 'balance';
  const was = look();
  const cases = [() => (k.tax = 1), () => (k.tax = -1), () => (k.draft = 1), () => (k.draft = -1), () => (k.course = 'military'), () => (k.course = 'trade'), () => (k.course = 'welfare')];
  const to = [TAX['1'], TAX['-1'], DRAFT['1'], DRAFT['-1'], COURSES.military, COURSES.trade, COURSES.welfare];
  cases.forEach((set, i) => {
    const x = lawShift(s, p, {}, to[i]);
    set(); const now = look();
    near(now.net - was.net, x.gold, 0.005); near(now.men - was.men, x.men, 50);
    k.tax = 0; k.draft = 0; k.course = 'balance'; look();
  });
});
it('Dieselbe Wahl ändert nichts', () => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')); tick(s);
  expect(lawShift(s, p, TAX['1'], TAX['1'])).toEqual({ gold: 0, men: 0, stab: 0 });
});
