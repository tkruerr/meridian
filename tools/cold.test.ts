// Verlauf der Weltspannung in der Startwelt „Kalter Krieg“: npx vitest run --mode balance tools/cold.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, leagueOf, tick } from '../src/sim';

it('Kalter Krieg', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), sc = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  const act = process.env.ACT as 'talk' | undefined, years = Number(process.env.YEARS ?? 6);
  for (const seed of (process.env.SEEDS ?? '1,2').split(',').map(Number)) {
    const s = createGame(sc, seed, { mode: 'cold' });
    s.player = s.countries.findIndex((c) => c.tag === (process.env.TAG ?? 'CHE'));
    const line: string[] = [];
    for (let d = 0; d < years * 365; d++) {
      tick(s);
      if (act) applyCommand(s, s.player, { t: 'cold', act });
      for (const e of s.events) if (e.type === 'cold' && !['case', 'talk', 'arms', 'smear'].includes(e.how)) line.push(`${e.how}${e.on >= 0 ? ':' + s.countries[e.on].tag : ''}@${s.day}`);
      if (s.day % 180 === 0 && s.cold) line.push(`${Math.round(s.cold.heat)}(${s.cold.lead.map((l) => `${leagueOf(s, l)?.members.length}/${Math.round(leagueOf(s, l)?.coh ?? 0)}`).join(' ')})`);
    }
    out.push(`Saat ${seed} ${act ?? '-'}: ${line.join(' ')} Kriege ${s.wars.length}, lebend ${s.countries.filter((c) => c.alive).length}`);
  }
  fs.writeFileSync(`cold-${act ?? 'none'}.txt`, out.join('\n') + '\n');
}, 3_600_000);
