import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AREAS, applyCommand, createGame, tick } from '../src/sim';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
it('x', () => {
  const o: string[] = [];
  const s = createGame(scn, Number(process.env.SEED ?? 4)), p = (s.player = s.countries.findIndex((c) => c.tag === 'FR1')), n = (i: number) => s.countries[i]?.tag;
  for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
  let was = s.stats[p].cells, on = false;
  for (let d = 1; d <= 365 * 7; d++) {
    tick(s);
    const c = s.stats[p].cells, ws = s.wars.filter((w) => w.a === p || w.b === p);
    for (const e of s.events) { const j = JSON.stringify(e); if (['war', 'peace', 'peaceOffer', 'deputy', 'cede', 'revolt', 'capital', 'yield', 'treaty', 'massing', 'rest'].includes(e.type) && (ws.length || on || e.type !== 'deputy' || e.topic === 'loom') && (e.type === 'rest' || new RegExp(`[:\\[,]${p}[,}\\]]`).test(j))) o.push(`T${s.day} ${j.slice(0, 260)}`); }
    if ((ws.length > 0) !== on) o.push(`T${s.day} Zellen ${c} Krieg ${ws.map((w) => n(w.a) + '>' + n(w.b)).join(' ')} Heer ${s.armies.filter((a) => a.owner === p).map((a) => Math.round(a.strength / 1000) + (a.rest ? 'r' : '') + (a.kind === 'fleet' ? 'f' : '')).join(',')} Feinde ${ws.map((w) => { const f = w.a === p ? w.b : w.a; return Math.round(s.stats[f].armyStrength / 1000); }).join(',')}`);
    was = c; on = ws.length > 0;
  }
  fs.writeFileSync(`/tmp/pw/zz-${process.env.SEED ?? 4}.txt`, o.join('\n'));
}, 3e6);
