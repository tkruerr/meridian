// Verlauf eines vorgeschlagenen Kriegs Tag für Tag: Felder, Heere, Gegner, Ereignisse.
// Aufruf: TAG=DEU [AREAS=eco,home,army,abroad] npx vitest run --mode balance tools/wartrace.test.ts; Ausgabe: play-wartrace-<TAG>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bestTarget, createGame, defensePower, enemiesOf, power, tick, type DeputyArea } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Verlauf', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 7)), tag = process.env.TAG ?? 'DEU', p = (s.player = s.countries.findIndex((c) => c.tag === tag)), out: string[] = [];
  const nm = (c: number) => s.countries[c]?.tag ?? '-';
  for (const area of (process.env.AREAS ?? 'eco,home,army,abroad,science').split(',') as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
  for (let d = 0; d < 700 && s.countries[p].alive; d++) {
    if (d === 95) { const x = bestTarget(s, p); if (!x) { out.push('kein Ziel'); break; } out.push(`Ziel ${nm(x.c)} Quote ${x.odds.toFixed(2)} Helfer ${x.friends} wir ${Math.round(power(s, p))} sie ${Math.round(defensePower(s, x.c))}`, String(applyCommand(s, p, { t: 'declareWar', target: x.c }))); }

    if (d >= 95) { const free = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id); if (free.length) applyCommand(s, p, { t: 'auto', ids: free, on: true }); }
    tick(s);
    for (const e of s.events) { const j = JSON.stringify(e); if (d >= 95 && ['war', 'peace', 'treaty', 'capital', 'eliminated', 'vassalized', 'cityTaken', 'deputy'].includes(e.type) && Object.entries(e).some(([k, v]) => v === p && k !== 'type')) out.push(`${d} ${j.slice(0, 200)}`); }
    if (d >= 95 && d % 10 === 0) out.push(`${d} Felder ${s.stats[p].cells} Gold ${Math.round(s.countries[p].treasury)} Leute ${Math.round(s.countries[p].manpower)} Müde ${(s.countries[p].weary ?? 0).toFixed(2)} Armeen ${s.armies.filter((a) => a.owner === p).map((a) => `${Math.round(a.strength / 1000)}${a.battle ? 'K' : ''}${a.path.length ? '>' : ''}`).join(' ')} | ${enemiesOf(s, p).map((e) => `${nm(e)} F${s.stats[e].cells} ${s.armies.filter((a) => a.owner === e).map((a) => Math.round(a.strength / 1000)).join(' ')}`).join(' ; ')} Log ${s.deputy!.log[0]?.act}:${s.deputy!.log[0]?.c === undefined ? '' : nm(s.deputy!.log[0].c)}`);
  }
  fs.writeFileSync(`play-wartrace-${tag}.txt`, out.join('\n') + '\n');
}, 3_600_000);
