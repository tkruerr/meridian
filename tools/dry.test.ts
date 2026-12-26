// Wie oft kommt „Die Kasse ist leer“? Passiv, mit viel Rüstung und mit Ministern, 6 Jahre. TAGS=… npx vitest run --mode balance tools/dry.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, recruitCost, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
it('Kasse', () => {
  const out: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,KOR,NGA,SWE,BRA,POL').split(',')) for (const mode of ['passiv', 'rüstet', 'minister']) {
    const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), days: string[] = [];
    if (mode === 'minister') for (const area of ['eco', 'science', 'home', 'army', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
    let low = 0;
    for (let d = 0; d < 6 * 365 && s.countries[p].alive; d++) {
      tick(s);
      if (s.countries[p].treasury < 0) low++;
      for (const e of s.events) if (e.type === 'dry') days.push(`${e.how}@${s.day}${enemiesOf(s, p).length ? 'K' : ''}`);
      if (mode === 'rüstet' && s.day % 20 === 0 && s.countries[p].treasury > 2 * recruitCost(s, p)) applyCommand(s, p, { t: 'recruit' });
    }
    out.push(`${tag} ${mode}: ${days.join(' ')} | ${low} Tage im Minus`);
  }
  fs.writeFileSync('play-dry.txt', out.join('\n'));
}, 3e6);
