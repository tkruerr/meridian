// Was bringen die Zugvorschläge im Krieg? Stehende Truppen, Verteidigen, Vorschläge und Selbstlauf im Vergleich (nicht Teil der normalen Tests).
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
import { bestGuard, bestStrike } from '../src/ui/tactics';

it('Felder nach 300 Tagen Krieg', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const seed of [3, 4]) for (const [me, foe] of [['POL', 'LTU'], ['ITA', 'AUT'], ['EGY', 'SDN'], ['ARG', 'CHL'], ['TUR', 'SYR']]) {
    const row: string[] = [];
    for (const way of ['near', 'near+', 'guard+', 'attack', 'attack+']) {
      const s = createGame(scn, seed), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id(me));
      if (id(foe) < 0 || p < 0) { row.push('fehlt'); break; }
      tick(s);
      applyCommand(s, p, { t: 'declareWar', target: id(foe) });
      applyCommand(s, p, { t: 'standing', mode: way.replace('+', '') as 'near' });
      const a = s.stats[p].cells;
      let n = 0, g = 0;
      for (let d = 0; d < 300 && s.countries[p].alive; d++) {
        if (way.endsWith('+')) {
          const x = bestGuard(s); if (x && applyCommand(s, p, { t: 'move', ids: x.ids, cell: x.cell })) g++;
          const y = bestStrike(s); if (y && applyCommand(s, p, { t: 'move', ids: y.ids, cell: y.cell })) n++;
        }
        tick(s);
      }
      row.push(`${way} ${s.stats[p].cells - a} (Heer ${Math.round(s.stats[p].armyStrength / 1000)}, Züge ${n}/${g})`);
    }
    out.push(`${me}-${foe}: ${row.join(' | ')}`);
  }
  fs.writeFileSync('play-tactics.txt', out.join('\n') + '\n');
}, 1800000);
