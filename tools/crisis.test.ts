// Verlauf der Weltkrisen (nicht Teil der normalen Tests):
// KIND=climate FROM=30 npx vitest run --mode balance tools/crisis.test.ts  → crisis-<kind>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, type CrisisKind } from '../src/sim';
import { startCrisis } from '../src/sim/crisis';

it('Krise', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 1));
  const kind = (process.env.KIND ?? 'climate') as CrisisKind, out: string[] = [];
  for (let d = 0; d < Number(process.env.FROM ?? 30); d++) tick(s);
  const ok = startCrisis(s, kind), x = s.crisis, n = { war: 0, unrest: s.events.filter((e) => e.type === 'unrest').length, revolt: 0, coalition: 0, revoltQuelled: 0 };
  out.push(`Start ${ok}, ${JSON.stringify(x)}, Beiträge ${[0, 1, 2].map((v) => s.countries.filter((c) => c.alive && c.aid === v).length)}`);
  for (let d = 0; d < 1100 && s.crisis === x && x; d++) {
    tick(s);
    for (const e of s.events) { if (e.type in n) n[e.type as keyof typeof n]++; if (e.type === 'crisis') out.push(`Tag ${d}: ${JSON.stringify(e)}`); }
    if (d % 180 === 0) out.push(`Tag ${d}: ${x.fund !== undefined ? `Fonds ${Math.round((100 * x.fund) / x.goal!)} %` : ''}${x.arg !== undefined ? `Vormacht ${s.countries[x.arg].tag} ${s.stats[x.arg].cells} Felder, Kriege ${s.wars.filter((w) => w.a === x.arg || w.b === x.arg).length}` : ''}`);
  }
  out.push(JSON.stringify(n));
  fs.writeFileSync(`crisis-${kind}.txt`, out.join('\n') + '\n');
}, 600000);
