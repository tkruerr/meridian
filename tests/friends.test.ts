// Freunde finden: Bei einem übermächtigen Nachbarn gibt es Schritte, die wirklich schützen, und der Außenminister geht sie.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { FRIEND_NEAR } from '../src/sim/advice';
import { declareWar } from '../src/sim/actions';
import { power } from '../src/sim/ai-diplomacy';
import { openWar } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';
import { helpersOf, sideRatio } from '../src/sim/ways';
import { allianceAnswer, alliesOf, applyCommand, canAlly, cellDistance, createGame, defensePower, friendSteps, neighborRisk, peaceSteps, relation, shieldsOf, tick, wooTarget } from '../src/sim';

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
  expect(s.deputy!.log.every((x) => x.area === 'abroad' && (['mail', 'ferry', 'showdown', 'gears', 'ally', 'woo', 'league', 'offer', 'pleaAsk', 'chance', 'pinch', 'feud'].includes(x.topic) || x.topic === 'council' || (x.topic === 'work' && (x.act === 'lobby' || x.c !== undefined))))).toBe(true);
  expect(s.wars.some((w) => w.a === p)).toBe(false);
}, 60000);

it('empfiehlt als Schutz zuerst ein nahes Land, nicht eines am anderen Ende der Welt', () => {
  let far = 0, seen = 0;
  const s = createGame(scn, 5);
  s.relations.fill(60); // alle mögen sich: Es gibt überall Bündnispartner
  for (const c of s.countries) {
    s.player = c.id;
    const r = neighborRisk(s, c.id);
    if (!r || r.ally < 0) continue;
    seen++;
    const dist = (x: number) => cellDistance(s.countries[x].capital, s.countries[c.id].capital, s.W);
    const near = (x: number) => s.stats[c.id].neighbors.includes(x) || dist(x) <= FRIEND_NEAR;
    if (near(r.ally)) continue;
    far++;
    // Ist der Vorschlag weit weg, dann gab es kein starkes, nahes Land, das zustimmt
    for (const x of s.countries) if (x.id !== r.c && near(x.id) && power(s, x.id) >= 0.25 * defensePower(s, c.id) && canAlly(s, c.id, x.id)) expect(allianceAnswer(s, x.id, c.id).ok).toBe(false);
  }
  expect(seen).toBeGreaterThan(3);
  expect(far).toBeLessThan(seen / 4);
});
it('Kämpfen Verbündete mit, zahlt niemand für einen Frieden: Er wartet auf ihre Hilfe', () => {
  const { s, p } = start('GRC'), id = (t: string) => s.countries.findIndex((c) => c.tag === t), foe = id('TUR');
  for (let d = 0; d < 30; d++) tick(s);
  expect(declareWar(s, foe, p)).toBe(true);
  s.day += 200;
  const home = [...s.owner.keys()].filter((c) => s.owner[c] === p && s.core[c] === p && c !== s.countries[p].capital);
  for (const c of home.slice(0, Math.floor(home.length * 0.32))) s.owner[c] = foe;
  s.ownerVersion++; updateStats(s);
  const paid = () => [...peaceSteps(s)].filter((x) => x.act === 'sue' || (x.act === 'peace' && x.cmds.some((c) => c.t === 'treaty' && c.list.length))).length;
  expect(helpersOf(s)).toEqual([]);
  expect(paid()).toBeGreaterThan(0);
  const alone = sideRatio(s);
  openWar(s, id('ITA'), foe);
  expect(helpersOf(s)).toEqual([id('ITA')]);
  expect(sideRatio(s)).toBeLessThan(alone);
  expect(paid()).toBe(0);
});
it('Wer klar stärker ist, gibt in den ersten Monaten kein Land her, auch wenn ein Feind vor der Hauptstadt steht', () => {
  const steps = (days: number, foeMen: number) => {
    const { s, p } = start('DEU'), foe = s.countries.findIndex((c) => c.tag === 'DN1'), cap = s.countries[p].capital;
    s.alliances = []; s.day = 400; openWar(s, p, foe);
    [...s.landCells].filter((c) => s.owner[c] === p && c !== cap).slice(0, 40).forEach((c) => { s.owner[c] = foe; });
    s.ownerVersion++;
    for (const a of s.armies) { if (a.owner === p) a.strength = 20000; if (a.owner === foe) { a.strength = foeMen; a.cell = cap + 1; a.path = []; a.next = -1; } }
    updateStats(s); s.day += days;
    return [...peaceSteps(s)].filter((x) => x.act !== 'plea');
  };
  expect(steps(20, 9000)).toEqual([]);
  expect(steps(200, 9000).length).toBe(1); // nach Monaten ohne Wende
  expect(steps(20, 300000).length).toBeGreaterThan(0); // gegen einen weit Stärkeren sucht er weiter sofort einen Ausweg
});
