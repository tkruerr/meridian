// Epochen in der KI-Welt: SEED=1 YEARS=9 npx vitest run --mode balance tools/era.test.ts → era-<seed>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, eraRanking, tick, TITLES } from '../src/sim';

it('Epochen', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const seed = Number(process.env.SEED ?? 1), s = createGame(buildScenario(rd('modern'), rd('modern-extras')), seed), out: string[] = [];
  for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 9); d++) {
    if (d % 1460 === 0) for (const id of TITLES) out.push(`Tag ${d} ${id}: ${eraRanking(s, id).slice(0, 12).map((x) => `${s.countries[x.id].tag} ${x.v.toFixed(1)}`).join(', ')}`);
    tick(s);
  }
  fs.writeFileSync(`era-${seed}.txt`, out.join('\n') + '\n');
}, 600000);
