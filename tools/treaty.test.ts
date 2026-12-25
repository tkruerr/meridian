// Kennzahlen zu Kriegen, Verträgen und Ultimaten (nicht Teil der normalen Tests):
// YEARS=8 SEED=1 npx vitest run --mode balance tools/treaty.test.ts  → treaty-<seed>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Verträge', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 1));
  const n: Record<string, number> = {};
  const add = (k: string) => { n[k] = (n[k] ?? 0) + 1; };
  const t0 = Date.now(), days = 365 * Number(process.env.YEARS ?? 8);
  for (let d = 0; d < days; d++) {
    tick(s);
    for (const e of s.events as { type: string; list?: string[]; phase?: string; what?: string }[]) {
      if (['war', 'peace', 'eliminated', 'treaty', 'freed', 'revolt', 'vassalized', 'coalition'].includes(e.type)) add(e.type);
      if (e.type === 'treaty') for (const c of e.list!) add('  ' + c.split(':')[0]);
      if (e.type === 'ultimatum') { add('ultimatum ' + e.phase); if (e.phase === 'sent') add('  ult ' + e.what!.split(':')[0]); }
    }
  }
  const top = s.countries.filter((c) => c.alive).sort((a, b) => s.stats[b.id].cells - s.stats[a.id].cells).slice(0, 5).map((c) => c.tag + ' ' + s.stats[c.id].cells);
  fs.writeFileSync(`treaty-${process.env.SEED ?? 1}.txt`, `${days} Tage, ${((Date.now() - t0) / days).toFixed(1)} ms/Tag, am Leben ${s.countries.filter((c) => c.alive).length}, größte ${top.join(', ')}\n${Object.entries(n).map(([k, v]) => `${k}: ${v}`).join('\n')}\n`);
}, 600000);
