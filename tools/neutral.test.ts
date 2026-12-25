// Wie sicher lebt, wer sich neutral erklärt? Vergleicht passive Länder mit und ohne Neutralität.
// npx vitest run --mode balance tools/neutral.test.ts (YEARS=8 SEEDS=2), schreibt neutral.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, recruitCost, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Neutralität', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], years = Number(process.env.YEARS ?? 8);
  for (const tag of (process.env.TAGS ?? 'POL,AUT,EST').split(',')) for (const on of process.env.POLICY || process.env.EASY ? [false] : [false, true]) {
    const s = createGame(scn, Number(process.env.SEED ?? 1)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), k = s.countries[p];
    if (process.env.EASY) { s.settings.aiAggression = 0.5; s.settings.aiSkill = 0; }
    let war = 0;
    while (s.day < years * 365 && k.alive) {
      tick(s);
      if (on && k.neutral === undefined && s.day % 30 === 0) applyCommand(s, p, { t: 'neutral', on: true });
      // POLICY=guard: ein vorsichtiger Anfänger steckt sein Gold in Armeen und lässt sie allein kämpfen
      if (process.env.POLICY && s.day % 10 === 0) {
        while (s.stats[p].upkeep < 0.8 * s.stats[p].income && k.treasury > 1.5 * recruitCost(s, p) && applyCommand(s, p, { t: 'recruit' }));
        const ids = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id);
        if (enemiesOf(s, p).length && ids.length) applyCommand(s, p, { t: 'auto', ids, on: true });
      }
      if (enemiesOf(s, p).length) war++;
    }
    out.push(`${tag} ${on ? 'neutral' : 'ohne   '}: ${k.alive ? 'lebt' : 'gefallen'} Tag ${s.day}, Kriegstage ${war}, Felder ${s.stats[p].cells}, Einkommen ${s.stats[p].income.toFixed(2)}`);
    fs.writeFileSync(`neutral${process.env.SEED ?? ''}${process.env.EASY ? 'e' : ''}${process.env.POLICY ?? ''}.txt`, out.join('\n') + '\n');
  }
}, 1e6);
