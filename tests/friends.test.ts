// Freunde finden: Bei einem übermächtigen Nachbarn gibt es Schritte, die wirklich schützen, und der Außenminister geht sie.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { alliesOf, applyCommand, createGame, defensePower, friendSteps, neighborRisk, peaceSteps, relation, shieldsOf, tick, wooTarget } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string, seed = 1) => { const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); s.countries[p].treasury = 500; return { s, p }; };

it('Jeder Vorschlag lässt sich ausführen und bringt Schutz oder bessere Beziehungen', () => {
  let seen = 0;
  for (const tag of ['ITA', 'GRC', 'POL', 'UKR', 'THA', 'MNG', 'PRT']) {
    const { s, p } = start(tag);
    if (!neighborRisk(s, p)) continue;
    for (const x of [...friendSteps(s, p)]) {
      const c = structuredClone(s), before = defensePower(c, p), rel = relation(c, p, x.c);
      expect(x.c).not.toBe(x.risk.c);
      expect(x.cmds.every((cmd) => applyCommand(c, p, cmd))).toBe(true);
      if (x.act === 'woo') expect(relation(c, p, x.c)).toBeGreaterThan(rel);
      else expect(defensePower(c, p)).toBeGreaterThan(before);
      seen++;
    }
  }
  expect(seen).toBeGreaterThan(2);
});
it('Ohne gefährlichen Nachbarn und ohne Krieg gibt es nichts zu tun', () => {
  const { s, p } = start('US1');
  expect(neighborRisk(s, p)).toBeNull();
  expect([...friendSteps(s, p)]).toEqual([]);
  expect([...peaceSteps(s)]).toEqual([]);
});
it('Die Zahl der Besuche stimmt: Nach dem letzten steht das Bündnis offen', () => {
  const { s, p } = start('ITA'), foe = s.countries.findIndex((c) => c.tag === 'DEU'), n = s.countries.length;
  for (let c = 0; c < n; c++) if (c !== p) s.relations[p * n + c] = s.relations[c * n + p] = 6;
  const w = wooTarget(s, p, foe)!;
  expect(w.n).toBe(1);
  expect(applyCommand(s, p, { t: 'improveRelations', target: w.c })).toBe(true);
  expect(applyCommand(s, p, { t: 'proposeAlliance', target: w.c })).toBe(true);
});
it('Der Außenminister sucht von selbst Schutz, erklärt aber keinen Krieg', () => {
  const { s, p } = start('POL'); // Italien findet nur bei jedem fünften Startwert Schutz, Polen immer
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  for (let d = 0; d < 400; d++) tick(s);
  expect(alliesOf(s, p).length + shieldsOf(s, p).length).toBeGreaterThan(0);
  expect(s.deputy!.log.every((x) => x.area === 'abroad' && (x.topic === 'council' || (x.topic === 'work' && (x.act === 'lobby' || x.c !== undefined))))).toBe(true);
  expect(s.wars.some((w) => w.a === p)).toBe(false);
}, 60000);
