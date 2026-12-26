// Wettlauf ins All: Angebot, Bau, Startrisiko, Unglück, Gegner und Nutzen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, launchRisk, loadGame, partner, saveGame, spaceBlock, spaceOpen, STAGES, type GameState } from '../src/sim';
import { addRelation } from '../src/sim/diplomacy';
import { COUNT_GAIN, COUNT_STEPS, countScore, countZone, spaceFx, spaceStep, STAGE_FX } from '../src/sim/space';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number } {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.countries[p].treasury = 1e5;
  s.day = 800;
  spaceStep(s);
  expect(s.space).toBeUndefined(); // ohne Luftfahrt kein Wettlauf
  s.countries[p].techs = ['flight'];
  spaceStep(s);
  expect(s.space!.phase).toBe('offer');
  return { s, p };
}
const wait = (s: GameState) => { s.day = s.space!.until; s.space!.foeNext = s.day + 999; spaceStep(s); };

it('Tests, Pläne und Partner senken das Risiko, Eile erhöht es', () => {
  const { s, p } = start();
  expect(applyCommand(s, p, { t: 'space', act: 'launch' })).toBe(false);
  expect(applyCommand(s, p, { t: 'space', act: 'rush' })).toBe(true);
  expect(spaceOpen(s)).toBe(false);
  const rushed = launchRisk(s);
  s.space!.rush = false;
  expect(launchRisk(s)).toBeLessThan(rushed);
  wait(s);
  expect(s.space!.phase).toBe('pad');
  const r = launchRisk(s);
  expect(applyCommand(s, p, { t: 'space', act: 'test' })).toBe(true);
  expect(launchRisk(s)).toBeLessThan(r);
  wait(s);
  expect(applyCommand(s, p, { t: 'space', act: 'steal' })).toBe(true);
  expect(spaceBlock(s, 'steal')).toBe('used');
  addRelation(s, p, s.countries.findIndex((c) => c.tag === 'FR1'), 100);
  expect(partner(s)).toBeGreaterThanOrEqual(0);
  const q = launchRisk(s);
  expect(applyCommand(s, p, { t: 'space', act: 'joint' })).toBe(true);
  expect(launchRisk(s)).toBeLessThan(q);
  expect(loadGame(saveGame(s)).space).toEqual(s.space);
});
it('Der Erste bekommt den ganzen Nutzen, der Zweite und Partner die Hälfte', () => {
  const { s, p } = start(), x = s.space!;
  for (let i = 0; i < STAGES.length; i++) {
    expect(applyCommand(s, p, { t: 'space', act: 'go' })).toBe(true);
    wait(s);
    x.gain = 9; // sicherer Start
    if (i === 1) x.foeAt = 2;
    if (i === 2) { x.foeAt = 0; x.joint = 0; }
    for (let k = 0; k < 40 && x.at === i; k++) { s.day++; if (x.phase === 'pad') applyCommand(s, p, { t: 'space', act: 'launch' }); else if (x.phase === 'wreck') applyCommand(s, p, { t: 'space', act: 'mourn' }); else { x.phase = 'pad'; } x.gain = 9; }
    expect(x.at).toBe(i + 1);
    if (i < 3) { s.asked = -99; s.day += 40; s.space!.foeNext = 1e9; spaceStep(s); expect(x.phase).toBe('plan'); }
  }
  expect(x.phase).toBe('done');
  expect(x.won).toEqual([1, 2, 2, 1]);
  expect(spaceFx(s)[0]).toEqual(STAGE_FX[0]);
  expect(spaceFx(s)[1].stab).toBeCloseTo(STAGE_FX[1].stab! / 2);
});
it('Nach einem Unglück: trauern, vertuschen oder pausieren', () => {
  for (const act of ['mourn', 'hush', 'halt'] as const) {
    const { s, p } = start(), x = s.space!, stab = s.countries[p].stab ?? 60;
    x.phase = 'wreck'; x.at = 1; x.until = s.day + 40;
    expect(applyCommand(s, p, { t: 'space', act })).toBe(true);
    expect(x.phase).toBe(act === 'halt' ? 'rest' : 'plan');
    if (act !== 'hush') expect(s.countries[p].stab).toBeLessThan(stab);
    expect(x.fails).toBe(act === 'mourn' ? 1 : 0);
  }
});
it('Der Gegner kommt von allein voran, und wer ablehnt, wird nicht wieder gefragt', () => {
  const { s, p } = start(), x = s.space!;
  applyCommand(s, p, { t: 'space', act: 'go' });
  for (let d = 0; d < 2500; d++) { s.day++; spaceStep(s); }
  expect(x.foeAt).toBe(STAGES.length);
  const b = start();
  expect(applyCommand(b.s, b.p, { t: 'space', act: 'no' })).toBe(true);
  b.s.day += 500; spaceStep(b.s);
  expect(b.s.space).toBeUndefined();
});
it('Countdown: Grün senkt das Risiko, Rot erhöht es, drei Griffe je Start, ein Test setzt sie zurück', () => {
  for (const good of [true, false]) {
    const { s, p } = start(); applyCommand(s, p, { t: 'space', act: 'go' }); expect(applyCommand(s, p, { t: 'count', v: 50 })).toBe(false); wait(s); const r = launchRisk(s);
    expect(applyCommand(s, p, { t: 'count', v: NaN })).toBe(false);
    for (let i = 0; i < COUNT_STEPS; i++) { const [lo, hi, soft] = countZone(s); expect(lo - soft).toBeGreaterThan(0); expect(hi + soft).toBeLessThan(100); expect(countScore([lo, hi, soft], lo - 1)).toBe(1); expect(applyCommand(s, p, { t: 'count', v: good ? (lo + hi) / 2 : 0 })).toBe(true); }
    expect(applyCommand(s, p, { t: 'count', v: 50 })).toBe(false); expect(launchRisk(s)).toBeCloseTo(r - COUNT_STEPS * COUNT_GAIN[good ? 2 : 0]); expect(loadGame(saveGame(s)).space).toEqual(s.space);
    applyCommand(s, p, { t: 'space', act: 'test' }); expect(s.space!.count).toBeUndefined();
  }
});
