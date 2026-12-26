// Was erlebt man in einem Krieg? Fragen und eigene Kriegsmeldungen vom ersten Tag bis zum Frieden. PAIRS=DEU-POL,TUR-GRC
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { asks } from '../src/sim/pace';
import { applyCommand, createGame, enemiesOf, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Krieg', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const pair of (process.env.PAIRS ?? 'DEU-POL,TUR-GRC,EGY-LBY,ARG-CHL,ESP-MAR,THA-MMR,PAK-IRN,POL-BLR').split(',')) {
    const [a, b] = pair.split('-'), s = createGame(scn, 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(a)), f = id(b), line: string[] = [], n: Record<string, number> = {};
    for (let d = 0; d < 200; d++) tick(s);
    if (!applyCommand(s, p, { t: 'declareWar', target: f })) { out.push(`${pair}: kein Krieg möglich`); continue; }
    for (let i = 0; i < 4; i++) applyCommand(s, p, { t: 'recruit' });
    const from = s.day; let last = from, gap = 0;
    for (let d = 0; d < 700 && enemiesOf(s, p).length; d++) {
      if (d % 5 === 0) { const l = s.armies.filter((x) => x.owner === p && !x.auto).map((x) => x.id); if (l.length) applyCommand(s, p, { t: 'auto', ids: l, on: true }); }
      tick(s);
      let any = false;
      for (const e of s.events) { if (asks(e, p, s)) { any = true; line.push(`${s.day - from} ${e.type}${e.type === 'dilemma' ? ':' + e.kind : ''}`); } if ('a' in e || 'by' in e || 'country' in e) n[e.type] = (n[e.type] ?? 0) + 1; }
      if (any) { gap = Math.max(gap, s.day - last); last = s.day; }
    }
    out.push(`${pair}: ${s.day - from} Tage, F${s.stats[p].cells}, lebt ${s.countries[f].alive}, Stille ${gap} | ${line.join(', ')}`);
  }
  fs.writeFileSync('play-warask.txt', out.join('\n') + '\n');
}, 3_600_000);
