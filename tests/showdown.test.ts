// Machtproben: Beginn, Erhöhen, Kompromiss, Nachgeben, Krieg, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, loadGame, saveGame, sdChance, sdSeen, sdFights, sdTell, tellCalm, tick, type Showdown } from '../src/sim';
import { showdownStep, STARE_NERVE, stareHit } from '../src/sim/showdown';
import { BLINK_WAYS, blinkSpan, lidShut } from '../src/ui/blink';
import { ultimatumStep } from '../src/sim/ultimatum';
import { relation } from '../src/sim/diplomacy';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(d: Partial<Showdown> = {}) {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('POL')), foe = id('ROU');
  s.countries[p].treasury = 1e4;
  s.showdown = { foe, stake: 'border', third: -1, round: 0, nerve: 0, since: 1, until: 30, ...d };
  return { s, p, foe };
}
it('Beginnt von selbst und übersteht das Speichern', () => {
  const s = createGame(scn, 5, { aiAggression: 0 });
  s.player = s.countries.findIndex((c) => c.tag === 'POL');
  for (let d = 0; d < 900 && !s.showdown; d++) { tick(s); if (s.dilemma) applyCommand(s, s.player, { t: 'dilemma', opt: 1 }); }
  expect(s.showdown).toBeTruthy();
  expect(loadGame(saveGame(s)).showdown).toEqual(s.showdown);
});
it('Die gezeigte Spanne enthält die wahre Chance, Kundschafter zeigen sie genau', () => {
  for (let i = 0; i < 40; i++) { const { s } = setup({ since: i, nerve: i - 20 }), [lo, hi] = sdSeen(s, s.showdown!), c = sdChance(s, s.showdown!); expect(lo).toBeLessThanOrEqual(c); expect(hi).toBeGreaterThanOrEqual(c); }
  const { s, p } = setup();
  expect(applyCommand(s, p, { t: 'showdown', act: 'scout' })).toBe(true);
  expect(sdSeen(s, s.showdown!)[0]).toBe(sdChance(s, s.showdown!));
});
it('Gewinnen bringt einen Kriegsgrund, Nachgeben und Fristablauf kosten Stabilität', () => {
  let won = false;
  for (let i = 0; i < 60 && !won; i++) { const { s, p, foe } = setup({ since: i, nerve: -40 }); applyCommand(s, p, { t: 'showdown', act: 'raise' }); if (!s.showdown) { won = true; expect(s.claims).toContainEqual({ a: p, b: foe, until: s.day + 365 }); } }
  expect(won).toBe(true);
  const a = setup(), stab = a.s.countries[a.p].stab ?? 60;
  applyCommand(a.s, a.p, { t: 'showdown', act: 'yield' });
  expect(a.s.countries[a.p].stab).toBeLessThan(stab);
  const b = setup(); b.s.day = 40; showdownStep(b.s);
  expect(b.s.showdown).toBeUndefined();
  expect(b.s.claims?.[0].a).toBe(b.foe);
});
it('Kompromiss erst ab Runde zwei, die letzte Runde endet immer', () => {
  const { s, p, foe } = setup();
  expect(applyCommand(s, p, { t: 'showdown', act: 'deal' })).toBe(false);
  s.showdown!.round = 1; s.showdown!.nerve = -20;
  const r = relation(s, p, foe);
  expect(applyCommand(s, p, { t: 'showdown', act: 'deal' })).toBe(true);
  expect(relation(s, p, foe)).toBeGreaterThan(r);
  let wars = 0;
  for (let i = 0; i < 30; i++) {
    const x = setup({ since: i, round: 2, nerve: 40 });
    x.s.countries[x.foe].manpower = 1e6;
    const fights = sdFights(x.s, x.s.showdown!);
    applyCommand(x.s, x.p, { t: 'showdown', act: 'raise' });
    expect(x.s.showdown).toBeUndefined();
    if (enemiesOf(x.s, x.p).includes(x.foe)) { wars++; expect(fights).toBe(true); }
  }
  expect(wars).toBeGreaterThan(0);
});
it('Texte in beiden Sprachen', () => { for (const k of Object.keys(deFront).filter((x) => /^(sd|ev_sd)/.test(x))) expect((enFront as Record<string, string>)[k], k).toBeTruthy(); });
it('Ab Runde zwei verrät sich der Rivale, meistens ehrlich', () => {
  expect(sdTell(setup().s, setup().s.showdown!)).toBeNull();
  for (const nerve of [40, -40]) {
    let right = 0; const seen = new Set<string>(), { s, foe } = setup({ nerve }); s.countries[foe].manpower = 1e6;
    for (let i = 0; i < 200; i++) { s.showdown = { ...s.showdown!, since: i, round: 1 + (i % 2) }; const x = sdTell(s, s.showdown!)!; seen.add(x); if (tellCalm(x) === sdFights(s, s.showdown!)) right++; }
    expect(right / 200).toBeGreaterThan(0.7); expect(right / 200).toBeLessThan(0.9); expect(seen.size).toBe(8);
  }
});
it('Ein gewonnener Kriegsgrund verfällt ohne Strafe, ein leeres Ultimatum nicht', () => {
  for (const vow of [false, true]) {
    const s = createGame(scn, 4), p = (s.player = 0), foe = s.stats[0].neighbors[0] ?? 1;
    s.claims = [{ a: p, b: foe, until: s.day, ...(vow ? { vow } : {}) }];
    const stab = s.countries[p].stab!;
    ultimatumStep(s);
    expect(s.claims).toEqual([]);
    expect(s.countries[p].stab! < stab).toBe(vow);
    expect((s.countries[p].bluff ?? 0) > s.day).toBe(vow);
  }
});

it('Blickduell: einmal ab der zweiten Runde, und nur zwei geschlossene Augen lohnen sich ganz', () => {
  for (const [v, hit] of [[0.05, 0], [0.5, 1], [1, 2], [-1, -1]] as const) {
    const { s, p } = setup({ nerve: 10 }), run = (x: number) => applyCommand(s, p, { t: 'showdown', act: 'stare', v: x }), was = sdChance(s, s.showdown!);
    expect(run(v)).toBe(false); s.showdown!.round = 1; expect(run(2)).toBe(false); expect(run(NaN)).toBe(false); expect(run(v)).toBe(true); expect(run(v)).toBe(false);
    expect(s.showdown!.nerve).toBe(10 + (hit === -1 ? 0 : STARE_NERVE[hit])); if (hit === 2) expect(sdChance(s, s.showdown!)).toBeGreaterThan(was);
  }
  // Zwinkern und Zusammenkneifen täuschen nur: Zu sind die Augen einmal je Runde, dafür lange genug
  for (let w = 0; w < BLINK_WAYS; w++) { const { shut } = blinkSpan(w); expect(shut).toBeGreaterThan(1.3); expect(shut).toBeLessThan(2); expect(stareHit(lidShut(w, 0.5))).toBe(0); }
});
