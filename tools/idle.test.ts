// Was bringt es, die Armeen selbstständig kämpfen zu lassen? (nicht Teil der normalen Tests)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';

it('stehende gegen selbstständige Armeen', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const [me, foe] of [['POL', 'SVK'], ['DEU', 'BEL'], ['TUR', 'BGR'], ['ESP', 'PRT'], ['EGY', 'LBY'], ['IND', 'PAK'], ['BRA', 'ARG']]) for (const way of ['near', 'guard', 'attack', 'auto', 'guard+', 'attack+']) for (const seed of [1, 2]) {
    const s = createGame(scn, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(me)), f = id(foe);
    for (let d = 0; d < 10; d++) tick(s);
    applyCommand(s, f, { t: 'declareWar', target: p });
    if (way === 'near' || way.startsWith('attack')) applyCommand(s, p, { t: 'standing', mode: way === 'near' ? way : 'attack' });
    if (way.endsWith('+')) applyCommand(s, p, { t: 'muster', on: true });
    const a0 = s.stats[p].cells, b0 = s.stats[f].cells, on = s.wars.length;
    for (let d = 0; d < 180; d++) { if (way === 'auto' && d % 10 === 0) applyCommand(s, p, { t: 'auto', ids: s.armies.filter((a) => a.owner === p).map((a) => a.id), on: true }); tick(s); }
    out.push(`${me}-${foe} ${way} ${seed}: Kriege ${on}, eigene Felder ${a0}→${s.stats[p].cells}, Gegner ${b0}→${s.stats[f].cells}, Heer ${Math.round(s.stats[p].armyStrength / 1000)}k, Gold ${Math.round(s.countries[p].treasury)}, Einnahmen ${(s.stats[p].income - s.stats[p].upkeep).toFixed(2)}`);
  }
  fs.writeFileSync('play-idle.txt', out.join('\n') + '\n');
}, 900000);
