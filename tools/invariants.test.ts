// Langlauf mit Plausibilitätsprüfungen (nicht Teil der normalen Tests): 20 Jahre, täglich geprüft.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, saveGame, loadGame, NONE } from '../src/sim';

it('Invarianten', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')));
  const out: string[] = [];
  for (const seed of [11, 12]) {
    let s = createGame(scn, seed, { aiAggression: 1.6 });
    const bad = (m: string) => { if (out.length < 60) out.push(`seed ${seed} Tag ${s.day}: ${m}`); };
    for (let d = 0; d < 365 * 20; d++) {
      tick(s);
      if (d % 7) continue;
      for (const c of s.countries) {
        if (!Number.isFinite(c.treasury) || !Number.isFinite(c.manpower)) bad(`${c.tag} Zahl kaputt`);
        if (c.alive && s.owner[c.capital] !== c.id) bad(`${c.tag} hält Hauptstadt nicht`);
        if (c.overlord >= 0 && (!s.countries[c.overlord].alive || !c.alive)) bad(`${c.tag} Vasall eines toten Landes / tot mit Lehnsherr`);
        if (c.overlord === c.id) bad(`${c.tag} eigener Lehnsherr`);
      }
      for (const w of s.wars) if (!s.countries[w.a].alive || !s.countries[w.b].alive) bad(`Krieg mit totem Land ${s.countries[w.a].tag}-${s.countries[w.b].tag}`);
      for (const a of s.alliances) if (!s.countries[a.a].alive || !s.countries[a.b].alive) bad('Bündnis mit totem Land');
      for (const a of s.armies) {
        if (!s.countries[a.owner].alive) bad(`Armee eines toten Landes ${s.countries[a.owner].tag}`);
        if (!(a.strength > 0) || !Number.isFinite(a.morale)) bad(`Armee ${a.id} Stärke/Moral kaputt`);
      }
      if (d % 1825 === 0) { s = loadGame(saveGame(s)); }
    }
    out.push(`seed ${seed}: Ende Tag ${s.day}, lebend ${s.countries.filter((c) => c.alive).length}`);
  }
  fs.writeFileSync('invariants-report.txt', out.join('\n') + '\n');
}, 1200000);
