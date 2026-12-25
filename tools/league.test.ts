// Staatenbünde in der KI-Welt: SEED=1 YEARS=8 npx vitest run --mode balance tools/league.test.ts → league-<seed>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Bünde', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const seed = Number(process.env.SEED ?? 1), s = createGame(buildScenario(rd('modern'), rd('modern-extras')), seed), out: string[] = [], n: Record<string, number> = {};
  const t0 = performance.now(), days = 365 * Number(process.env.YEARS ?? 8);
  for (let d = 1; d <= days; d++) {
    tick(s);
    for (const e of s.events) { const k = e.type === 'league' ? 'bund:' + e.phase : e.type; if (['war', 'eliminated', 'vassalized', 'roleTaken'].includes(k) || k.startsWith('bund')) n[k] = (n[k] ?? 0) + 1; }
    if (d % 365 === 0) out.push(`Jahr ${d / 365}: ${JSON.stringify(n)} | ${(s.leagues ?? []).map((l) => `${l.members.map((m) => s.countries[m].tag).join('+')} ${l.focus} ${Math.round(l.coh)}`).join(', ')} | Rollen ${JSON.stringify(s.cities!.reduce<Record<string, number>>((m, c) => { if (c.role) m[c.role] = (m[c.role] ?? 0) + 1; return m; }, {}))}`);
  }
  out.push(`${((performance.now() - t0) / days).toFixed(1)} ms/Tag`);
  fs.writeFileSync(`league-${seed}.txt`, out.join('\n') + '\n');
}, 600000);
