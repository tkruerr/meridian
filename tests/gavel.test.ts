// Versteigerung: Bieten, Springen, Aussteigen. Gold geht nirgends verloren außer an das Auktionshaus, und das Stück wirkt für immer.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GAVEL_SHARE, gavelHeir, openGavel, gavelCost, gavelMood, gavelOpen, loadGame, LOTS, saveGame, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
function hall(gold = 60, seed = 3) {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
  s.gavelNext = 20;
  for (let i = 0; i < 200 && !gavelOpen(s); i++) { k.treasury = Math.max(k.treasury, gold * s.stats[p].income); delete s.asked; for (const c of s.countries) c.treasury = Math.max(c.treasury, c.id === p ? 0 : 30 * s.stats[p].income); tick(s); }
  return { s, p, k };
}
it('Mit voller Kasse kommt das Auktionshaus, und der Spielstand behält den Saal', () => {
  const { s, p } = hall();
  expect(gavelOpen(s)).toBe(true); expect(s.gavel!.bids).toHaveLength(3); expect(LOTS[s.gavel!.lot]).toBeTruthy();
  for (const b of s.gavel!.bids) { expect(b.c).not.toBe(p); expect(b.max).toBeGreaterThan(s.gavel!.price); }
  const t = loadGame(saveGame(s)); expect(t.gavel).toEqual(s.gavel);
});
it('Wer immer weiter bietet, gewinnt irgendwann, zahlt genau das letzte Gebot und behält das Stück', () => {
  const { s, p, k } = hall(), lot = s.gavel!.lot; k.treasury = 1e6;
  for (let i = 0; i < 40 && s.gavel; i++) { const v = gavelCost(s, 'bid'), had = k.treasury; expect(applyCommand(s, p, { t: 'gavel', act: 'bid' })).toBe(true); if (!s.gavel) expect(had - k.treasury).toBeCloseTo(v); else expect(k.treasury).toBe(had); }
  expect(s.gavel).toBeUndefined(); expect(s.lots).toEqual([lot]);
  k.course = 'balance'; expect(s.stats[p]).toBeTruthy();
});
it('Aussteigen: ein anderes Land zahlt, der Gastgeber bekommt seinen Anteil', () => {
  const { s, p, k } = hall(), lot = s.gavel!.lot, had = k.treasury, sum = s.countries.reduce((a, c) => a + c.treasury, 0);
  expect(applyCommand(s, p, { t: 'gavel', act: 'pass' })).toBe(true);
  const e = s.events.find((x) => x.type === 'gavel' && x.how === 'lost')!;
  expect(e.type === 'gavel' && k.treasury - had).toBeCloseTo((e as { gold: number }).gold * GAVEL_SHARE);
  expect(sum - s.countries.reduce((a, c) => a + c.treasury, 0)).toBeCloseTo((e as { gold: number }).gold * (1 - GAVEL_SHARE));
  expect(s.lots).toBeUndefined(); expect(s.lotsGone).toEqual([lot]);
});
it('Niemand bietet über seine Grenze, und ein Sprung vertreibt mehr Mitbieter als ein kleiner Schritt', () => {
  let small = 0, big = 0;
  for (let seed = 1; seed <= 3; seed++) for (const act of ['bid', 'jump'] as const) {
    const { s, p, k } = hall(60, seed); if (!s.gavel) continue; k.treasury = 1e6;
    let n = 0;
    while (s.gavel) { applyCommand(s, p, { t: 'gavel', act }); n++; for (const b of (s.gavel as typeof s.gavel | undefined)?.bids ?? []) { expect(['out', 'stone', 'calm', 'think', 'sweat']).toContain(gavelMood(s, b)); if (s.gavel!.lead === b.c) expect(s.gavel!.price).toBeLessThanOrEqual(b.max + 1e-9); } }
    if (act === 'bid') small += n; else big += n;
  }
  expect(big).toBeLessThan(small);
});
it('Ohne Antwort schlägt der Hammer von selbst, ohne Gold geht nur Aussteigen', () => {
  const { s, p, k } = hall(); k.treasury = 0;
  expect(applyCommand(s, p, { t: 'gavel', act: 'bid' })).toBe(false);
  for (let i = 0; i < 27; i++) tick(s);
  expect(s.gavel).toBeUndefined(); expect(s.lotsGone).toHaveLength(1);
});

it('Übung: beginnt sofort, und wer am längsten durchhält, bekommt das Stück beim Aussteigen', () => {
  const { s: ready, p } = hall(); // einmal vorspielen, dann dreißig Kopien davon: dreißig ganze Vorläufe sprengten auf langsamen Rechnern die Zeitgrenze
  for (let seed = 0; seed < 30; seed++) { const s = structuredClone(ready), k = s.countries[p]; k.treasury = 1e4; openGavel(s, seed); const n = seed % 4; for (let i = 0; i < n && s.gavel; i++) applyCommand(s, p, { t: 'gavel', act: 'bid' }); if (!s.gavel) continue; const heir = gavelHeir(s), was = s.countries[heir].treasury, g = s.gavel; expect(applyCommand(s, p, { t: 'gavel', act: 'pass' })).toBe(true); expect(s.countries[heir].treasury).toBeCloseTo(was - g.price, 4); }
});
