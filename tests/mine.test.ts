// Eisenmangel: Fabriken allein dürfen die Welt nicht leerkaufen, und eigene Vorkommen sind ein Ausweg per Klick.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, mineBlock, mineCost, mineRemedy, saveGame, shortages, surplus, tick, type GameState } from '../src/sim';
import { MINE_EVERY, MINE_MAX, mineStep } from '../src/sim/mine';
import { deputyStep } from '../src/sim/deputy';
import { aiExtra } from '../src/sim/ai-world';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Deutschland (ein Eisenvorkommen) mit so vielen Panzern, dass Eisen fehlt. */
function start(tanks = 9): { s: GameState; p: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  const own = s.armies.find((a) => a.owner === p)!;
  for (let i = 0; i < tanks; i++) s.armies.push({ ...own, id: 90000 + i, kind: 'tank', path: [] });
  s.countries[p].treasury = 1e4;
  tick(s);
  return { s, p };
}

it('Voll ausgebaute Fabriken überall: Der Bedarf eines Großreichs bleibt unter seiner Förderung', () => {
  const { s, p } = start(0);
  for (const i of s.landCells) s.owner[i] = p;
  for (const c of s.cities!) c.b.factory = 3;
  updateStats(s);
  expect(s.stats[p].dem![2]).toBeGreaterThan(0);
  expect(surplus(s, p, 2)).toBeGreaterThan(0);
});
it('Ausbauen deckt den Mangel, kostet Gold und bleibt im Spielstand', () => {
  const { s, p } = start(3 * 2 + 1), k = s.countries[p], gold = k.treasury, cost = mineCost(s, p);
  expect(surplus(s, p, 2)).toBe(-1);
  expect(shortages(s, p)).toContain(2);
  expect(applyCommand(s, p, { t: 'mine', r: 2 })).toBe(true);
  expect(k.treasury).toBeCloseTo(gold - cost);
  expect(surplus(s, p, 2)).toBe(0);
  expect(mineBlock(s, p, 2)).toBe('enough'); // nicht auf Vorrat
  expect(applyCommand(s, p, { t: 'mine', r: 2 })).toBe(false);
  const back = loadGame(saveGame(s));
  tick(back);
  expect(back.stats[p].sup![2]).toBe(s.stats[p].sup![2]);
});
it('Der Vorschlag geht ganz durch, achtet auf Kasse und Grenze', () => {
  const { s, p } = start(30), x = mineRemedy(s, p)!;
  const iron = x.cmds.filter((c) => c.t === 'mine' && c.r === 2);
  expect(iron.length).toBe(MINE_MAX - 1);
  for (const c of x.cmds) expect(applyCommand(s, p, c)).toBe(true);
  expect(mineBlock(s, p, 2)).toBe('none');
  const poor = start(30);
  poor.s.countries[poor.p].treasury = 0;
  expect(mineBlock(poor.s, poor.p, 2)).toBe('gold');
  expect(mineRemedy(poor.s, poor.p)).toBeNull();
});
it('Ein kleines Minus an Eisen ist keine Warnung wert', () => {
  const { s, p } = start(3 * 2 + 1);
  s.countries[p].supply = [1, 1, 0.9];
  expect(shortages(s, p)).not.toContain(2);
});
it('Der Wirtschaftsminister baut aus, wenn niemand verkauft', () => {
  const { s, p } = start(3 * 2 + 1);
  s.relations.fill(-50);
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  s.day = 5 * Math.ceil(s.day / 5);
  deputyStep(s);
  expect(s.deputy!.log.some((l) => l.act === 'mine')).toBe(true);
  expect(surplus(s, p, 2)).toBe(0);
});
it('Wird Eisen weltweit knapp, erschließen andere Länder mehr, aber nie beim Spieler und nur bis zur Grenze', () => {
  const { s, p } = start(0), count = () => s.deposits!.filter(([r]) => r === 2).length, mine = s.deposits!.filter(([, c]) => s.owner[c] === p).length, before = count();
  const drain = () => { for (const c of s.countries) if (c.id !== p) s.stats[c.id].dem![2] = 99; };
  s.day = MINE_EVERY + 20; drain(); mineStep(s);
  expect(count()).toBeGreaterThan(before); // je mehr Länder Mangel leiden, desto mehr Vorkommen auf einmal
  for (let i = 0; i < 200; i++) { drain(); mineStep(s); }
  const per = new Map<number, number>();
  for (const [r, c] of s.deposits!) if (r === 2) per.set(c, (per.get(c) ?? 0) + 1);
  expect(Math.max(...per.values())).toBe(MINE_MAX);
  expect(s.deposits!.filter(([, c]) => s.owner[c] === p).length).toBe(mine);
});
it('Auch Bots mit voller Kasse helfen sich bei einem Mangel, ohne dem Spieler davon zu melden', () => {
  const run = (days: number) => {
    const { s, p } = start(9);
    s.player = -1; // jetzt führt die KI das Land
    for (const t of s.countries) if (t.id !== p) s.relations[p * s.countries.length + t.id] = s.relations[t.id * s.countries.length + p] = -50; // niemand verkauft
    const before = s.deposits!.filter(([r, c]) => r === 2 && s.owner[c] === p).length;
    s.events = [];
    for (let i = 0; i < 40; i++) { s.countries[p].treasury = days * s.stats[p].income; aiExtra(s, p, []); }
    return { more: s.deposits!.filter(([r, c]) => r === 2 && s.owner[c] === p).length - before, said: s.events.some((e) => e.type === 'mine') };
  };
  expect(run(200)).toEqual({ more: 2, said: false });
  expect(run(30).more).toBe(0);
});
