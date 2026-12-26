// Staatsbankett: Es gibt immer eine Lösung für alle Wünsche, Lohn und Schmollen, kommt nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FEAST_FIRST, FEAST_STAB, feastGuests, feastHits, feastStep, loadGame, openFeast, saveGame, wishOk } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const perms = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
const seat = (seats: number[]) => applyCommand(s, p, { t: 'feast', seats });
it('Nachbarn am runden Tisch', () => {
  const l = [1, 2, 3, 4, 5]; expect(wishOk({ k: 'pal', a: 1, b: 2 }, l)).toBe(true); expect(wishOk({ k: 'pal', a: 1, b: 5 }, l)).toBe(false); expect(wishOk({ k: 'feud', a: 1, b: 5 }, l)).toBe(true); expect(wishOk({ k: 'host', a: 5 }, l)).toBe(true); expect(wishOk({ k: 'host', a: 3 }, l)).toBe(false); expect(wishOk({ k: 'pal', a: 1, b: 9 }, l)).toBeUndefined();
});
it('Alle vier Wünsche gehen immer zugleich auf, aber nicht von allein', () => {
  for (let d = 1; d < 120; d += 3) { s.day = d; const g = feastGuests(s); expect(new Set(g).size).toBe(5); openFeast(s, g); const n = perms(g).filter((x) => feastHits(s.feast!, x) === 4).length; expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(40); expect(s.feast!.wishes.every((w) => w.a !== w.b)).toBe(true); }
});
it('Volle Zufriedenheit macht beliebt, Übergangene schmollen', () => {
  for (const good of [true, false]) {
    s.day = 60; s.relations.fill(0); openFeast(s, feastGuests(s)); expect(loadGame(saveGame(s)).feast).toEqual(s.feast); k.stab = 50; k.threat = 30; k.treasury = 1e3;
    const x = s.feast!, all = perms(x.guests).sort((a, b) => feastHits(x, b) - feastHits(x, a)), pick = good ? all[0] : all.at(-1)!; expect(seat([1, 2])).toBe(false); expect(seat([...x.guests.slice(0, 4), x.guests[0]])).toBe(false); expect(seat(pick)).toBe(true);
    expect(s.feast).toBeUndefined(); expect(k.stab).toBe(50 + (good ? FEAST_STAB : 0)); expect(k.threat < 30).toBe(good); expect(k.treasury).toBeLessThan(1e3); expect(relation(s, p, x.wishes[3].a) > 0 || !good).toBe(true); expect(s.events.at(-1)).toMatchObject({ type: 'feast', how: 'done', n: feastHits(x, pick) });
  }
  openFeast(s, feastGuests(s)); expect(seat([])).toBe(true); expect(s.feast).toBeUndefined();
});
it('Kommt im Frieden von allein, im Krieg nicht', () => {
  s.day = FEAST_FIRST + 4; delete s.feastNext; delete s.asked; delete s.adventure; const foe = s.stats[p].neighbors[0]; declareWar(s, p, foe); feastStep(s); expect(s.feast).toBeUndefined();
  for (const w of [...s.wars]) if (w.a === p || w.b === p) makePeace(s, w.a, w.b); feastStep(s); expect(s.feast).toBeDefined(); s.day = s.feast!.until + 1; feastStep(s); expect(s.feast).toBeUndefined();
});
