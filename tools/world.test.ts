// Weltentwicklung (nicht Teil der normalen Tests): npx vitest run --mode balance tools/world.test.ts
// 10 Jahre KI-Welt, je Seed: lebende Länder, Vasallen, Bündnisse, Kriege, Kriegsdauer. Schreibt world-report.txt.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Welt über 10 Jahre', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const lines: string[] = [];
  for (const seed of [1, 2, 3]) {
    const s = createGame(scn, seed);
    let wars = 0, vassalized = 0, tributes = 0, refused = 0, revolts = 0, subsidies = 0, worldEv: string[] = [];
    const start = new Map<string, number>(); const dur: number[] = [];
    for (let d = 1; d <= 3650; d++) {
      tick(s);
      for (const e of s.events) {
        if (e.type === 'war') { wars++; start.set(`${Math.min(e.a, e.b)}-${Math.max(e.a, e.b)}`, d); }
        if (e.type === 'peace') { const k = `${Math.min(e.a, e.b)}-${Math.max(e.a, e.b)}`; if (start.has(k)) { dur.push(d - start.get(k)!); start.delete(k); } }
        if (e.type === 'vassalized') vassalized++;
        if (e.type === 'revolt') revolts++;
        if (e.type === 'worldEvent' && e.on) worldEv.push(e.kind + (e.continent ? ':' + e.continent : ''));
        if (e.type === 'subsidy') subsidies++;
        if (e.type === 'tribute') { if (e.paid) tributes++; else refused++; }
      }
    }
    dur.sort((a, b) => a - b);
    const top = s.countries.map((c, i) => ({ t: c.tag, g: s.stats[i].cells - scn.countries[i].cells })).sort((a, b) => b.g - a.g).slice(0, 4);
    lines.push(`seed ${seed}: lebend ${s.countries.filter((c) => c.alive).length}, Vasallen ${s.countries.filter((c) => c.alive && c.overlord >= 0).length} (${vassalized} Unterwerfungen), Bündnisse ${s.alliances.length}, Garantien ${(s.guarantees ?? []).length}, Aufstände ${revolts}, Weltereignisse ${worldEv.join('/') || '-'}, Tribute ${tributes}/${refused} abgelehnt, Kriegshilfen ${subsidies}, Projekte ${s.countries.reduce((n, c) => n + (c.projects?.length ?? 0), 0)}, Müde>50% ${s.countries.filter((c) => c.alive && (c.weary ?? 0) > 0.5).length}, Kriege ${wars} (offen ${s.wars.length}), Kriegsdauer Median ${dur[dur.length >> 1] ?? -1} Tage, Armeen ${s.armies.length}, Gewinner ${top.map((x) => `${x.t} +${x.g}`).join(' ')}`);
  }
  fs.writeFileSync('world-report.txt', lines.join('\n') + '\n');
  console.log(lines.join('\n'));
}, 900000);
