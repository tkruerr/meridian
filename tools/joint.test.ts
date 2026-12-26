// Bringt das gemeinsame Ziel etwas? Dieselben Kriege mit und ohne: fällt die genannte Stadt in 150 Tagen an uns oder den Helfer?
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, jointCities, relation, tick } from '../src/sim';
import { addRelation, openWar } from '../src/sim/diplomacy';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Gemeinsames Ziel', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), out: string[] = [];
  for (const [me, pal, foe] of [['LTU', 'POL', 'BLR'], ['PRT', 'ESP', 'MAR'], ['CZE', 'DEU', 'AUT'], ['URY', 'BRA', 'ARG'], ['GRC', 'TUR', 'BGR'], ['THA', 'VNM', 'MMR'], ['KEN', 'ETH', 'SDN'], ['AUT', 'ITA', 'HUN']]) {
    const r = [0, 1].map((nth) => [false, true].map((on) => {
      let won = 0;
      for (const seed of [3, 4, 5]) {
        const s = createGame(scn, seed, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(me)), a = id(pal), f = id(foe);
        s.truces = []; s.alliances = [{ a: Math.min(p, a), b: Math.max(p, a), since: 0 }]; s.guarantees = []; s.leagues = [];
        addRelation(s, p, a, 60 - relation(s, p, a)); openWar(s, p, f); openWar(s, a, f);
        const i = jointCities(s, f)[nth] ?? jointCities(s, f)[0], cell = s.cities![i].cell;
        if (on) applyCommand(s, p, { t: 'joint', city: i });
        for (let d = 0; d < 150; d++) { tick(s); const o = s.owner[cell]; if (o === p || o === a) { won++; break; } }
      }
      return won;
    }));
    out.push(`${me}+${pal} gegen ${foe}: Hauptstadt ohne ${r[0][0]} mit ${r[0][1]} | zweite Stadt ohne ${r[1][0]} mit ${r[1][1]} (von 3)`);
  }
  fs.writeFileSync('play-joint.txt', out.join('\n') + '\n');
}, 3600000);
