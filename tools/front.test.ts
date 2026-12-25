// Kennzahlen zu Kesseln und Operationen (nicht Teil der normalen Tests):
// YEARS=5 SEED=1 npx vitest run --mode balance tools/front.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Front', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 1));
  const ops: Record<string, number> = {}, len: number[] = [];
  let made = 0, home = 0, fell = 0, men = 0;
  const cut = new Map<number, number>();
  for (let d = 0; d < 365 * Number(process.env.YEARS ?? 5); d++) {
    tick(s);
    for (const e of s.events) {
      if (e.type === 'op') ops[e.op] = (ops[e.op] ?? 0) + 1;
      if (e.type === 'pocket') { if (e.by < 0) { made++; if (s.core[e.cell] === e.owner) home++; } else { fell++; men += e.men; } }
    }
    const now = new Set<number>();
    for (const a of s.armies) if (a.cut) { now.add(a.id); cut.set(a.id, a.cut); }
    for (const [id, n] of cut) if (!now.has(id)) { len.push(n); cut.delete(id); }
  }
  len.sort((a, b) => a - b);
  fs.writeFileSync(`front-${process.env.SEED ?? 1}.txt`, `Kessel ${made} (im Kernland ${home}), ergeben ${fell} mit ${men} Mann, Dauer Median ${len[len.length >> 1]}, p90 ${len[Math.floor(len.length * 0.9)]}; Operationen ${JSON.stringify(ops)}\n`);
}, 600000);
