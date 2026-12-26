// Wer baut die Weltwunder? (nicht Teil der normalen Tests): npx vitest run --mode balance tools/wonders.test.ts
// SEEDS=1,2 YEARS=10. Schreibt play-wonders.txt: Tag, Wunder, Land, Rang nach Einkommen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Weltwunder', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), o: string[] = [];
  for (const seed of (process.env.SEEDS ?? '1,2').split(',').map(Number)) {
    const s = createGame(scn, seed);
    for (let d = 0; d < 365 * Number(process.env.YEARS ?? 10); d++) {
      tick(s);
      for (const e of s.events) if (e.type === 'wonder') { const inc = s.stats[e.country].income, up = s.countries.filter((c) => c.alive && s.stats[c.id].income > inc).length + 1; o.push(`${seed} T${s.day} ${e.done ? 'FERTIG' : 'Baubeginn'} ${e.wonder} ${s.countries[e.country].tag} Rang ${up}/${s.countries.filter((c) => c.alive).length} E ${inc.toFixed(2)}`); }
    }
  }
  fs.writeFileSync(process.env.OUT ?? 'play-wonders.txt', o.join('\n')); expect(o.length).toBeGreaterThan(0);
}, 3e6);
