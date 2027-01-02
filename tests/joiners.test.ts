// Beistand unter Bots: Wer mit seinem Heer nichts ausrichten kann oder schon woanders kämpft, bleibt zu Hause. Freunde des Spielers kommen immer.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, warJoiners } from '../src/sim';
import { formAlliance, openWar } from '../src/sim/diplomacy';
import { vassalize } from '../src/sim/actions';
import { fellowRebels } from '../src/sim/ai-diplomacy';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start() { const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t); s.player = id('BRA'); tick(s); const [de, cz, at] = ['DEU', 'CZE', 'AUT'].map(id); formAlliance(s, cz, at); s.stats[de].armyStrength = 200000; s.stats[at].armyStrength = 60000; return { s, id, de, cz, at }; }

it('Ein winziges Heer zieht nicht gegen ein riesiges mit', () => {
  const { s, de, cz, at } = start(); expect(warJoiners(s, de, cz)).toEqual([at]); s.stats[at].armyStrength = 10000; expect(warJoiners(s, de, cz)).toEqual([]);
  s.player = cz; expect(warJoiners(s, de, cz)).toEqual([at]); s.player = de; expect(warJoiners(s, de, cz)).toEqual([at]);
});
it('Wer schon gegen zwei Länder kämpft, hat keine Hand frei', () => {
  const { s, id, de, cz, at } = start(); openWar(s, at, id('SVN')); expect(warJoiners(s, de, cz)).toEqual([at]); openWar(s, at, id('SVK')); expect(warJoiners(s, de, cz)).toEqual([]);
});
it('Vasallen und Lehnsherren stehen in der Pflicht', () => {
  const { s, id, de, cz } = start(), sk = id('SVK'); vassalize(s, sk, cz); expect(warJoiners(s, de, cz)).toContain(sk);
  // Wer gegen den Feind nichts ausrichtet, schickt seinem Herrn Männer, statt selbst Krieg zu führen (corps.test.ts)
  s.stats[sk].armyStrength = 100; expect(warJoiners(s, de, cz)).not.toContain(sk); expect(fellowRebels(s, sk)).toEqual([]);
});
