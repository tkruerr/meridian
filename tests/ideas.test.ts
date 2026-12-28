// Emils Ideenkarten: ziehen, Serie, tauschen, Wirkung, Krieg, Sternkarten
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, drawIdea, IDEA_FX, IDEA_HAND, IDEA_IDS, IDEA_PIG_DAYS, IDEA_REST, IDEA_START, ideaAdvice, ideaBlock, ideaGain, ideaNeighbors, ideaPower, ideasNews, ideasOpen, ideaAwe, MIX_FIRST, MIXES, mixGain, mixOf, mixOpen, ideasStep, STAR_AT, STAR_IDS, STAR_PICK, starsOpen, loadGame, mods, relation, saveGame, tick, type IdeaId } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { IDEA_WARM } from '../src/sim/ideas';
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
  for (const id of IDEA_IDS.filter((q) => IDEA_FX[q])) { delete s.ideas!.suit; delete s.ideas!.fx; refreshMods(s); const [key, v] = Object.entries(IDEA_FX[id]!.fx)[0] as ['income', number], was = mods(s, p)[key]; expect(play(x, id)).toBe(true); refreshMods(s); expect(mods(s, p)[key] - was).toBeCloseTo(v); }
  k.treasury = 100; let g = ideaGain(s, 'market'); play(x, 'market'); expect(k.treasury).toBeGreaterThan(100);
  k.treasury = 0; expect(play(x, 'pig')).toBe(false); k.treasury = 200; g = 0; delete s.ideas!.base; expect(play(x, 'pig')).toBe(true); expect(k.treasury).toBeLessThan(200); expect(play(x, 'pig')).toBe(false); s.day += IDEA_PIG_DAYS; ideasStep(s); expect(k.treasury).toBeGreaterThan(200 + g);
  const c = ideaNeighbors(s)[0], r = relation(s, p, c); play(x, 'cake'); expect(relation(s, p, c)).toBeGreaterThan(r);
  k.manpower = 0; play(x, 'open'); expect(k.manpower).toBeGreaterThan(0);
  delete k.research; expect(play(x, 'night')).toBe(false); k.research = { id: 'energy', left: 100, total: 100 }; expect(play(x, 'night')).toBe(true); expect(k.research.left).toBeLessThan(100);
  const city = s.cities!.find((q) => s.owner[q.cell] === p)!; for (const q of s.cities!) delete q.job; expect(play(x, 'crane')).toBe(false); city.job = { b: 'university', done: s.day + 100 }; expect(play(x, 'crane')).toBe(true); expect(city.job!.done).toBeLessThan(s.day + 100);
  expect(IDEA_IDS).toHaveLength(12);
});
it('Im Krieg bleibt die Kiste zu', () => { const x = start(); declareWar(x.s, x.p, ideaNeighbors(x.s)[0]); expect(ideasOpen(x.s)).toBe(false); expect(play(x, 'ice')).toBe(false); expect(ideaAdvice(x.s)).toBeNull(); });
it('Nach einigen Karten gibt es drei Sternkarten zur Wahl, eine bleibt für immer', () => {
  const x = start(); for (let i = 0; i < STAR_AT[0]; i++) { expect(starsOpen(x.s)).toBe(false); play(x, 'ice'); }
  const o = x.s.ideas!.offer!.ids; expect(new Set(o).size).toBe(STAR_PICK); expect(x.s.events).toContainEqual({ type: 'idea', how: 'gift' }); expect(loadGame(saveGame(x.s)).ideas).toEqual(x.s.ideas);
  expect(applyCommand(x.s, x.p, { t: 'star', id: STAR_IDS.find((q) => !o.includes(q))! })).toBe(false); expect(applyCommand(x.s, x.p, { t: 'star', id: o[1] })).toBe(true); expect(x.s.ideas!.stars).toEqual([o[1]]); expect(x.s.ideas!.hand).toContain(o[1]); expect(starsOpen(x.s)).toBe(false);
});
it('Sternkarten passen zu jeder Farbe und verändern die anderen', () => {
  const x = start(), h = x.s.ideas!, { s, p, k } = x; h.gifts = 99;
  expect(play(x, 'copy')).toBe(false); play(x, 'market'); let g = k.treasury; expect(play(x, 'copy')).toBe(true); expect(k.treasury).toBeGreaterThan(g); expect([h.suit, h.run]).toEqual(['gold', 2]);
  play(x, 'rainbow'); expect(ideaPower(s, 'ice')).toBe(1.75); play(x, 'ice'); expect([h.suit, h.run, h.wild]).toEqual(['heart', 4, undefined]);
  play(x, 'market'); play(x, 'twin'); expect(ideaPower(s, 'ice')).toBe(2); play(x, 'ice'); expect(ideaPower(s, 'night')).toBe(1);
  play(x, 'magnet'); expect(h.hand).toHaveLength(2);
  play(x, 'alarm'); expect(h.next).toBe(s.day); play(x, 'ice'); expect(h.next).toBe(s.day); play(x, 'ice'); expect(h.next).toBe(s.day); play(x, 'ice'); expect(h.next).toBe(s.day + IDEA_REST);
  expect(ideaAwe(s, p)).toBe(1); play(x, 'scare'); expect(ideaAwe(s, p)).toBeGreaterThan(1.1); expect(ideaAwe(s, p + 1)).toBe(1);
  play(x, 'gnome'); g = k.treasury; play(x, 'ice'); expect(k.treasury).toBeGreaterThan(g); g = k.treasury; play(x, 'jam'); expect(k.treasury).toBeGreaterThan(g);
});
it('Zwei passende Karten nacheinander ergeben eine geheime Kombi, beim ersten Mal doppelt', () => {
  const x = start(), { s, k } = x, i = mixOf('market', 'tidy'); expect(i).toBe(mixOf('tidy', 'market')); expect(new Set(MIXES.map((q) => [...q.pair].sort().join())).size).toBe(MIXES.length); s.ideas!.gifts = 99;
  play(x, 'tidy'); expect(mixOpen(s)).toBe(false); k.treasury = 0; play(x, 'market'); const once = mixGain(s, i); expect(mixOpen(s)).toBe(true); expect(s.ideas!.mix!.v).toBeCloseTo(once * MIX_FIRST, 0); expect(s.ideas!.found).toEqual([i]); expect(s.ideas!.hand).toHaveLength(1); expect(loadGame(saveGame(s)).ideas).toEqual(s.ideas);
  expect(applyCommand(s, x.p, { t: 'mix' })).toBe(true); expect(mixOpen(s)).toBe(false); play(x, 'rainbow'); play(x, 'tidy'); expect(mixOpen(s)).toBe(false); expect(s.ideas!.found).toEqual([i]); expect(s.events.filter((e) => e.type === 'idea' && e.how === 'mix')).toHaveLength(2);
});

it('Feste und Kuchen machen Nachbarn nicht beliebig freundlich', () => {
  const x = start(), { s, p } = x, n = s.countries.length, all = ideaNeighbors(s);
  for (const c of all) s.relations[p * n + c] = s.relations[c * n + p] = 28;
  s.relations[p * n + all[1]] = s.relations[all[1] * n + p] = 80;
  play(x, 'party');
  expect(relation(s, p, all[0])).toBe(IDEA_WARM); expect(relation(s, p, all[1])).toBe(80);
  s.ideas!.hand = ['party', 'cake']; s.ideas!.next = s.day;
  expect(ideaBlock(s, 'party')).toBe('friends'); expect(ideaBlock(s, 'cake')).toBe('');
});
