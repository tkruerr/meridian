// Langlauf der erweiterten Welt mit Kennzahlen (nicht Teil der normalen Tests):
// YEARS=20 SEED=1 WMODE=modern npx vitest run --mode balance tools/world2.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, saveGame, loadGame, ranking, type StartMode } from '../src/sim';

it('Welt', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const scn = buildScenario(rd('modern'), rd('modern-extras'));
  const years = Number(process.env.YEARS ?? 20), seed = Number(process.env.SEED ?? 1), mode = (process.env.WMODE ?? 'modern') as StartMode;
  let s = createGame(scn, seed, { mode });
  if (process.env.PLAYER) s.player = s.countries.findIndex((c) => c.tag === process.env.PLAYER);
  const out: string[] = [], ev: Record<string, number> = {}, bad = new Set<string>();
  const t0 = performance.now(); let worst = 0;
  const tags = ['USA', 'CHN', 'DEU', 'IND', 'BRA', 'NGA', 'EGY', 'LUX'];
  for (let d = 1; d <= years * 365; d++) {
    const t = performance.now(); tick(s); worst = Math.max(worst, performance.now() - t);
    for (const e of s.events) { const k = e.type === 'strike' ? `strike.${e.kind}` : e.type === 'resolution' ? `res.${e.kind}.${e.passed}` : e.type === 'spy' ? `spy.${e.ok}` : e.type === 'cityBuilt' ? `built.${e.b}` : e.type; ev[k] = (ev[k] ?? 0) + 1; }
    if (d % 7 === 0) {
      for (const c of s.countries) {
        if (!Number.isFinite(c.treasury) || !Number.isFinite(c.manpower) || !Number.isFinite(c.stab ?? 60) || !Number.isFinite(s.stats[c.id].income)) bad.add(`${c.tag} Zahl kaputt`);
        if (c.alive && s.owner[c.capital] !== c.id) bad.add(`${c.tag} Hauptstadt`);
      }
      for (const a of s.armies) {
        if (!(a.strength > 0) || !s.countries[a.owner].alive) bad.add('Armee kaputt');
        if (a.kind === 'fleet' && s.terrain[a.cell] !== 0) bad.add('Flotte an Land');
      }
    }
    if (d % 1825 === 0) {
      const al = s.countries.filter((c) => c.alive);
      const kinds: Record<string, number> = {};
      for (const a of s.armies) kinds[a.kind ?? 'inf'] = (kinds[a.kind ?? 'inf'] ?? 0) + 1;
      const avg = (f: (id: number) => number) => (al.reduce((x, c) => x + f(c.id), 0) / al.length).toFixed(2);
      out.push(`Jahr ${d / 365}: ${al.length} Länder, Kriege ${s.wars.length}, Armeen ${JSON.stringify(kinds)}, Techs Ø ${avg((c) => s.countries[c].techs?.length ?? 0)}, Stab Ø ${avg((c) => s.countries[c].stab ?? 60)}, Schatz/Eink. Ø ${avg((c) => s.countries[c].treasury / Math.max(0.05, s.stats[c].income))}, Handel ${(s.trades ?? []).filter((t) => t.r < 0).length}/${(s.trades ?? []).filter((t) => t.r >= 0).length}, Mangel ${[0, 1, 2].map((r) => al.filter((c) => (c.supply?.[r] ?? 1) < 1).length)}, Luft ${al.reduce((x, c) => x + (c.air ?? 0), 0)} Rak ${al.reduce((x, c) => x + (c.missiles ?? 0), 0)} Atom ${al.reduce((x, c) => x + (c.nukes ?? 0), 0)}, Wunder ${al.flatMap((c) => c.wonders ?? []).length}`);
      out.push('  ' + tags.filter((t) => s.countries.some((x) => x.tag === t)).map((t) => { const c = s.countries.find((x) => x.tag === t)!; const st = s.stats[c.id]; return `${t}${c.alive ? '' : '†'} T${c.techs?.length ?? 0} S${Math.round(c.stab ?? 60)} +${st.income.toFixed(1)}−${st.upkeep.toFixed(1)} $${c.treasury.toFixed(0)} A${st.armies}`; }).join(' | '));
      out.push('  Spitze: ' + ranking(s).slice(0, 5).map((r) => `${s.countries[r.id].tag} ${r.score.toFixed(1)}`).join(', '));
      s = loadGame(saveGame(s));
    }
  }
  out.push(`ms/Tag ${((performance.now() - t0) / years / 365).toFixed(2)}, schlimmster ${worst.toFixed(0)}, Mond ${s.spaceWinner !== undefined ? s.countries[s.spaceWinner].tag : '-'}`, JSON.stringify(ev), `Fehler: ${[...bad].join('; ') || 'keine'}`);
  fs.writeFileSync(`world2-${mode}-${seed}.txt`, out.join('\n') + '\n');
}, 1200000);
