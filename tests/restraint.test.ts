// Maß halten: Die Schätzung der Bedrohung trifft zu, und der Kriegsrat und die Vorschläge halten sich daran.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bestTarget, calmCells, createGame, RESTRAINT_GAP, takeable, THREAT_COALITION, threatAfter, tick, warOutlook } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string) => { const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag)); return { s, p, id }; };

it('Die Schätzung trifft die Bedrohung nach einer echten Eroberung', () => {
  const { s, p, id } = start('DEU'), foe = id('POL');
  s.alliances = []; s.leagues = []; s.guarantees = []; s.armies = []; // ohne Heere holt sich niemand etwas zurück
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  for (let d = 0; d < 11; d++) tick(s);
  const list = s.landCells.filter((i) => s.owner[i] === foe && s.core[i] === foe).slice(0, 100), guess = threatAfter(s, p, list.length);
  for (let k = 0; k < 10; k++) { for (const i of list.slice(k * 10, k * 10 + 10)) s.owner[i] = p; s.ownerVersion++; for (let d = 0; d < 5; d++) { tick(s); s.armies = []; } }
  expect(guess).toBeGreaterThan(5);
  expect(Math.abs(s.countries[p].threat - guess)).toBeLessThan(2);
});
it('Wer die ruhige Grenze einhält, bleibt unter der Koalition', () => {
  const { s, p } = start('DEU');
  for (const threat of [0, 20, 40]) { s.countries[p].threat = threat; const n = calmCells(s, p); expect(threatAfter(s, p, n)).toBeLessThanOrEqual(THREAT_COALITION - RESTRAINT_GAP + 0.01); expect(threatAfter(s, p, n + 2)).toBeGreaterThan(THREAT_COALITION - RESTRAINT_GAP); }
  s.countries[p].threat = 60;
  expect(calmCells(s, p)).toBe(0);
});
it('Vorgeschlagen wird nur, was die Welt hinnimmt, und der Kriegsrat nennt die Grenze', () => {
  const { s, p } = start('TUR'), x = bestTarget(s, p)!, o = warOutlook(s, x.c);
  expect(o.land).toBe(takeable(s, p, x.c));
  expect(o.calm).toBeGreaterThanOrEqual(o.land / 2);
  s.countries[p].threat = 49;
  expect(bestTarget(s, p)).toBeNull();
  expect(warOutlook(s, x.c)).toMatchObject({ calm: 0 });
  expect(warOutlook(s, x.c).threat).toBeGreaterThan(THREAT_COALITION);
});
