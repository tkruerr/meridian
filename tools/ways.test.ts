// Welche Auswege gibt es wann? (nicht Teil der normalen Tests)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, cheapPeace, createGame, foeRatio, inTrouble, lostShare, sueBlock, sueList, tick, treatyBudget } from '../src/sim';

it('Frieden und sein Preis', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const [me, foe] of [['POL', 'DEU'], ['UKR', 'RUS'], ['ROU', 'UKR'], ['PRT', 'ESP'], ['BEL', 'FR1'], ['LBY', 'EGY']]) for (const seed of [1, 2]) {
    const s = createGame(scn, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(me)), f = id(foe);
    if (p < 0 || f < 0) { out.push(`${me}-${foe} fehlt`); continue; }
    for (let d = 0; d < 10; d++) tick(s);
    applyCommand(s, f, { t: 'declareWar', target: p });
    const a0 = s.stats[p].cells; let peace = -1, trouble = -1, end = 365; const bud: number[] = [], sues: string[] = [];
    for (let d = 0; d < 365; d++) {
      tick(s);
      if (!atWar(s, p, f)) { end = d; break; }
      if (trouble < 0 && inTrouble(s)) trouble = d;
      if (d % 30 === 0) bud.push(treatyBudget(s, p, f));
      if ([25, 60, 120].includes(d)) sues.push(`Tag ${d}: ${sueBlock(s, f) || (['land', 'gold', 'arms'] as const).map((k) => sueList(s, f, k)?.join('+') ?? 'nein').join(' / ')}`);
      if (peace < 0 && cheapPeace(s, f)) peace = d;
    }
    out.push(`${me}-${foe} ${seed}: Felder ${a0}→${s.stats[p].cells}, besetzt ${Math.round(lostShare(s) * 100)} %, Not ab ${trouble}, Frieden möglich ab ${peace}, Ende ${end}, Verhältnis ${foeRatio(s).toFixed(1)}, Guthaben ${bud.join(' ')}, ${sues.join('; ')}`);
  }
  fs.writeFileSync('play-ways.txt', out.join('\n') + '\n');
}, 900000);
