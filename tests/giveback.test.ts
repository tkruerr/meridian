// „Der Besiegte klopft an“: Wer fremde Heimat hält, bekommt nach einigen Monaten Besuch.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GB_GIFT_REL, GB_MOST, givebackBlock, givebackGold, givebackLand, givebackOpen, loadGame, relation, saveGame, tick } from '../src/sim';
import { allied } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
/** Polen hält ein Stück Tschechien, der Gesandte steht vor der Tür. */
function envoy(n = 20, open = true) {
  const s = createGame(scn, 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), foe = id('CZE');
  s.settings.aiSkill = 0; tick(s);
  for (const i of [...s.landCells].filter((c) => s.owner[c] === foe && s.core[c] === foe && c !== s.countries[foe].capital).slice(0, n)) s.owner[i] = p;
  s.ownerVersion++; s.warVersion++; updateStats(s);
  if (open) { s.giveback = { at: { [foe]: s.day } }; for (let i = 0; i < 40 && !givebackOpen(s); i++) { delete s.asked; tick(s); } }
  return { s, p, foe };
}
it('Der Gesandte kommt erst nach einigen Monaten, und der Spielstand behält ihn', () => {
  const { s, foe } = envoy(20, false); let day = 0;
  for (let i = 0; i < 200 && !day; i++) { delete s.asked; tick(s); if (givebackOpen(s)) day = s.day; }
  expect(day).toBeGreaterThan(120); expect(s.giveback!.foe).toBe(foe); expect(givebackOpen(loadGame(saveGame(s)))).toBe(true);
});
it('Verkaufen: Das Land wechselt den Besitzer, das Gold auch', () => {
  const { s, p, foe } = envoy(); s.countries[foe].treasury = 100;
  const land = givebackLand(s), gold = givebackGold(s), had = s.countries[p].treasury;
  expect(land).toHaveLength(GB_MOST); expect(gold).toBeGreaterThan(1);
  expect(applyCommand(s, p, { t: 'giveback', act: 'sell' })).toBe(true);
  expect(land.every((i) => s.owner[i] === foe)).toBe(true); expect(s.countries[p].treasury).toBeCloseTo(had + gold); expect(givebackOpen(s)).toBe(false);
});
it('Gegen ein Bündnis: aus dem Gegner wird ein Verbündeter', () => {
  const { s, p, foe } = envoy(); expect(givebackBlock(s, 'ally')).toBe('');
  expect(applyCommand(s, p, { t: 'giveback', act: 'ally' })).toBe(true); expect(allied(s, p, foe)).toBe(true);
});
it('Verschenken freut am meisten, ablehnen verstimmt', () => {
  const a = envoy(), r = relation(a.s, a.p, a.foe); applyCommand(a.s, a.p, { t: 'giveback', act: 'gift' });
  expect(relation(a.s, a.p, a.foe)).toBeGreaterThanOrEqual(Math.min(100, r + GB_GIFT_REL));
  const b = envoy(), q = relation(b.s, b.p, b.foe), land = givebackLand(b.s); applyCommand(b.s, b.p, { t: 'giveback', act: 'no' });
  expect(relation(b.s, b.p, b.foe)).toBeLessThan(q); expect(land.every((i) => b.s.owner[i] === b.p)).toBe(true);
});
it('Leere Kasse: verkaufen geht nicht, und nach der Antwort ist lange Ruhe', () => {
  const { s, p, foe } = envoy(); s.countries[foe].treasury = 0;
  expect(givebackBlock(s, 'sell')).toBe('poor'); expect(applyCommand(s, p, { t: 'giveback', act: 'sell' })).toBe(false);
  applyCommand(s, p, { t: 'giveback', act: 'no' });
  for (let i = 0; i < 120; i++) { delete s.asked; tick(s); expect(givebackOpen(s)).toBe(false); }
});
