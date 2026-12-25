// Wachstum: Wie entwickelt sich ein friedliches Land, das fleißig ausbaut, gegenüber einem untätigen und der Welt?
// npx vitest run --mode balance tools/growth.test.ts (TAGS=DEU,POL YEARS=8 POLICY=build|idle), schreibt growth.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, TECHS, tick } from '../src/sim';
import { spend } from '../src/sim/ai-economy';
import { DEFAULT_PARAMS, paramsOf } from '../src/sim/ai-params';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Wachstum', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,POL,EST').split(',')) for (const policy of (process.env.POLICY ?? 'build,idle').split(',')) {
    const s = createGame(scn, 1), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), k = s.countries[p];
    const inc0 = s.stats[p].income, rows: string[] = [], n: Record<string, number> = {};
    const rank = () => 1 + s.countries.filter((c) => c.alive && s.stats[c.id].income > s.stats[p].income).length;
    const world = () => s.stats.reduce((a, x) => a + x.income, 0), w0 = world();
    while (k.alive && s.day <= 365 * Number(process.env.YEARS ?? 8)) {
      if (s.day % 365 === 0) rows.push(`J${s.day / 365} ×${(s.stats[p].income / inc0).toFixed(2)} Netto ${(s.stats[p].income - s.stats[p].upkeep).toFixed(1)} Kasse ${Math.round(k.treasury / s.stats[p].income)}T Rang ${rank()} Stab ${Math.round(k.stab ?? 0)} Welt ×${(world() / w0).toFixed(2)}`);
      tick(s);
      for (const e of s.events) if (['cityBuilt', 'invested', 'projectBuilt', 'researched', 'techDone'].includes(e.type) && (e as { country?: number }).country === p) n[e.type] = (n[e.type] ?? 0) + 1;
      if (s.showdown) applyCommand(s, p, { t: 'showdown', act: 'yield' });
      if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 1 });
      if (policy === 'build') {
        if (s.ambitionOffer?.length) applyCommand(s, p, { t: 'ambition', id: s.ambitionOffer[0] });
        if (!k.research) for (const x of TECHS) if (applyCommand(s, p, { t: 'research', id: x.id })) break;
        spend(s, p, false, paramsOf(s, p) ?? DEFAULT_PARAMS);
      }
    }
    out.push(`== ${tag} ${policy} ${JSON.stringify(n)} ${k.alive ? '' : 'gefallen Tag ' + s.day}`, ...rows);
  }
  fs.writeFileSync('growth.txt', out.join('\n') + '\n');
}, 1e6);
