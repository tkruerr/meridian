// Blip: Absturz, zehn Nächte, Entdeckung, Abschied und Rettung in der Not
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { alienAdvice, alienFx, alienHere, alienOpen, alienStep, applyCommand, createGame, loadGame, relation, saveGame, tick, UFO_FIX, UFO_NIGHTS, UFO_PAL, UFO_SCENES, type AlienAct } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 4, tag = 'PRT') {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  tick(s); s.relSeed = seed; s.day = 6; delete s.asked; delete s.alien; s.countries[p].treasury = 1e5; alienStep(s); s.day = s.alien!.next + 60; s.events = []; alienStep(s);
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: AlienAct) => applyCommand(x.s, x.p, { t: 'alien', act: a });
const run = (x: Game) => { for (let i = 0; i < 40 && !alienOpen(x.s); i++) { x.s.day++; alienStep(x.s); } };
it('Absturz im eigenen Land, dann Nacht für Nacht ohne Wiederholung', () => {
  const x = start(), a = x.s.alien!;
  expect(a.card).toBe('crash'); expect(x.s.owner[a.cell!]).toBe(x.p); expect(alienHere(x.s)).toBe(false);
  expect(act(x, 'fix')).toBe(false); expect(act(x, 'hello')).toBe(true); expect(alienHere(x.s)).toBe(true);
  for (let i = 0; i < 4; i++) { run(x); expect(a.card).toBe('night'); expect(act(x, 'hide')).toBe(true); }
  expect(new Set(a.had).size).toBe(4); expect(a.hush).toBe(100);
  expect(loadGame(saveGame(x.s)).alien).toEqual(a);
});
it('Nur schrauben fliegt auf: hergeben, behalten oder allen sagen', () => {
  const caught = (): Game => { const x = start(); act(x, 'hello'); for (let i = 0; i < 9 && x.s.alien!.card !== 'seen'; i++) { run(x); x.s.alien!.scene = 6; act(x, 'fix'); } expect(x.s.alien!.card).toBe('seen'); return x; };
  let x = caught(); const c = x.s.alien!.who!, r = relation(x.s, x.p, c);
  expect(act(x, 'keep')).toBe(true); expect(relation(x.s, x.p, c)).toBeLessThan(r); expect(x.s.alien!.hush).toBeGreaterThan(0);
  x = caught(); act(x, 'show'); run(x); act(x, 'fix'); expect(x.s.alien!.hush).toBe(100);
  x = caught(); const g = x.s.countries[x.p].treasury; act(x, 'give'); expect(x.s.countries[x.p].treasury).toBeGreaterThan(g); expect(x.s.alien!.end).toBe('sold');
  for (let i = 0; i < 100; i++) { x.s.day++; alienStep(x.s); } expect(alienOpen(x.s)).toBe(false);
});
it('Der Rat des Ministers bringt Blip meist rechtzeitig heim, das Geschenk wirkt für immer', () => {
  let home = 0, pals = 0; const n = 12;
  for (let seed = 0; seed < n; seed++) {
    const x = start(seed * 91 + 3), a = x.s.alien!;
    for (let i = 0; i < 40 && !a.end; i++) { run(x); expect(act(x, alienAdvice(x.s))).toBe(true); }
    expect(a.end).toBe('home'); expect(a.night).toBeLessThanOrEqual(UFO_NIGHTS); expect(Object.values(alienFx(x.s)!).every((v) => v > 0)).toBe(true);
    if (!a.late) { home++; expect(a.fix).toBe(UFO_FIX); } if (a.pal) pals++;
  }
  expect(home).toBeGreaterThan(n * 0.6); expect(pals).toBeLessThan(n);
  expect(UFO_SCENES.length).toBeGreaterThanOrEqual(UFO_NIGHTS);
});
it('Ein guter Freund kommt in der Not genau einmal zurück', () => {
  const x = start(), { s, p } = x; Object.assign(s.alien!, { night: 9, end: 'home', love: UFO_PAL, gift: 'shell', pal: true, fix: 6 }); delete s.alien!.card;
  const foe = s.stats[p].neighbors[0], army = s.armies.find((a) => a.owner === foe && a.kind !== 'fleet')!;
  alienStep(s); expect(alienOpen(s)).toBe(false);
  applyCommand(s, p, { t: 'declareWar', target: foe } as never); if (!s.wars.length) throw new Error('kein Krieg');
  army.cell = s.countries[p].capital; army.retreating = false; const was = army.strength;
  alienStep(s); expect(s.alien!.card).toBe('back'); expect(army.strength).toBeCloseTo(was / 2);
  expect(act(x, 'ok')).toBe(true); alienStep(s); expect(alienOpen(s)).toBe(false); expect(army.strength).toBeCloseTo(was / 2);
});
