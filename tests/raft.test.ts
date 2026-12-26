// Der Zoo zieht um: kürzester Weg, Missgeschicke, Wertung, kommt von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openRaft, RAFT_BEST, RAFT_DAYS, RAFT_FIRST, RAFT_OOPS, RAFT_STAB, RAFT_START, RAFT_TRIPS, raftEat, raftHome, raftMove, raftPicks, raftStep, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'raft', pick });
const WAY = [1, 3, 0, 1, 2, 3, 1], done = (n: number) => { expect(s.raft).toBeUndefined(); expect(k.stab).toBe(50 + RAFT_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'raft', how: 'done', n: Math.max(1, n) }); };
it('Der kürzeste Weg braucht sieben Fahrten', () => {
  let now = [[...RAFT_START]], n = 0; const seen = new Set([String(now[0])]);
  while (!now.some(raftHome)) { n++; now = now.flatMap((x) => raftPicks(x).map((q) => raftMove(x, q))).filter((x) => raftEat(x) < 0 && !seen.has(String(x)) && !!seen.add(String(x))); expect(now.length).toBeGreaterThan(0); }
  expect(n).toBe(RAFT_BEST);
});
it('Lohn nach Missgeschicken, der große Kahn hilft am Ende', () => {
  for (let oops = 0; oops < RAFT_OOPS; oops++) { k.stab = 50; openRaft(s, 4 + oops); expect(loadGame(saveGame(s)).raft).toEqual(s.raft); expect(go(4)).toBe(false); for (let i = 0; i < oops; i++) { expect(go(0)).toBe(true); expect(s.raft!.side).toEqual([...RAFT_START]); } for (const q of WAY) expect(go(q)).toBe(true); done([3, 2, 1][oops]); }
  k.stab = 50; openRaft(s, 4); for (let i = 0; i < RAFT_OOPS; i++) go(3); done(0);
  k.stab = 50; openRaft(s, 4); go(1); expect(go(0)).toBe(false); for (let i = 1; i < RAFT_TRIPS; i++) go(1); done(0);
  const e = s.events.length + 1; openRaft(s, 9); go(-1); expect(s.raft).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = RAFT_FIRST + 33; delete s.raftNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; raftStep(s); expect(s.raft).toBeDefined(); s.day += RAFT_DAYS + 1; raftStep(s); expect(s.raft).toBeUndefined();
});
