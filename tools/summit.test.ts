// Wie gut stehen die Chancen auf Gipfeln? npx vitest run --mode balance tools/summit.test.ts
import { it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, askChance, askOk, ASKS, createGame, summitTones, summitWish } from '../src/sim';
import { styleOf } from '../src/sim/ai-style';
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
it('Gipfel', () => {
  const sc = buildScenario(rd('modern'), rd('modern-extras')), sum: Record<string, number[][]> = {}, wish: Record<string, number> = {};
  for (const tag of ['DEU', 'POL', 'BRA']) for (let n = 0; ; n++) {
    const s = createGame(sc, 5); if (n >= s.countries.length) break;
    const p = (s.player = s.countries.findIndex((c) => c.tag === tag)); s.countries[p].treasury = 1e5;
    for (const how of ['wish', 'free', 'none']) {
      const g = structuredClone(s);
      if (!applyCommand(g, p, { t: 'summit', act: 'invite', target: n })) break;
      if (how === 'wish') { const w = g.summit!.wishes.join('>'); wish[w] = (wish[w] ?? 0) + 1; }
      for (let i = 0; i < 3 && how !== 'none'; i++) applyCommand(g, p, { t: 'summit', act: 'say', id: how === 'wish' ? summitWish(g) : summitTones(g).includes('honour') ? 'honour' : summitWish(g) });
      (sum[`${how} ${styleOf(g, n)}`] ??= []).push(ASKS.map((a) => (askOk(g, a) ? askChance(g, a) : NaN)));
    }
  }
  for (const [k, l] of Object.entries(sum).sort()) console.log(k.padEnd(18), l.length, ASKS.map((a, i) => { const v = l.map((x) => x[i]).filter((x) => !Number.isNaN(x)); return `${a} ${Math.round((v.reduce((x, y) => x + y, 0) / v.length) * 100)}%`; }).join('  '));
  console.log(wish);
}, 300_000);
