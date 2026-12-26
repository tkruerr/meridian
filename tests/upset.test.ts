// Umsturz: Rückhalt und Verdacht wachsen Schritt für Schritt; wer auffliegt, muss sich entscheiden, wer gewinnt, bestimmt die Regierung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, relation, saveGame, UPSET_ASK, UPSET_PICK, upsetAsk, upsetBlock, upsetLord, upsetOdds, upsetReady, type GameState, type UpsetAct } from '../src/sim';
import { allied, openWar } from '../src/sim/diplomacy';
import { atWar } from '../src/sim/state';
import { upsetEdge, upsetTick, UPSET_FROM } from '../src/sim/upset';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; upsetTick(s); } };
function game(tag = 'POL', target = 'CZE') {
  const s = createGame(scn, 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag)), foe = id(target), go = (act: UpsetAct, f?: number) => applyCommand(s, p, { t: 'upset', act, ...(f === undefined ? {} : { foe: f }) });
  s.day = UPSET_FROM; s.countries[p].treasury = 9999;
  return { s, p, foe, go };
}
it('Start kostet Gold und geht nicht bei Freunden, zu früh oder zweimal', () => {
  const { s, p, foe, go } = game();
  s.day = 10; expect(upsetBlock(s, foe)).toBe('early'); s.day = UPSET_FROM;
  expect(upsetBlock(s, p)).toBe('none');
  expect(go('start', foe)).toBe(true);
  expect(s.countries[p].treasury).toBeLessThan(9999);
  expect(go('start', foe)).toBe(false);
  expect(go('go')).toBe(false); // noch viel zu wenig Rückhalt
  expect(go('friend')).toBe(false);
  expect(go('rush')).toBe(false);
});
it('Schritte bringen Rückhalt und Verdacht, immer einer nach dem anderen', () => {
  const { s, foe, go } = game(); go('start', foe);
  const stab = s.countries[foe].stab ?? 60;
  expect(go('radio')).toBe(true); expect(go('fund')).toBe(false);
  run(s, 26);
  expect(s.upset!.doing).toBeUndefined();
  expect(s.upset!.v).toBeGreaterThan(15); expect(s.upset!.sus).toBeGreaterThan(5);
  expect(s.countries[foe].stab).toBeLessThan(stab);
  const sus = s.upset!.sus; go('hide'); run(s, 26); expect(s.upset!.sus).toBeLessThan(sus);
  const odds = upsetOdds(s); go('guard'); run(s, 31); expect(upsetOdds(s)).toBeGreaterThan(odds + 0.05);
});
it('Wer auffliegt, hat drei Wege; ohne Antwort geht es mit Nachteil weiter', () => {
  const { s, p, foe, go } = game(); go('start', foe);
  s.upset!.v = 60; s.upset!.sus = upsetEdge(s); const rel = relation(s, p, foe);
  run(s, 1); expect(upsetAsk(s)).toBe('out');
  expect(go('fund')).toBe(false);
  const again = loadGame(saveGame(s)); expect(upsetAsk(again)).toBe('out');
  run(s, UPSET_ASK + 1);
  expect(upsetAsk(s)).toBe(''); expect(s.upset!.out).toBeDefined(); expect(relation(s, p, foe)).toBeLessThan(rel);
  expect(applyCommand(again, p, { t: 'upset', act: 'pull' })).toBe(true); expect(again.upset).toBeUndefined();
  expect(upsetBlock(again, foe)).toBe('wait');
});
it('Gelingt es, endet sogar ein Krieg, und Freunde bleiben Freunde', () => {
  const { s, p, foe, go } = game(); go('start', foe); openWar(s, foe, p);
  let tries = 0;
  while (s.upset && !s.upset.won && tries++ < 60) { s.upset.v = 100; s.upset.guards = 2; s.day++; const save = saveGame(s); go('go'); if (!s.upset) Object.assign(s, loadGame(save)); }
  expect(upsetAsk(s)).toBe('won'); expect(atWar(s, p, foe)).toBe(false);
  expect(go('friend')).toBe(true);
  expect(allied(s, p, foe)).toBe(true); expect(relation(s, p, foe)).toBeGreaterThan(70); expect(s.pals).toEqual([foe]);
  expect(upsetBlock(s, foe)).not.toBe('');
});
it('Statthalter nur bei schwachen Ländern mit breitem Rückhalt, sonst freie Wahlen', () => {
  const { s, foe, go } = game(); go('start', foe);
  s.upset!.won = s.day; s.upset!.v = 50; expect(upsetLord(s)).toBe(false); expect(go('lord')).toBe(false);
  s.upset!.v = 95; for (const a of s.armies) if (a.owner === foe) a.strength = 10; s.stats[foe].armyStrength = 10;
  const t = loadGame(saveGame(s));
  if (upsetLord(s)) { expect(go('lord')).toBe(true); expect(s.countries[foe].overlord).toBe(s.player); }
  run(t, UPSET_PICK + 1); expect(t.upset).toBeUndefined(); expect(t.pals).toBeUndefined();
  expect(upsetReady(t)).toBe(false);
});
it('Ein gescheiterter Umsturz schadet und braucht eine lange Pause', () => {
  const { s, p, foe, go } = game(); go('start', foe); s.upset!.v = 41; s.countries[foe].stab = 90;
  const rel = relation(s, p, foe), threat = s.countries[p].threat;
  for (let i = 0; i < 60 && s.upset; i++) { const save = saveGame(s); go('go'); if (s.upset) { Object.assign(s, loadGame(save)); s.day++; } }
  expect(s.upset).toBeUndefined(); expect(relation(s, p, foe)).toBeLessThan(rel); expect(s.countries[p].threat).toBeGreaterThan(threat);
  expect(s.upsetNext! - s.day).toBeGreaterThan(300);
});
