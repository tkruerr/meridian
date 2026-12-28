// Auskunft zum Gefecht: Die genannten Verluste müssen denen des Kampfes selbst entsprechen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, fightInfo, type GameState } from '../src/sim';
import { battleStep } from '../src/sim/war';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Krieg zwischen Deutschland und Polen, beide Heere treffen an der polnischen Hauptstadt aufeinander. */
function clash(own: number, foe: number) {
  const s: GameState = createGame(scn, 7), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), q = id('POL');
  applyCommand(s, p, { t: 'declareWar', target: q });
  const a = s.armies.filter((x) => x.owner === p && x.kind !== 'fleet').slice(0, own), b = s.armies.filter((x) => x.owner === q && x.kind !== 'fleet').slice(0, foe), at = s.countries[q].capital;
  for (const x of s.armies) if (!a.includes(x) && !b.includes(x) && x.kind !== 'fleet') x.cell = s.countries[x.owner === q ? id('BRA') : x.owner].capital;
  for (const x of [...a, ...b]) { delete x.rest; x.next = -1; x.retreating = false; }
  a.forEach((x, i) => (x.cell = at + [-1, s.W, 1][i])); b.forEach((x) => (x.cell = at));
  return { s, a, b, ids: new Set(a.map((x) => x.id)) };
}

it('nennt die Verluste beider Seiten so, wie der Kampf sie rechnet', () => {
  for (const [x, y] of [[1, 1], [2, 1], [1, 2]]) {
    const { s, a, b, ids } = clash(x, y);
    expect(a.length).toBe(x); expect(b.length).toBe(y);
    expect(fightInfo(s, ids)).toBeNull();
    battleStep(s); // erst jetzt stehen die Armeen im Gefecht
    a[0].stance = 'assault'; b[0].dig = 5; a[0].kind = 'art';
    const info = fightInfo(s, ids)!, men = (l: typeof a) => l.reduce((n, z) => n + z.strength, 0), own = men(a), foe = men(b);
    battleStep(s);
    expect(info.take).toBeCloseTo(own - men(a), 3);
    expect(info.deal).toBeCloseTo(foe - men(b), 3);
    expect(info.take).toBeGreaterThan(0);
  }
});

it('nennt Übermacht und Umfassung als Grund und sagt, wer zuerst weicht', () => {
  const { s, ids, a, b } = clash(3, 1);
  for (const x of a) x.strength = b[0].strength * 2;
  battleStep(s);
  const info = fightInfo(s, ids)!;
  expect(info.why.find((w) => w.k === 'men')!.v).toBeGreaterThan(3);
  expect(info.why.find((w) => w.k === 'flank')!.v).toBeGreaterThan(1);
  expect(info.why.find((w) => w.k === 'home')!.v).toBeLessThan(1);
  expect(info.foe).toBeLessThan(info.own);
});
