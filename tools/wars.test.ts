// Lohnen sich die vorgeschlagenen Kriege? Felder vor dem Krieg und ein Jahr nach Kriegsbeginn.
// Aufruf: TAGS=DEU,TUR SEEDS=7,8 npx vitest run --mode balance tools/wars.test.ts; Ausgabe: play-wars-<erstes Land>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bestTarget, createGame, findWar, tick, type DeputyArea } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Vorgeschlagene Kriege', () => {
  const tags = (process.env.TAGS ?? 'DEU,TUR').split(','), out: string[] = [], file = `play-wars-${tags[0]}.txt`; let sum = 0;
  for (const tag of tags) for (const seed of (process.env.SEEDS ?? '7,8,9').split(',').map(Number)) {
    const row: string[] = [];
    {
      const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
      for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
      for (let d = 0; d < 95; d++) tick(s);
      const x = bestTarget(s, p), at = s.stats[p].cells;
      if (!x) { row.push('kein Ziel'); continue; }
      const n0 = s.armies.filter((a) => a.owner === p).length;
      let war = -1, over = -1;
      for (let d = 0; d < 450 && (war < 0 || d < war + 365) && s.countries[p].alive; d++) {
        if (war < 0) { const cmds = [{ t: 'declareWar' as const, target: x.c }]; for (const c of cmds) applyCommand(s, p, c); war = findWar(s, p, x.c) ? d : -1; if (war < 0) break; }
        if (war >= 0) { const free = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id); if (free.length) applyCommand(s, p, { t: 'auto', ids: free, on: true }); }
        tick(s);
        if (war >= 0 && over < 0 && !findWar(s, p, x.c)) over = d - war;
      }
      sum += s.stats[p].cells / at;
      row.push(`${s.countries[x.c].tag} ${x.odds.toFixed(1)} A${n0} Start ${war} Dauer ${over} Felder ${at}→${s.stats[p].cells}`);
    }
    out.push(`${tag} ${seed}: ${row.join(' | ')}`);
    fs.writeFileSync(file, `${out.join('\n')}\nSumme ${sum.toFixed(2)}\n`);
  }
}, 3_600_000);
