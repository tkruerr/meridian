// Fehlt der Außenminister, schließt der Heeresminister in höchster Not Frieden
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, lostShare, tick } from '../src/sim';
import { updateStats } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function losing(part: number, army: boolean, max = 60) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), foe = id('DEU');
  for (let i = 0; i < 10; i++) tick(s);
  if (army) applyCommand(s, p, { t: 'deputy', area: 'army', on: true });
  expect(applyCommand(s, foe, { t: 'declareWar', target: p })).toBe(true);
  const own = [...s.landCells].filter((i) => s.owner[i] === p && i !== s.countries[p].capital);
  for (const i of own.slice(0, Math.round(own.length * part))) s.owner[i] = foe;
  s.ownerVersion++; updateStats(s);
  let day = 0;
  while (day < max && enemiesOf(s, p).includes(foe)) { tick(s); day++; }
  return { s, p, day };
}
it('Bei großem Verlust endet der Krieg, bevor das Land untergeht', () => {
  const { s, p, day } = losing(0.45, true);
  expect(day).toBeLessThan(60);
  expect(s.countries[p].alive).toBe(true);
  expect(s.deputy!.log.some((x) => x.area === 'army' && (x.act === 'peace' || x.act === 'sue'))).toBe(true);
});
it('Ohne Heeresminister entscheidet weiter allein der Spieler, und kleine Verluste sind noch kein Notfall', () => {
  expect(losing(0.45, false).day).toBe(60);
  const { s } = losing(0.05, true, 10);
  expect(lostShare(s)).toBeLessThan(0.25);
  expect(s.deputy!.log.some((x) => x.act === 'peace' || x.act === 'sue')).toBe(false);
});
