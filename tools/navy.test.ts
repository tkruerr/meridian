// Seekrieg in Zahlen (nicht Teil der normalen Tests): wie oft Flotten blockieren, kapern und Geleit fahren.
// YEARS=6 SEED=1 npx vitest run --mode balance tools/navy.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
it('Seekrieg', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 1));
  for (let y = 1; y <= Number(process.env.YEARS ?? 6); y++) {
    let hurt = 0, worst = 0, prey = 0, best = 0;
    const jobs = { block: 0, raid: 0, guard: 0 };
    for (let d = 0; d < 365; d++) {
      tick(s); s.events.length = 0;
      if (d % 5) continue;
      for (const c of s.countries) {
        if (c.blockade) { hurt++; worst = Math.max(worst, c.blockade); }
        if (c.prey) { prey++; best = Math.max(best, Math.min(0.15, c.prey / Math.max(0.01, s.stats[c.id].income))); }
      }
      for (const a of s.armies) if (a.kind === 'fleet' && s.wars.some((w) => w.a === a.owner || w.b === a.owner)) jobs[a.job ?? 'block']++;
    }
    console.log(`Jahr ${y}: Länder unter Druck im Mittel ${(hurt / 73).toFixed(1)}, höchstens ${(worst * 100).toFixed(0)} %; Kaperer mit Beute ${(prey / 73).toFixed(1)}, höchstens ${(best * 100).toFixed(0)} % des Einkommens; Flotten im Krieg ${Object.entries(jobs).map(([k, v]) => `${k} ${(v / 73).toFixed(1)}`).join(', ')}`);
  }
});
