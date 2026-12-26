// Alte Schatzkarte: Umrisse stimmen mit der Karte überein, Antworten sind eindeutig, Wertung, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openQuest, QUEST_CELLS, QUEST_DAYS, QUEST_FIRST, QUEST_HINTS, QUEST_OPTS, QUEST_STAB, QUEST_STOPS, questShape, questStep, questStops, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'quest', pick });
it('Umriss: nur eigenes Land, zusammenhängend auch über den Kartenrand', () => {
  const de = questShape(s, p); expect(de.length).toBeGreaterThan(QUEST_CELLS); for (const [x, y] of de) expect(s.owner[y * s.W + (((x % s.W) + s.W) % s.W)]).toBe(p);
  const ru = questShape(s, s.countries.findIndex((c) => c.tag === 'RUS')), xs = ru.map((q) => q[0]); expect(new Set(xs).size).toBe(Math.max(...xs) - Math.min(...xs) + 1);
});
it('Drei verschiedene Länder, je vier Antworten, das erste vom eigenen Kontinent', () => {
  const all = new Set<number>(), a = performance.now();
  for (let n = 0; n < 40; n++) { const l = questStops(s, n * 73); expect(l).toHaveLength(QUEST_STOPS); expect(new Set(l.map((x) => x.c)).size).toBe(QUEST_STOPS); expect(s.countries[l[0].c].continent).toBe(k.continent); for (const x of l) { all.add(x.c); expect(new Set(x.opts).size).toBe(QUEST_OPTS); expect(x.opts).toContain(x.c); expect(x.opts).not.toContain(p); } }
  expect(all.size).toBeGreaterThan(20); expect((performance.now() - a) / 40).toBeLessThan(60);
});
it('Lohn nach Fehlern', () => {
  for (const [hints, miss, n] of [[0, 0, 3], [1, 2, 2], [2, 4, 1]]) {
    k.stab = 50; const gold = k.treasury; expect(openQuest(s, 7 + n)).toBe(true); const x = s.quest!; expect(loadGame(saveGame(s)).quest).toEqual(x); expect(go(p)).toBe(false); let m = miss;
    for (let i = 0; i < hints; i++) expect(go(-2)).toBe(true); if (hints === QUEST_HINTS) expect(go(-2)).toBe(false);
    for (const q of x.stops) { for (const w of q.opts) if (w !== q.c && m > 0) { m--; expect(go(w)).toBe(true); expect(go(w)).toBe(false); } expect(go(q.c)).toBe(true); }
    expect(s.quest).toBeUndefined(); expect(k.stab).toBe(50 + QUEST_STAB[n]); expect(k.treasury).toBeGreaterThan(gold); expect(s.events.at(-1)).toMatchObject({ type: 'quest', how: 'done', n });
  }
  openQuest(s, 9); const e = s.events.length; go(-1); expect(s.quest).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein, geht nach der Frist oder wenn ein gesuchtes Land verschwindet', () => {
  s.day = Math.ceil(QUEST_FIRST / 5) * 5 + 4; delete s.questNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; questStep(s); expect(s.quest).toBeDefined(); questStep(s); expect(s.quest).toBeDefined();
  const c = s.countries[s.quest!.stops[1].c]; c.alive = false; questStep(s); expect(s.quest).toBeUndefined(); c.alive = true; openQuest(s, 4); s.day += QUEST_DAYS + 1; questStep(s); expect(s.quest).toBeUndefined();
});
