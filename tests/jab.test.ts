// Sticheleien des Widersachers: Der Spieler sucht den Ton, der ihn beeindruckt, und bekommt dafür am Ende einen Handschlag
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FEUD_DAYS, JAB_AT, JAB_IDS, JAB_OPEN, JAB_TONES, jabGuess, jabOpen, jabRumour, jabTaste, relation, tick, type JabTone } from '../src/sim';
import { feudBold, feudStep } from '../src/sim/feud';
import { hasTruce } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 4, foe = 'POL') {
  const s = createGame(scn, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('UKR')), f = id(foe);
  tick(s); s.alliances = []; s.guarantees = []; s.truces = [];
  s.feud = { foe: f, since: s.day, until: s.day + FEUD_DAYS, why: 'land' as never, act: 'none' };
  s.events = []; delete s.asked;
  return { s, p, f };
}
/** Spielt das Jahr durch und antwortet jedes Mal mit `pick`. */
function year(x: ReturnType<typeof start>, pick: (n: number) => JabTone | undefined) {
  const { s, p } = x, ids: string[] = [], how: string[] = [];
  for (let i = 0, n = 0; i <= FEUD_DAYS && s.feud; i++) {
    s.day++; s.events = []; delete s.asked; delete s.countries[x.f].plan;
    feudStep(s);
    if (jabOpen(s) && !ids.includes(s.feud!.jab!.card!)) { ids.push(s.feud!.jab!.card!); const t = pick(n++); if (t) expect(applyCommand(s, p, { t: 'jab', tone: t })).toBe(true); }
    for (const e of s.events) if (e.type === 'jab' && e.how !== 'start') how.push(e.how); else if (e.type === 'feud') how.push(e.how);
  }
  return { ids, how };
}
it('Drei verschiedene Frechheiten im Jahr; wer den Ton trifft, bekommt einen Handschlag', () => {
  const x = start(), want = jabTaste(x.s), rel = relation(x.s, x.p, x.f), r = year(x, () => want);
  expect(r.ids.length).toBe(JAB_AT.length);
  expect(new Set(r.ids).size).toBe(JAB_AT.length);
  expect(r.how.filter((h) => h === 'hit').length).toBe(JAB_AT.length);
  expect(r.how.at(-1)).toBe('bond');
  expect(relation(x.s, x.p, x.f)).toBeGreaterThan(rel + 30);
  expect(hasTruce(x.s, x.p, x.f)).toBe(true);
});
it('Wer nie den Ton trifft, wird verspottet; einmal getroffen genügt für ein ruhiges Ende', () => {
  const a = start(), bad = JAB_TONES.find((t) => t !== jabTaste(a.s))!;
  expect(year(a, () => bad).how.at(-1)).toBe('brag');
  const b = start(), want = jabTaste(b.s);
  expect(year(b, (n) => (n ? bad : want)).how.at(-1)).toBe('stood');
});
it('Schweigen zählt als gelassen, und doppelt antworten geht nicht', () => {
  const x = start(), { s, p } = x;
  s.day += JAB_AT[0]; feudStep(s);
  expect(jabOpen(s)).toBe(true);
  s.day += JAB_OPEN; feudStep(s);
  expect(s.feud!.jab!.n).toBe(1);
  expect(s.feud!.jab!.ok === 'cool' || s.feud!.jab!.bad?.[0] === 'cool').toBe(true);
  expect(applyCommand(s, p, { t: 'jab', tone: 'joke' })).toBe(false);
});
it('Wer Gerücht und Reaktion beachtet, schafft den Handschlag meistens', () => {
  let bond = 0, honest = 0, n = 0;
  const seen = new Set<JabTone>();
  for (const foe of ['POL', 'RUS', 'ROU', 'HUN', 'SVK', 'BLR', 'TUR', 'DEU']) for (const seed of [4, 5, 6]) {
    const x = start(seed, foe); n++;
    seen.add(jabTaste(x.s)); if (jabRumour(x.s) === jabTaste(x.s)) honest++;
    if (year(x, () => jabGuess(x.s)).how.at(-1) === 'bond') bond++;
  }
  expect(seen.size).toBe(3);
  expect(honest / n).toBeGreaterThan(0.55); expect(honest).toBeLessThan(n);
  expect(bond / n).toBeGreaterThan(0.75);
});
it('Respekt schreckt ab', () => {
  const x = start(), v = feudBold(x.s, x.f, x.p);
  x.s.feud!.jab = { n: 1, hits: 1, until: 0, ok: 'joke' };
  expect(feudBold(x.s, x.f, x.p)).toBeLessThan(v);
  expect(JAB_IDS.length).toBeGreaterThanOrEqual(JAB_AT.length);
});
