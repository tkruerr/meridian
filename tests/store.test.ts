// Vorratslager: füllt sich aus dem Überschuss, springt bei Mangel ein, kauft und verkauft zum Weltmarktpreis.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, fillCost, loadGame, resPrice, saveGame, sellGain, shortages, STORE_ROOM, storeBlock, storeCounsel, storeHas, storeLeft, storeUse, surplus, tick, type GameState } from '../src/sim';
import { STORE_WAIT, storeStep } from '../src/sim/store';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Ein Land, dem `lack` Einheiten Eisen fehlen (negativ: so viele sind übrig). */
function start(lack = 0): { s: GameState; p: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.countries[p].treasury = 1e4;
  tick(s);
  const cap = s.countries[p].capital, own = s.armies.find((a) => a.owner === p)!;
  s.deposits = s.deposits!.filter(([r, c]) => r !== 2 || s.owner[c] !== p);
  for (let i = 0; i < -lack; i++) s.deposits.push([2, cap]);
  for (let i = 0; i < 3 * lack; i++) s.armies.push({ ...own, id: 90000 + i, kind: 'tank', path: [] });
  updateStats(s);
  return { s, p };
}
const day = (s: GameState, n = 1) => { for (let i = 0; i < n; i++) { s.day++; storeStep(s); updateStats(s); } };

it('Der Überschuss füllt das Lager bis zum Rand', () => {
  const { s, p } = start(-4);
  expect(storeBlock(s, 'fill', 2)).toBe('none');
  expect(applyCommand(s, p, { t: 'store', act: 'build' })).toBe(true);
  const over = surplus(s, p, 2);
  expect(over).toBeGreaterThan(0);
  day(s); expect(storeHas(s, 2)).toBe(over);
  day(s, 100); expect(storeHas(s, 2)).toBe(STORE_ROOM[1]);
});
it('Bei Mangel springt es ein, warnt und ist irgendwann leer', () => {
  const { s, p } = start(2);
  const miss = -surplus(s, p, 2);
  expect(miss).toBeGreaterThan(0);
  applyCommand(s, p, { t: 'store', act: 'build' });
  expect(applyCommand(s, p, { t: 'store', act: 'fill', r: 2 })).toBe(true);
  expect(storeUse(s, 2)).toBe(miss);
  expect(surplus(s, p, 2)).toBe(0);
  expect(shortages(s, p)).not.toContain(2);
  expect(storeBlock(s, 'sell', 2)).toBe('use');
  updateStats(s); updateStats(s);
  expect(storeHas(s, 2)).toBe(STORE_ROOM[1]); // nur der Tag zählt, nicht jede Neuberechnung
  const left = storeLeft(s, 2); s.events = [];
  day(s, Math.ceil(left));
  expect(s.events.filter((e) => e.type === 'store').map((e) => (e as { how: string }).how)).toEqual(['low', 'empty']);
  expect(storeHas(s, 2)).toBe(0);
  expect(surplus(s, p, 2)).toBe(-miss);
});
it('Kaufen und Verkaufen zum Tagespreis, danach eine Pause', () => {
  const { s, p } = start(-1), k = s.countries[p];
  s.market = { p: [1, 1, 0.5, 1], h: [[], [], [], []], told: [0, 0, 0, 0] };
  applyCommand(s, p, { t: 'store', act: 'build' });
  const cost = fillCost(s, 2), gold = k.treasury;
  expect(cost).toBeCloseTo(STORE_ROOM[1] * resPrice(s, 2));
  applyCommand(s, p, { t: 'store', act: 'fill', r: 2 });
  expect(k.treasury).toBeCloseTo(gold - cost);
  s.market.p[2] = 2;
  expect(applyCommand(s, p, { t: 'store', act: 'sell', r: 2 })).toBe(false);
  s.day += STORE_WAIT;
  const gain = sellGain(s, 2);
  expect(gain).toBeGreaterThan(cost);
  expect(applyCommand(s, p, { t: 'store', act: 'sell', r: 2 })).toBe(true);
  expect(k.treasury).toBeCloseTo(gold - cost + gain);
  expect(s.market.p[2]).toBeLessThan(2); // ein großer Verkauf drückt den Preis
  expect(storeBlock(s, 'sell', 2)).toBe('empty');
});
it('Das Lager übersteht Speichern und Laden', () => {
  const { s, p } = start(1);
  applyCommand(s, p, { t: 'store', act: 'build' }); applyCommand(s, p, { t: 'store', act: 'fill', r: 2 });
  const back = loadGame(saveGame(s));
  expect(back.store).toEqual(s.store);
  expect(back.stats[p].rel).toEqual(s.stats[p].rel);
});
it('Der Rat: teuer verkaufen, billig auffüllen, sonst nichts', () => {
  const { s, p } = start(2), k = s.countries[p];
  const price = (v: number, before = v) => { s.market = { p: [1, 1, v, 1], h: [[], [], [before, before, before], []], told: [0, 0, 0, 0] }; };
  price(0.5);
  expect(storeCounsel(s)).toBeNull(); // ohne Lager
  applyCommand(s, p, { t: 'store', act: 'build' });
  expect(storeCounsel(s)).toMatchObject({ act: 'fill', r: 2 });
  price(0.5, 0.9); expect(storeCounsel(s)).toBeNull(); // fällt noch
  price(1); expect(storeCounsel(s)).toBeNull();
  price(0.5); k.treasury = fillCost(s, 2) + 1; expect(storeCounsel(s)).toBeNull(); // Reserve bleibt
  const x = start(-3), q = x.s;
  applyCommand(q, x.p, { t: 'store', act: 'build' });
  q.store!.v[2] = STORE_ROOM[1];
  q.market = { p: [1, 1, 1.6, 1], h: [[], [], [1.7, 1.7, 1.7], []], told: [0, 0, 0, 0] };
  expect(storeCounsel(q)).toMatchObject({ act: 'sell', r: 2, gold: sellGain(q, 2) });
  q.market.h[2] = [1.2, 1.2, 1.2];
  expect(storeCounsel(q)).toBeNull(); // steigt noch
});
