// Wie oft murrt das Militär wirklich? (nicht Teil der normalen Tests) Aufruf: npx vitest run --mode balance tools/coup.test.ts; Ausgabe: play-coup.txt
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, AREAS, coupChance, coupNight, createGame, tick } from '../src/sim';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
it('Putsch', () => {
  const o: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,POL,KEN,BRA,TUR,IND,MEX,SWE').split(',')) for (const mode of ['untätig', 'Minister']) {
    const s = createGame(scn, Number(process.env.SEED ?? 4)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), log: string[] = [];
    if (mode === 'Minister') for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
    let d = 0;
    for (; d < 365 * 8 && s.countries[p].alive; d++) {
      tick(s);
      for (const e of s.events) if (e.type === 'coup') log.push(`T${s.day} ${e.how}${coupNight(s) ? ` (Radio ${Math.round(100 * coupChance(s, 'radio'))}, Truppen ${Math.round(100 * coupChance(s, 'guard'))})` : ''}`);
    }
    o.push(`${tag} ${mode} ${d} Tage: ${log.join(', ') || 'ruhig'}`);
  }
  fs.writeFileSync('play-coup.txt', o.join('\n')); expect(o.length).toBeGreaterThan(0);
}, 3e6);
