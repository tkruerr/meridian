// Eicht den Kriegsrat: viele Angriffe aus dem Startjahr, dazu die Lage vor dem Krieg und was 500 Tage später daraus wurde.
// Aufruf: SEEDS=1,2 npx vitest run --mode balance tools/council.test.ts; Ausgabe: play-council-*.txt (CSV)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, canDeclareWar, createGame, enemiesOf, power, tick, warJoiners, warOutlook } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), N = Number(process.env.N ?? 24);
it('Kriegsrat', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out = ['wer,gegen,seed,stark,allein,helfer,nachbarn,vorher,nachher,feinde'];
  for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) {
    let h = seed * 7919;
    const rnd = (n: number) => { h = (Math.imul(h, 1103515245) + 12345) & 0x7fffffff; return (h >> 8) % n; };
    for (let g = 0; g < N; g++) {
      const s = createGame(scn, seed * 100 + g), ids = s.countries.filter((c) => c.alive && c.overlord < 0 && s.stats[c.id].cells > 40 && s.stats[c.id].neighbors.length).map((c) => c.id);
      const p = (s.player = ids[rnd(ids.length)]);
      s.countries[p].treasury = 30 * s.stats[p].income;
      for (const area of ['eco', 'science', 'home', 'army'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
      const wait = 60 + rnd(300);
      for (let d = 0; d < wait; d++) tick(s);
      const near = s.stats[p].neighbors.filter((c) => canDeclareWar(s, p, c) && s.stats[c].cells > 15);
      if (!near.length || enemiesOf(s, p).length || !s.countries[p].alive) continue;
      const foe = near[rnd(near.length)], mine = power(s, p), a = s.stats[p].cells;
      const row = [s.countries[p].tag, s.countries[foe].tag, seed * 100 + g, warOutlook(s, foe).odds.toFixed(2), (mine / Math.max(1, power(s, foe))).toFixed(2), warJoiners(s, p, foe).length,
        (Math.max(0, ...s.stats[p].neighbors.filter((c) => c !== foe).map((c) => power(s, c))) / mine).toFixed(2)];
      applyCommand(s, p, { t: 'declareWar', target: foe });
      for (let d = 0; d < 500 && s.countries[p].alive; d++) {
        const free = s.armies.filter((x) => x.owner === p && !x.auto).map((x) => x.id);
        if (free.length) applyCommand(s, p, { t: 'auto', ids: free, on: true });
        tick(s);
      }
      out.push([...row, a, s.stats[p].cells, enemiesOf(s, p).length].join(','));
      fs.writeFileSync(`play-council-${process.env.SEEDS ?? '1'}.txt`, out.join('\n'));
    }
  }
  fs.writeFileSync(`play-council-${process.env.SEEDS ?? '1'}.txt`, out.join('\n'));
}, 3600000);
