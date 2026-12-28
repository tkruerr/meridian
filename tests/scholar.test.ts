// Forschungsbund: zwei befreundete Länder lernen voneinander, bis Krieg oder Zerwürfnis ihn beendet.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, researchRate, saveGame, scholarBlock, scholarCost, scholarCounsel, scholarGives, scholarMate, scholarPicks, TECHS, type GameState } from '../src/sim';
import { addRelation, relation } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';
import { LABS } from '../src/sim/techtree';
import { SCHOLAR_BASE, SCHOLAR_KNOWS, SCHOLAR_LEAVE, SCHOLAR_SAME, SCHOLAR_WAIT, scholarStep } from '../src/sim/scholar';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number; f: number } {
  const s = createGame(scn, 2), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), f = s.countries.find((c) => c.alive && c.id !== p && c.id > 20)!.id;
  s.countries[p].treasury = 1e4;
  s.countries[p].techs = []; s.countries[f].techs = [TECHS[0].id];
  for (const c of [p, f]) delete s.countries[c].research;
  addRelation(s, p, f, 50 - relation(s, p, f));
  return { s, p, f };
}

it('Ein guter Freund kann beitreten, ein Fremder nicht', () => {
  const { s, p, f } = start(), cost = scholarCost(s), rel = relation(s, p, f);
  addRelation(s, p, f, -40);
  expect(scholarBlock(s, f)).toBe('relation');
  expect(scholarPicks(s)).not.toContain(f);
  expect(applyCommand(s, p, { t: 'scholar', target: f })).toBe(false);
  addRelation(s, p, f, 40);
  expect(applyCommand(s, f, { t: 'scholar', target: p })).toBe(false); // nur der Spieler
  expect(applyCommand(s, p, { t: 'scholar', target: f })).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(1e4 - cost);
  expect(relation(s, p, f)).toBeGreaterThan(rel);
  expect(applyCommand(s, p, { t: 'scholar', target: f })).toBe(false); // nur ein Bund zugleich
  expect(loadGame(saveGame(s)).scholar).toEqual(s.scholar);
});
it('Beide lernen voneinander, Unbeteiligte nicht', () => {
  const { s, p, f } = start(), a = TECHS[0].id, b = TECHS[1].id, other = s.countries.find((c) => c.alive && c.id > 40 && c.id !== p && c.id !== f)!.id;
  s.countries[p].techs = [b];
  const alone = researchRate(s, p, a), his = researchRate(s, f, b), third = researchRate(s, other, a);
  applyCommand(s, p, { t: 'scholar', target: f });
  expect(researchRate(s, p, a) / alone).toBeCloseTo(1 + SCHOLAR_KNOWS);
  expect(researchRate(s, f, b) / his).toBeCloseTo(1 + SCHOLAR_KNOWS);
  expect(researchRate(s, other, a)).toBe(third);
  expect(researchRate(s, p, TECHS[2].id) / alone).toBeCloseTo(1 + SCHOLAR_BASE);
  s.countries[f].research = { id: TECHS[2].id, total: 100, left: 50 };
  expect(researchRate(s, p, TECHS[2].id) / alone).toBeCloseTo(1 + SCHOLAR_SAME);
});
it('Gesparte Tage zählen mit; Austritt kostet Beziehung und eine Pause', () => {
  const { s, p, f } = start();
  applyCommand(s, p, { t: 'scholar', target: f });
  s.countries[p].research = { id: TECHS[0].id, total: 1e4, left: 1e4 };
  for (let i = 0; i < 10; i++) scholarStep(s);
  expect(s.scholar!.got).toBeCloseTo(10 * SCHOLAR_KNOWS);
  const rel = relation(s, p, f);
  expect(applyCommand(s, p, { t: 'scholar', target: -1 })).toBe(true);
  expect(relation(s, p, f)).toBeCloseTo(rel + SCHOLAR_LEAVE);
  addRelation(s, p, f, 30);
  expect(scholarBlock(s, f)).toBe('wait');
  s.day += SCHOLAR_WAIT;
  expect(scholarBlock(s, f)).toBe('');
});
it('Ein Zerwürfnis beendet den Bund', () => {
  const { s, p, f } = start();
  applyCommand(s, p, { t: 'scholar', target: f });
  s.events = [];
  addRelation(s, p, f, -60);
  scholarStep(s);
  expect(scholarMate(s)).toBe(-1);
  expect(s.events.some((e) => e.type === 'scholar' && e.how === 'lost' && e.by === f)).toBe(true);
});
it('Am Ende des Baums hilft der Bund bei Durchbrüchen', () => {
  const { s, p, f } = start(), all = TECHS.map((x) => x.id), lab = LABS.filter((x) => !x.again);
  s.countries[p].techs = [...all]; s.countries[f].techs = [...all];
  updateStats(s);
  expect(scholarPicks(s)[0]).toBe(f);
  expect(scholarCounsel(s)).toBe(f);
  const alone = researchRate(s, p, lab[0].id);
  applyCommand(s, p, { t: 'scholar', target: f });
  expect(researchRate(s, p, lab[0].id) / alone).toBeCloseTo(1 + SCHOLAR_SAME);
  s.countries[f].labs = [lab[0].id];
  expect(researchRate(s, p, lab[0].id) / alone).toBeCloseTo(1 + SCHOLAR_KNOWS);
  expect(scholarGives(s, f, p)).toBe(1);
  s.countries[p].techs = all.slice(1); // wer noch nicht so weit ist, lernt erst die Technologie
  expect(scholarGives(s, f, p)).toBe(1);
  expect(researchRate(s, p, lab[1].id) / researchRate(s, p, all[0])).toBeCloseTo((1 + SCHOLAR_BASE) / (1 + SCHOLAR_KNOWS));
});
