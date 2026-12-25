// Wie oft bauen mehrere Länder am selben Weltwunder?  npx vitest run --mode balance tools/race.test.ts (YEARS=9)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Wettlauf', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1), out: string[] = [];
  while (s.day <= 365 * Number(process.env.YEARS ?? 9)) {
    tick(s);
    for (const e of s.events) {
      if (e.type === 'wonder') { const same = s.countries.filter((c) => c.wonder?.id === e.wonder && c.id !== e.country); out.push(`${s.day} ${s.countries[e.country].tag} ${e.done ? 'FERTIG' : 'beginnt'} ${e.wonder} neben ${same.map((c) => c.tag + ' ' + (c.wonder!.done - s.day)).join(', ')}`); }
      if (e.type === 'wonderLost') out.push(`${s.day} ${s.countries[e.country].tag} verliert ${e.wonder}`);
    }
  }
  fs.writeFileSync('race.txt', out.join('\n') + '\n');
}, 1e6);
