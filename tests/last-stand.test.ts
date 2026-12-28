// Minister in der Krise: Frieden in höchster Not, Machtproben ohne den Spieler
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, lostShare, tick } from '../src/sim';
import { updateStats } from '../src/sim/state';
import { SD_WAIT } from '../src/sim/deputy';
import { SD_DAYS } from '../src/sim/showdown';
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
  const { s, p, day } = losing(0.65, true, 200);
  expect(day).toBeLessThan(200);
  expect(s.countries[p].alive).toBe(true);
  expect(s.deputy!.log.some((x) => x.area === 'army' && (x.act === 'peace' || x.act === 'sue'))).toBe(true);
});
it('Bei knapp der Hälfte kämpft er gegen einen kaum stärkeren Gegner weiter und holt Land zurück', () => {
  const early = losing(0.45, true), late = losing(0.45, true, 365);
  expect(early.day).toBe(60);
  expect(late.day).toBeLessThan(365);
  expect(late.s.countries[late.p].alive).toBe(true);
  expect(late.s.stats[late.p].cells).toBeGreaterThan(early.s.stats[early.p].cells);
});
it('Ohne Heeresminister entscheidet weiter allein der Spieler, und kleine Verluste sind noch kein Notfall', () => {
  expect(losing(0.45, false).day).toBe(60);
  const { s } = losing(0.05, true, 10);
  expect(lostShare(s)).toBeLessThan(0.25);
  expect(s.deputy!.log.some((x) => x.act === 'peace' || x.act === 'sue')).toBe(false);
});
it('Der Außenminister trägt Machtproben aus, aber erst nach einer Frist und ohne sie auf die Spitze zu treiben', () => {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'KEN')), foe = s.countries.findIndex((c) => c.tag === 'TZA');
  for (let i = 0; i < 10; i++) tick(s);
  s.countries[p].treasury = 900;
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  s.showdown = { foe, stake: 'market', third: -1, round: 0, nerve: 30, since: s.day, until: s.day + SD_DAYS };
  for (let i = 0; i < SD_WAIT - 1; i++) tick(s);
  expect(s.deputy!.log.some((x) => x.topic === 'showdown')).toBe(false);
  const seen: string[] = [];
  for (let i = 0; i < 3 * SD_DAYS && s.showdown; i++) { tick(s); for (const e of s.events) if (e.type === 'showdown') seen.push(e.how); }
  expect(s.showdown).toBeUndefined();
  expect(s.deputy!.log.some((x) => x.topic === 'showdown' && x.act === 'raise')).toBe(true);
  expect(seen).not.toContain('war');
});
