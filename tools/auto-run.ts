// Selbstständige Spielerarmeen gegen Bots: Der Spieler hebt nur Truppen aus und gibt alle frei. node tools/auto-run.mjs
import { applyCommand, createGame, tick } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { scenario } from './arena';
const part = Number(process.env.PART ?? 0), of = Number(process.env.OF ?? 1), seed = Number(process.env.SEED ?? 5);
const base = createGame(scenario(), seed, { mode: 'equal', aiAggression: 0 });
const pairs: [number, number][] = [];
for (const c of base.countries) {
  if (base.stats[c.id].cells < 25 || (c.id % 3)) continue;
  const n = base.stats[c.id].neighbors.filter((x) => base.stats[x].cells >= 25).sort((x, y) => Math.abs(Math.log(base.stats[x].cells / base.stats[c.id].cells)) - Math.abs(Math.log(base.stats[y].cells / base.stats[c.id].cells)))[0];
  if (n !== undefined && Math.abs(Math.log(base.stats[n].cells / base.stats[c.id].cells)) < 0.7) pairs.push([c.id, n]);
}
let sum = 0, n = 0, caps = 0;
for (const [i, [a, b]] of pairs.entries()) {
  if (i % of !== part) continue;
  const s = createGame(scenario(), seed, { mode: 'equal', aiAggression: 0 });
  s.player = a; openWar(s, a, b);
  for (let d = 0; d < 300 && s.wars.length; d++) {
    if (d % 10 === 0) { if (s.stats[a].upkeep < s.stats[a].income * 0.8 && s.countries[a].treasury > 0) applyCommand(s, a, { t: 'recruit' }); applyCommand(s, a, { t: 'auto', ids: s.armies.filter((x) => x.owner === a).map((x) => x.id), on: true }); }
    tick(s);
    if (s.events.some((e) => e.type === 'capital' && e.by === a)) caps++;
  }
  let t = 0; for (const k of s.landCells) if (s.core[k] === b && s.owner[k] === a) t++; else if (s.core[k] === a && s.owner[k] === b) t--;
  sum += Math.max(-1, Math.min(1, t / Math.min(base.stats[a].cells, base.stats[b].cells))); n++;
}
console.log(JSON.stringify({ sum, n, caps }));
