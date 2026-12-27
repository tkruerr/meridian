// Emils Ideenkarten: ziehen, Serie, tauschen, Wirkung, Krieg
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, drawIdea, IDEA_FX, IDEA_HAND, IDEA_IDS, IDEA_PIG_DAYS, IDEA_REST, IDEA_START, ideaAdvice, ideaBlock, ideaGain, ideaNeighbors, ideaPower, ideasNews, ideasOpen, ideasStep, loadGame, mods, relation, saveGame, tick, type IdeaId } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { refreshMods } from '../src/sim/mods';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')); tick(s); s.day = 40; s.events = []; ideasStep(s); return { s, p, k: s.countries[p] }; }
const play = (x: ReturnType<typeof start>, id: IdeaId) => { x.s.ideas!.hand = [id]; x.s.ideas!.next = x.s.day; return applyCommand(x.s, x.p, { t: 'idea', id }); };
it('Eine Hand voll verschiedener Karten, Pause nach jeder, Tausch hält die Serie', () => {
  const x = start(), h = x.s.ideas!; expect(ideasOpen(x.s)).toBe(true); expect(new Set(h.hand).size).toBe(IDEA_START); expect(loadGame(saveGame(x.s)).ideas).toEqual(h);
  while (drawIdea(x.s)); expect(new Set(h.hand).size).toBe(IDEA_HAND); expect(ideaAdvice(x.s)).not.toBeNull();
  h.suit = 'heart'; h.run = 2; const old = h.hand[0]; expect(applyCommand(x.s, x.p, { t: 'idea', id: old, swap: true })).toBe(true); expect(h.hand).toHaveLength(IDEA_HAND); expect(h.hand).not.toContain(old); expect([h.suit, h.run, h.next]).toEqual(['heart', 2, x.s.day + IDEA_REST]); expect(ideaBlock(x.s, h.hand[0])).toBe('rest');
  h.hand = []; x.s.events = [{ type: 'tech', country: x.p, tech: 'energy' }]; ideasNews(x.s); expect(h.hand).toHaveLength(1);
});
it('Gleiche Farbe wird stärker, eine andere fängt neu an', () => {
  const x = start(); play(x, 'ice'); expect(ideaPower(x.s, 'party')).toBe(1.25); expect(ideaPower(x.s, 'market')).toBe(1); play(x, 'party'); play(x, 'cake'); expect(ideaPower(x.s, 'ice')).toBe(1.75); play(x, 'open'); play(x, 'ice'); expect(x.s.ideas!.run).toBe(4); play(x, 'market'); expect([x.s.ideas!.suit, x.s.ideas!.run, x.s.ideas!.best]).toEqual(['gold', 1, 4]);
});
it('Jede Karte tut, was darauf steht', () => {
  const x = start(), { s, p, k } = x;
  for (const id of Object.keys(IDEA_FX) as IdeaId[]) { delete s.ideas!.suit; delete s.ideas!.fx; refreshMods(s); const [key, v] = Object.entries(IDEA_FX[id]!.fx)[0] as ['income', number], was = mods(s, p)[key]; expect(play(x, id)).toBe(true); refreshMods(s); expect(mods(s, p)[key] - was).toBeCloseTo(v); }
  k.treasury = 100; let g = ideaGain(s, 'market'); play(x, 'market'); expect(k.treasury).toBeGreaterThan(100);
  k.treasury = 0; expect(play(x, 'pig')).toBe(false); k.treasury = 200; g = 0; expect(play(x, 'pig')).toBe(true); expect(k.treasury).toBeLessThan(200); expect(play(x, 'pig')).toBe(false); s.day += IDEA_PIG_DAYS; ideasStep(s); expect(k.treasury).toBeGreaterThan(200 + g);
  const c = ideaNeighbors(s)[0], r = relation(s, p, c); play(x, 'cake'); expect(relation(s, p, c)).toBeGreaterThan(r);
  k.manpower = 0; play(x, 'open'); expect(k.manpower).toBeGreaterThan(0);
  delete k.research; expect(play(x, 'night')).toBe(false); k.research = { id: 'energy', left: 100, total: 100 }; expect(play(x, 'night')).toBe(true); expect(k.research.left).toBeLessThan(100);
  const city = s.cities!.find((q) => s.owner[q.cell] === p)!; for (const q of s.cities!) delete q.job; expect(play(x, 'crane')).toBe(false); city.job = { b: 'university', done: s.day + 100 }; expect(play(x, 'crane')).toBe(true); expect(city.job!.done).toBeLessThan(s.day + 100);
  expect(IDEA_IDS).toHaveLength(12);
});
it('Im Krieg bleibt die Kiste zu', () => { const x = start(); declareWar(x.s, x.p, ideaNeighbors(x.s)[0]); expect(ideasOpen(x.s)).toBe(false); expect(play(x, 'ice')).toBe(false); expect(ideaAdvice(x.s)).toBeNull(); });
