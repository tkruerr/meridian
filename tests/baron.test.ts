// Baron Bluff: Hinweise, Wagnis, Folgen, und wie er zu Otto überläuft
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, baronAdvice, baronFits, baronFriend, baronFx, baronOpen, baronStep, createGame, loadGame, saveGame, tick, trickFoes, trickRest, tricksStep, BAR_IDS, BAR_REST, BAR_WINS, TRICK_REST, type BaronAct } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
const base = (() => { const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t); s.player = id('DEU'); tick(s); declareWar(s, id('POL'), s.player); s.events = []; tricksStep(s); const own = s.armies.find((a) => a.owner === s.player)!; for (const a of s.armies) if (a.owner === id('POL')) a.cell = own.cell; return saveGame(s); })();
function start(n = 0, wins = 0) {
  const s = loadGame(base), p = s.player;
  baronStep(s); Object.assign(s.baron!, { n, wins }); delete s.asked; s.day += 30; baronStep(s);
  return { s, p };
}
const act = (x: ReturnType<typeof start>, a: BaronAct, at = 0) => applyCommand(x.s, x.p, { t: 'baron', act: a, at });
it('Der erste Hinweis lässt zwei von vier Streichen übrig, der zweite nur den richtigen', () => {
  const seen = new Set<number>();
  for (let n = 0; n < 60; n++) {
    const { s } = start(n), b = s.baron!;
    expect(baronOpen(s)).toBe(true); expect(new Set(b.cand).size).toBe(4); expect(b.cand).toContain(b.id); seen.add(b.id!);
    expect(b.cand!.filter((i) => baronFits(s, i))).toHaveLength(2);
    b.known = 2; expect(b.cand!.filter((i) => baronFits(s, i))).toEqual([b.id]);
  }
  expect(seen.size).toBe(BAR_IDS.length);
});
it('Sofort richtig geraten: Karte, Befehlspunkte, und der Feind verliert den Mut', () => {
  const x = start(), foe = trickFoes(x.s)[0], was = foe.morale, k = x.s.countries[x.p]; k.cp = 10; x.s.tricks!.hand = [];
  expect(act(x, 'guess', x.s.baron!.id!)).toBe(true);
  expect(foe.morale).toBeLessThan(was); expect(k.cp).toBeGreaterThan(10); expect(x.s.tricks!.hand).toHaveLength(1);
  expect(x.s.baron!.wins).toBe(1); expect(act(x, 'ok')).toBe(true); expect(baronOpen(x.s)).toBe(false);
});
it('Falsch geraten kostet Moral oder Tempo', () => {
  for (let n = 0; n < 12; n++) {
    const x = start(n), b = x.s.baron!, own = x.s.armies.find((a) => a.owner === x.p)!, was = own.morale;
    act(x, 'guess', b.cand!.find((i) => i !== b.id)!); expect(b.out).toBe('hit');
    if (b.id! & 4) expect(own.morale).toBeLessThan(was); else expect(baronFx(x.s)!.speed).toBeLessThan(0);
  }
});
it('Warten bringt meistens den zweiten Hinweis, manchmal schlägt er vorher zu', () => {
  let clue = 0, hit = 0;
  for (let n = 0; n < 120; n++) {
    const x = start(n); expect(baronAdvice(x.s)![0]).toBe('wait'); expect(act(x, 'wait')).toBe(true); expect(act(x, 'wait')).toBe(false); expect(baronAdvice(x.s)).toBe(null);
    for (let i = 0; i < 5; i++) { x.s.day++; baronStep(x.s); }
    if (x.s.baron!.out === 'hit') hit++; else { clue++; const [a, at] = baronAdvice(x.s)!; act(x, a, at); expect(x.s.baron!.out).toBe('right'); }
  }
  expect(hit).toBeGreaterThan(25); expect(clue).toBeGreaterThan(60);
});
it('Beim dritten Mal zieht er den Hut und packt bei Otto mit an, und mit dem Frieden ist Ruhe', () => {
  const x = start(0, BAR_WINS - 1); expect(trickRest(x.s)).toBe(TRICK_REST);
  act(x, 'guess', x.s.baron!.id!); expect(x.s.baron!.card).toBe('hat'); expect(baronFriend(x.s)).toBe(true); expect(trickRest(x.s)).toBe(BAR_REST);
  act(x, 'ok'); x.s.day += 200; baronStep(x.s); expect(baronOpen(x.s)).toBe(false);
  const y = start(); for (const w of [...y.s.wars]) if (w.a === y.p || w.b === y.p) makePeace(y.s, w.a, w.b);
  baronStep(y.s); expect(baronOpen(y.s)).toBe(false); expect(loadGame(saveGame(y.s)).baron).toEqual(y.s.baron);
});
