// Ein Anfänger, der fast nichts tut: Wie lange lebt sein Land, wer greift an, was geht verloren? TAGS=… SEED=… YEARS=… SKILL=0
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, enemiesOf, ranking, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Anfänger', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], skill = Number(process.env.SKILL ?? 0), years = Number(process.env.YEARS ?? 8);
  for (const tag of (process.env.TAGS ?? 'DEU,POL').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 5), { aiSkill: skill as 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), line: string[] = [], from = s.stats[p].cells;
    for (let d = 1; d <= 365 * years; d++) {
      tick(s);
      for (const e of s.events) if (e.type === 'war' && e.b === p) line.push(`T${d} ${s.countries[e.a].tag}`); else if (e.type === 'exile') line.push(`T${d} Exil`); else if (e.type === 'peace' && (e.a === p || e.b === p)) line.push(`T${d} Frieden F${s.stats[p].cells}`);
      if (!s.countries[p].alive) { line.push(`T${d} Ende`); break; }
      if (d % 365 === 0) line.push(`J${d / 365} F${s.stats[p].cells} E${s.stats[p].income.toFixed(1)} G${Math.round(s.countries[p].treasury)} S${Math.round(s.countries[p].stab ?? 0)} H${Math.round(s.stats[p].armyStrength / 1000)} R${ranking(s).findIndex((x) => x.id === p) + 1} K${enemiesOf(s, p).length}`);
    }
    out.push(`${tag} Stufe ${skill} von ${from}: ${line.join(' | ')}`);
  }
  fs.writeFileSync(`play-lazy-${skill}-${process.env.SEED ?? 5}.txt`, out.join('\n') + '\n');
}, 3_600_000);
