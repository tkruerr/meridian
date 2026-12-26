// Raketenabwehr: lesbare Bahnen, Rakete wird aufgehalten, Wertung und Schaden, Automatik, Ende mit dem Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, SALVO_DAYS, SALVO_GAP, SALVO_LANES, SALVO_STAB, salvoOpen, salvoPath, salvoStep, salvoX, saveGame } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { strike } from '../src/sim/strikes';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), f = id('POL'), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'salvo', at });
const army = () => { const a = s.armies.find((q) => q.owner === p)!; a.cell = k.capital; return a; };
const fire = () => { delete s.salvo; delete s.salvoNext; delete s.asked; s.events.length = 0; s.countries[f].missiles = 1; s.countries[f].msReady = 0; return strike(s, f, 'missile', k.capital); };
const play = (hits: number) => { for (let i = 0; i < 3; i++) { const l = salvoPath(s.salvo!.seed, i).lane; expect(go(i < hits ? l : (l + 1) % SALVO_LANES)).toBe(true); } };
it('Jede Bahn landet im Bild in ihrem eigenen Viertel und weit genug vom Start', () => {
  const seen = new Set<number>();
  for (let n = 0; n < 400; n++) { const l = [0, 1, 2].map((i) => salvoPath(n, i)); expect(new Set(l.map((x) => x.lane)).size).toBe(3); for (const x of l) { seen.add(x.lane); expect(x.to).toBe(salvoX(x.lane)); expect(Math.abs(x.to - x.from)).toBeGreaterThan(150); expect(x.from).toBeGreaterThan(205); expect(x.from).toBeLessThan(795); expect(x.top).toBeLessThan(141); } }
  expect(seen.size).toBe(SALVO_LANES);
});
it('Eine Rakete auf eigenes Gebiet wartet auf den Spieler, danach gilt ein Abstand', () => {
  declareWar(s, f, p); const a = army(), men = a.strength; expect(fire()).toBe(true); expect(s.countries[f].missiles).toBe(0); expect(salvoOpen(s)).toBe(true); expect(a.strength).toBe(men);
  expect(s.events.map((e) => e.type)).toEqual(['salvo']); expect(loadGame(saveGame(s)).salvo).toEqual(s.salvo); expect(go(6)).toBe(false); expect(go(1.5)).toBe(false);
  play(3); expect(a.strength).toBe(men); expect(s.salvo).toBeUndefined(); expect(s.events.find((e) => e.type === 'strike')).toMatchObject({ shot: true, lost: 0 }); expect(s.events.at(-1)).toMatchObject({ type: 'salvo', how: 'done', n: 3 });
  s.countries[f].missiles = 1; s.countries[f].msReady = 0; delete s.asked; strike(s, f, 'missile', k.capital); expect(s.salvo).toBeUndefined(); s.day += SALVO_GAP;
});
it('Je mehr abgefangen, desto weniger Schaden', () => {
  const lost: number[] = []; for (const n of [0, 1, 2, 3]) { army().strength = 10000; k.stab = 50; fire(); play(n); expect(k.stab).toBe(50 + SALVO_STAB[n]); const e = s.events.find((x) => x.type === 'strike'); lost.push(e?.type === 'strike' ? e.lost : -1); }
  expect(lost[0]).toBeGreaterThan(lost[1]); expect(lost[1]).toBeGreaterThan(lost[2]); expect(lost[2]).toBeGreaterThan(0); expect(lost[3]).toBe(0);
});
it('Automatik nach Ablauf, und Frieden beendet den Alarm', () => {
  fire(); s.day += SALVO_DAYS + 1; salvoStep(s); expect(s.salvo).toBeUndefined(); expect(s.events.some((e) => e.type === 'strike')).toBe(true); expect(s.events.some((e) => e.type === 'salvo' && e.how === 'done')).toBe(false);
  fire(); expect(go(-1)).toBe(true); expect(s.salvo).toBeUndefined(); fire(); makePeace(s, p, f); s.events.length = 0; salvoStep(s); expect(s.salvo).toBeUndefined(); expect(s.events).toHaveLength(0);
});
