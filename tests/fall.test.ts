// Ein Großreich zerbricht: verschwundene Länder kehren zurück, der Spieler wählt seine Seite
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FALL_ACTS, fallBlock, fallPick, fallStep, YOUNG_REL, hasTruce, relation, startFall, tick } from '../src/sim';
import { updateStats } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('ITA')), h = id('DEU'), lands = [id('AUT'), id('CZE'), id('POL')];
  for (let i = 0; i < 10; i++) tick(s);
  for (const x of lands) {
    for (const i of s.landCells) if (s.owner[i] === x) s.owner[i] = h;
    s.countries[x].alive = false; s.countries[x].fellOn = s.day - 3000;
    s.armies = s.armies.filter((a) => a.owner !== x);
  }
  s.ownerVersion++; updateStats(s);
  s.countries[p].treasury = 500; s.events = []; delete s.asked;
  return { s, p, h, lands };
}
it('Das Reich mit den meisten einverleibten Völkern zerbricht, die alten Länder stehen wieder auf', () => {
  const { s, h, lands } = start(), cells = s.stats[h].cells;
  expect(fallPick(s)!.holder).toBe(h);
  expect(startFall(s)).toBe(true);
  for (const x of lands) { expect(s.countries[x].alive).toBe(true); expect(s.stats[x].cells).toBeGreaterThan(0); expect(hasTruce(s, x, h)).toBe(true); }
  expect(s.stats[h].cells).toBeLessThan(cells);
  for (let i = 0; i < 30; i++) tick(s);
  for (const x of lands) expect(s.countries[x].alive).toBe(true);
});
it('Jede Antwort wirkt einmal, ohne Antwort verfällt die Frage', () => {
  for (const act of FALL_ACTS) {
    const { s, p, h, lands } = start();
    startFall(s);
    const young = relation(s, p, lands[0]), old = relation(s, p, h);
    expect(fallBlock(s, act)).toBe('');
    expect(applyCommand(s, p, { t: 'fall', act })).toBe(true);
    expect(applyCommand(s, p, { t: 'fall', act })).toBe(false);
    if (act === 'free') expect(relation(s, p, lands[0])).toBeGreaterThanOrEqual(Math.min(100, young + YOUNG_REL));
    if (act === 'help') expect(relation(s, p, h)).toBeGreaterThan(old);
    if (act === 'grab') expect(s.claims!.some((x) => x.a === p && x.b === h)).toBe(true);
  }
  const { s } = start();
  startFall(s); s.day = s.fall!.until; fallStep(s);
  expect(s.fall).toBeUndefined();
});
