// Stellvertreter: Reiche Mächte bezahlen fremde Kriege; im Krieg des Spielers hat jede Antwort ihre Wirkung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, PROXY_AGE, PROXY_EVERY, PROXY_PAYS, PROXY_VOW, proxyCost, proxyOpen, relation, saveGame, type ProxyAct } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { proxyFx, proxyStep } from '../src/sim/proxy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(like: number, enemy = 'CZE') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), foe = id(enemy), by = id('CH1'), n = s.countries.length;
  s.alliances = []; s.guarantees = []; s.truces = [];
  for (const c of s.countries) c.treasury = 50;
  s.countries[p].treasury = 500; s.countries[by].treasury = 9000;
  const set = (a: number, b: number, v: number) => { s.relations[a * n + b] = s.relations[b * n + a] = v; };
  set(by, foe, like); set(by, p, -like);
  s.day = 1000;
  openWar(s, p, foe);
  s.day += PROXY_AGE; s.events = [];
  proxyStep(s);
  return { s, p, foe, by, set };
}
const play = (s: ReturnType<typeof start>['s'], days: number) => { let paid = 0; for (let d = 0; d < days; d++) { s.day++; s.events = []; proxyStep(s); paid += s.events.filter((e) => e.type === 'proxy' && e.how === 'pay').length; } return paid; };
it('Eine Großmacht bezahlt den Gegner in Raten', () => {
  const { s, foe, by } = start(40);
  expect(s.proxy).toMatchObject({ foe, by, side: 'foe' });
  expect(proxyOpen(s)).toBe(true);
  expect(loadGame(saveGame(s)).proxy).toEqual(s.proxy);
  const gold = s.countries[foe].treasury;
  expect(play(s, PROXY_EVERY * (PROXY_PAYS + 3))).toBe(PROXY_PAYS);
  expect(s.countries[foe].treasury).toBeGreaterThan(gold);
});
const act = (like: number, a: ProxyAct) => { const g = start(like, like < 0 ? 'DEU' : 'CZE'); expect(applyCommand(g.s, g.p, { t: 'proxy', act: a })).toBe(true); expect(proxyOpen(g.s)).toBe(false); return g; };
it('Abfangen stoppt das Gold, ein gebrochenes Versprechen bringt es zurück', () => {
  const g = start(40), cost = proxyCost(g.s);
  applyCommand(g.s, g.p, { t: 'proxy', act: 'cut' });
  expect(g.s.countries[g.p].treasury).toBeCloseTo(500 - cost);
  expect(play(g.s, 200)).toBe(0);
  const v = act(40, 'vow'), r = relation(v.s, v.by, v.p);
  expect(play(v.s, PROXY_VOW - 1)).toBe(0);
  expect(play(v.s, 40)).toBeGreaterThan(0);
  expect(relation(v.s, v.by, v.p)).toBeLessThan(r);
});
it('Gegengold kommt von einer anderen reichen Macht', () => {
  const g = start(40), us = g.s.countries.findIndex((c) => c.tag === 'US1');
  expect(applyCommand(g.s, g.p, { t: 'proxy', act: 'counter' })).toBe(false);
  g.s.countries[us].treasury = 9000; g.set(us, g.by, -40); g.set(us, g.p, 30);
  const gold = g.s.countries[g.p].treasury;
  expect(applyCommand(g.s, g.p, { t: 'proxy', act: 'counter' })).toBe(true);
  expect(g.s.countries[g.p].treasury).toBeGreaterThan(gold);
});
it('Wer beliebter ist, bekommt selbst Hilfe: Gold oder Waffen', () => {
  const g = act(-40, 'take');
  expect(play(g.s, 200)).toBe(PROXY_PAYS);
  const a = act(-40, 'arms');
  expect(play(a.s, 60)).toBe(0);
  expect(proxyFx(a.s)?.dmg).toBeGreaterThan(0);
  expect(applyCommand(a.s, a.p, { t: 'proxy', act: 'cut' })).toBe(false);
});
