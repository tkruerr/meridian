// Der vergessene Krieg: Karte nach langer Stille, vier Wege, Freunde des Gegners halten den Frieden auf.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, loadGame, NAP_IDLE, NAP_RAID, NAP_REST, napBlock, napChance, napFx, napOpen, napPay, relation, saveGame, tick } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { napStep } from '../src/sim/nap';
import { rebuildWarMatrix, updateStats } from '../src/sim/state';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
/** Peru liegt im Krieg, und niemand schießt. */
function start(tag = 'BOL', men = 1, more: string[] = []) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('PER')), foe = id(tag);
  tick(s); s.wars = []; s.alliances = []; s.guarantees = []; for (const t of [tag, ...more]) openWar(s, p, id(t));
  for (const a of s.armies) { a.path = []; a.next = -1; if (a.owner === p) a.strength *= men; } s.countries[p].manpower *= men; updateStats(s);
  s.countries[foe].treasury = 200; s.day += 100; while (s.day % 4 !== 1) s.day++; s.asked = 0; s.events = []; napStep(s);
  return { s, p, foe, id, k: s.countries[p] };
}
it('Die Karte kommt nach langer Stille, nicht bei Kämpfen, und verschwindet mit dem Krieg', () => {
  const { s, foe } = start(); expect(napOpen(s)).toBe(true); expect(s.nap!.foe).toBe(foe); expect(loadGame(saveGame(s)).nap).toEqual(s.nap);
  s.wars = []; rebuildWarMatrix(s); napStep(s); expect(napOpen(s)).toBe(false); expect(s.nap!.next).toBe(s.day + NAP_REST);
  const b = start(); delete b.s.nap; b.s.wars[0].hot = b.s.day - NAP_IDLE + 1; napStep(b.s); expect(napOpen(b.s)).toBe(false);
  // Eine eigene Armee steht schon drüben: Dann schläft niemand
  delete b.s.wars[0].hot; b.s.armies.find((a) => a.owner === b.p)!.cell = b.s.countries[b.foe].capital; napStep(b.s); expect(napOpen(b.s)).toBe(false);
});
it('Karte schreiben: Frieden und bessere Beziehung', () => {
  const { s, p, foe } = start(), r = relation(s, p, foe); expect(applyCommand(s, p, { t: 'nap', act: 'card' })).toBe(true);
  expect(atWar(s, p, foe)).toBe(false); expect(relation(s, p, foe)).toBeGreaterThan(r); expect(applyCommand(s, p, { t: 'nap', act: 'card' })).toBe(false);
});
it('Um Gold pokern: Erfolg bringt Gold und Frieden, sonst geht der Krieg weiter', () => {
  let won = 0, lost = 0;
  for (let i = 0; i < 24; i++) {
    const { s, p, foe, k } = i ? again : start(); s.day += i; const n = napPay(s, foe), g = k.treasury; if (!i) expect(napChance(s, foe)).toBeGreaterThan(0.15);
    expect(applyCommand(s, p, { t: 'nap', act: 'gold' })).toBe(true);
    if (atWar(s, p, foe)) { lost++; expect(k.treasury).toBe(g); } else { won++; expect(k.treasury).toBeCloseTo(g + n); break; }
    again = { s, p, foe, k }; s.nap = { next: 0, foe, until: 9999 };
  }
  expect(won).toBe(1); expect(lost).toBeGreaterThanOrEqual(0);
  const b = start(); b.s.countries[b.foe].treasury = 0; expect(napBlock(b.s, 'gold')).toBe('poor');
});
let again: { s: ReturnType<typeof start>['s']; p: number; foe: number; k: ReturnType<typeof start>['k'] };
it('Überraschen geht nur an der gemeinsamen Grenze und wirkt auf Zeit', () => {
  const { s, p, foe } = start(), m = s.armies.filter((a) => a.owner === foe).map((a) => a.morale); expect(applyCommand(s, p, { t: 'nap', act: 'raid' })).toBe(true);
  expect(atWar(s, p, foe)).toBe(true); expect(napFx(s)).toBeDefined(); s.armies.filter((a) => a.owner === foe).forEach((a, i) => expect(a.morale).toBeCloseTo(m[i] * NAP_RAID.morale));
  s.day += NAP_RAID.days; expect(napFx(s)).toBeUndefined(); napStep(s); expect(s.nap!.raid).toBeUndefined();
  expect(napBlock(start('EGY').s, 'raid')).toBe('far');
});
it('Kämpft ein Freund des Gegners noch, gibt es keinen Frieden', () => {
  const { s, p, foe, id } = start('BOL', 1, ['CHL']); expect(napBlock(s, 'card')).toBe(''); const c = id('CHL'); s.alliances.push({ a: foe, b: c } as never);
  expect(napBlock(s, 'card')).toBe(''); s.wars.find((w) => w.a === c || w.b === c)!.hot = s.day; expect(napBlock(s, 'card')).toBe('pal'); expect(applyCommand(s, p, { t: 'nap', act: 'card' })).toBe(false);
});
