// Widersacher: Nach langer Ruhe sucht ein ebenbürtiges Land Streit; Versöhnen, Befestigen und Zuvorkommen haben je ihre Wirkung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FEUD_ARM, FEUD_BOLD, FEUD_CAP, FEUD_DAYS, FEUD_LOYAL, FEUD_LULL, FEUD_LURES, lureTarget, FEUD_PAY, FEUD_STOOD, feudCost, feudOpen, loadGame, power, saveGame, type FeudAct } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { feudBold, feudFx, feudStep } from '../src/sim/feud';
import { warAppeal } from '../src/sim/ai-war';
import { paramsOf } from '../src/sim/ai-params';
import { deputyStep, DEPUTY_EVERY, CARD_WAIT } from '../src/sim/deputy';
import { JAB_BOND } from '../src/sim/jab';
import { hasTruce } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'UKR') {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  s.alliances = []; s.guarantees = []; s.truces = [];
  s.countries[p].treasury = 500;
  feudStep(s);
  s.day += FEUD_LULL[1] - 1; feudStep(s);
  expect(s.feud).toBeUndefined();
  s.day++; s.events = []; feudStep(s);
  return { s, p };
}
it('Nach langer Ruhe sucht ein ebenbürtiges Land Streit', () => {
  const { s, p } = start();
  expect(s.feud).toBeDefined();
  expect(power(s, s.feud!.foe)).toBeLessThanOrEqual(FEUD_CAP[1] * power(s, p));
  expect(s.events).toContainEqual({ type: 'feud', how: 'start', foe: s.feud!.foe });
  expect(feudOpen(s)).toBe(true);
  expect(feudBold(s, s.feud!.foe, p)).toBeGreaterThan(1);
  expect(feudBold(s, p, s.feud!.foe)).toBe(1);
  expect(loadGame(saveGame(s)).feud).toEqual(s.feud);
});
const act = (a: FeudAct) => { const g = start(), foe = g.s.feud!.foe, gold = g.s.countries[g.p].treasury, cost = feudCost(g.s, a); expect(applyCommand(g.s, g.p, { t: 'feud', act: a })).toBe(true); expect(g.s.countries[g.p].treasury).toBeCloseTo(gold - cost); return { ...g, foe }; };
it('Versöhnen bringt Waffenruhe, Befestigen Verteidigung, Zuvorkommen einen Kriegsgrund', () => {
  const calm = act('calm');
  expect(hasTruce(calm.s, calm.p, calm.foe)).toBe(true);
  expect(calm.s.feud).toBeUndefined();
  const arm = act('arm');
  expect(feudFx(arm.s)!.def).toBeGreaterThan(0);
  expect(applyCommand(arm.s, arm.p, { t: 'feud', act: 'claim' })).toBe(false);
  arm.s.day += FEUD_DAYS;
  expect(feudFx(arm.s)).toBeUndefined();
  const claim = act('claim');
  expect(claim.s.claims!.some((x) => x.a === claim.p && x.b === claim.foe)).toBe(true);
  expect(FEUD_PAY).toBeGreaterThan(FEUD_ARM);
});
it('Wer ein Jahr standhält, gewinnt Ansehen; ein Krieg beginnt die Ruhezeit neu', () => {
  const { s, p } = start(), stab = s.countries[p].stab!;
  delete s.countries[s.feud!.foe].plan;
  s.day = s.feud!.until; feudStep(s);
  expect(s.countries[p].stab).toBe(Math.min(100, stab + FEUD_STOOD));
  expect(s.feudNext).toBe(s.day + FEUD_LULL[1]);
  const w = start(), foe = w.s.feud!.foe;
  openWar(w.s, foe, w.p); w.s.events = []; feudStep(w.s);
  expect(w.s.feud).toBeUndefined();
  expect(w.s.events).toContainEqual({ type: 'feud', how: 'war', foe });
});
it('Der Widersacher kauft einen Helfer heraus, wenn er dem Spieler nicht eng verbunden ist', () => {
  const { s, p } = start(), foe = s.feud!.foe, n = s.countries.length;
  const by = s.countries.find((c) => c.alive && c.id !== p && c.id !== foe && power(s, c.id) < power(s, foe) && power(s, c.id) > 0)!.id;
  s.alliances = [{ a: p, b: by, since: 0 } as (typeof s.alliances)[number]];
  s.relations[p * n + by] = s.relations[by * n + p] = FEUD_LOYAL;
  expect(lureTarget(s)).toBe(-1);
  s.relations[p * n + by] = s.relations[by * n + p] = 20;
  s.day = s.feud!.since + FEUD_LURES[0]; s.events = [];
  feudStep(s);
  expect(hasTruce(s, by, foe)).toBe(true);
  expect(s.events).toContainEqual({ type: 'feud', how: 'lure', foe, by });
});

it('Einsteiger: der Widersacher ist höchstens so stark wie der Spieler, plant dafür dreister', () => {
  expect(FEUD_CAP[0]).toBeLessThanOrEqual(1);
  expect(FEUD_BOLD[0]).toBeGreaterThan(FEUD_BOLD[1]);
});

it('Geschenke halten den Widersacher nicht auf, verdienter Respekt schon', () => {
  const { s, p } = start(), foe = s.feud!.foe, n = s.countries.length, q = { ...paramsOf(s, foe)!, warRatio: 9 };
  s.relations[p * n + foe] = s.relations[foe * n + p] = 80;
  expect(warAppeal(s, foe, p, q)).toBeGreaterThan(0);
  s.feud!.jab = { n: JAB_BOND, hits: JAB_BOND, until: s.day };
  expect(warAppeal(s, foe, p, q)).toBe(0);
});
it('Der Außenminister kauft den Widersacher nur für Einsteiger frei', () => {
  for (const [skill, how] of [[0, 'calm'], [1, 'arm']] as const) {
    const { s, p } = start(); s.settings.aiSkill = skill; s.countries[p].treasury = 1e5;
    for (const a of s.armies) if (a.owner === p) a.strength *= 3;
    s.day = Math.ceil((s.feud!.since + CARD_WAIT) / DEPUTY_EVERY) * DEPUTY_EVERY;
    applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true }); deputyStep(s);
    expect(s.deputy!.log.find((x) => x.topic === 'feud')?.act).toBe(how);
  }
});
