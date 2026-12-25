// Weltentwicklung mit Kennzahlen je 5 Jahre: node tools/world-run.mjs   (SEED, YEARS, WORLD, AGGR, OLD=1 für die alte KI)
import { createGame, tick } from '../src/sim';
import { setFallbackAi } from '../src/sim/ai';
import { setParamSource } from '../src/sim/ai-params';
import { scenario } from './arena';
import { thinkV1 } from './legacy/ai-v1';
const E = process.env, seed = Number(E.SEED ?? 1), years = Number(E.YEARS ?? 20);
if (E.OLD) { setFallbackAi(thinkV1); setParamSource(() => null); }
const s = createGame(scenario(), seed, { mode: (E.WORLD ?? 'modern') as 'modern', aiAggression: Number(E.AGGR ?? 1) });
const c0 = s.stats.map((x) => x.cells), inc0 = s.stats.reduce((a, x) => a + x.income, 0);
let wars = 0, vas = 0, caps = 0, elim = 0, rev = 0, indep = 0, worst = 0, t0 = performance.now(); const dur: number[] = [], start = new Map<string, number>(), ops: Record<string, number> = {};
for (let d = 1; d <= years * 365; d++) {
  const t = performance.now(); tick(s); worst = Math.max(worst, performance.now() - t);
  for (const e of s.events) {
    if (e.type === 'war') { wars++; start.set([e.a, e.b].sort().join(), d); }
    if (e.type === 'peace') { const k = [e.a, e.b].sort().join(); if (start.has(k)) dur.push(d - start.get(k)!); start.delete(k); }
    if (e.type === 'vassalized') vas++; if (e.type === 'capital') caps++; if (e.type === 'eliminated' || e.type === 'annexed') elim++; if (e.type === 'revolt') rev++; if (e.type === 'independence') indep++;
    if (e.type === 'op') ops[e.op] = (ops[e.op] ?? 0) + 1;
  }
  if (d % 1825 === 0) {
    const land = s.stats.reduce((a, x) => a + x.cells, 0), realm = s.countries.map((c) => s.stats[c.id].cells + s.countries.filter((v) => v.alive && v.overlord === c.id).reduce((a, v) => a + s.stats[v.id].cells, 0));
    const top = s.countries.map((c) => c.id).sort((a, b) => (realm[b] - c0[b]) - (realm[a] - c0[a])).slice(0, 4);
    dur.sort((a, b) => a - b);
    console.log(`${E.OLD ? 'alt' : 'neu'} seed ${seed} Jahr ${d / 365}: lebend ${s.countries.filter((c) => c.alive).length} Vasallen ${s.countries.filter((c) => c.alive && c.overlord >= 0).length} | Kriege ${wars} offen ${s.wars.length} Dauer ${dur[dur.length >> 1]} | Hauptst. ${caps} Unterw. ${vas} weg ${elim} Aufst. ${rev} Unabh. ${indep} | Einkommen x${(s.stats.reduce((a, x) => a + x.income, 0) / inc0).toFixed(2)} Technik ${(s.countries.reduce((a, c) => a + (c.alive ? c.techs?.length ?? 0 : 0), 0) / s.countries.filter((c) => c.alive).length).toFixed(1)} Bündnisse ${s.alliances.length} Garantien ${(s.guarantees ?? []).length} (bezahlt ${(s.guarantees ?? []).filter((g) => g.fee).length}) Neutrale ${s.countries.filter((c) => c.alive && c.neutral !== undefined).length} Armeen ${s.armies.length} Pleite ${s.countries.filter((c) => c.alive && c.treasury < 0).length} | größtes Reich ${(100 * Math.max(...realm) / land).toFixed(1)} % ; ${top.map((i) => `${s.countries[i].tag} ${c0[i]}→${realm[i]}`).join(', ')} | ${((performance.now() - t0) / 1825).toFixed(1)} ms max ${worst.toFixed(0)} ${JSON.stringify(ops)}`);
    t0 = performance.now(); worst = 0;
  }
}
