// Länderspiel: Regeln des Elfmeterschießens, Lohn, die Hinweise stimmen meistens, kommt nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, KICK_FIRST, KICK_REL, KICK_REL_LOST, KICK_STAB, kickMine, kickOver, kickPlan, kickStep, loadGame, openKick, saveGame, type KickMatch } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p];
const kick = (at: number) => applyCommand(s, p, { t: 'kick', at });
const m = (a: string, b: string): KickMatch => ({ foe, until: 9, seed: 1, mine: [...a].map((x) => x === '1'), theirs: [...b].map((x) => x === '1') });
it('Wann es entschieden ist', () => {
  expect(kickOver(m('11', '00'))).toBe(true); expect(kickOver(m('11', '0'))).toBe(false); expect(kickOver(m('111', '01'))).toBe(true); expect(kickOver(m('111', '11'))).toBe(false); expect(kickOver(m('111', '111'))).toBe(false); expect(kickOver(m('1111', '111'))).toBe(false); expect(kickOver(m('1111', '1110'))).toBe(true); expect(kickOver(m('11111', '11111'))).toBe(true); expect(kickMine(m('1', ''))).toBe(false);
});
it('Der Blick stimmt meistens, aber nicht immer, und alle Ecken kommen vor', () => {
  let ok = 0; const seen = [0, 0, 0]; for (let i = 0; i < 900; i++) { const x = kickPlan({ ...m('', ''), seed: i }); seen[x.go]++; if (x.go === x.lean) ok++; }
  expect(ok / 900).toBeGreaterThan(0.58); expect(ok / 900).toBeLessThan(0.72); for (const n of seen) expect(n).toBeGreaterThan(220);
});
it('Sieg macht das Land froh, Niederlage kostet nichts, Freunde macht man immer', () => {
  for (const good of [true, false]) {
    s.day = 50; k.stab = 50; s.relations[p * s.countries.length + foe] = s.relations[foe * s.countries.length + p] = 0; openKick(s, foe); expect(kick(7)).toBe(false); let n = 0;
    while (s.kick && n++ < 12) { const { go } = kickPlan(s.kick), hit = kickMine(s.kick) !== good; if (n === 2) { expect(loadGame(saveGame(s)).kick).toEqual(s.kick); expect(kick(-1)).toBe(false); } expect(kick(hit ? go : (go + 1) % 3)).toBe(true); }
    expect(s.kick).toBeUndefined(); expect(k.stab).toBe(50 + (good ? KICK_STAB : 0)); expect(relation(s, p, foe)).toBe(good ? KICK_REL : KICK_REL_LOST); expect(s.events.at(-1)).toMatchObject({ type: 'kick', how: good ? 'won' : 'lost' });
  }
  openKick(s, foe); expect(kick(-1)).toBe(true); expect(s.kick).toBeUndefined();
});
it('Kommt im Frieden von allein, im Krieg nicht', () => {
  s.day = KICK_FIRST + 61; delete s.kickNext; delete s.asked; delete s.adventure; delete s.tales; declareWar(s, p, foe); kickStep(s); expect(s.kick).toBeUndefined();
  for (const w of [...s.wars]) if (w.a === p || w.b === p) makePeace(s, w.a, w.b); kickStep(s); expect(s.kick).toBeDefined(); s.day = s.kick!.until + 1; kickStep(s); expect(s.kick).toBeUndefined();
});
