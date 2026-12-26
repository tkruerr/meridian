// Vergleich der Schwierigkeitsgrade: gleiche Länder, gleiche Startwerte, Minister regieren. SKILL=0|1|2 TAGS=POL,TUR SEEDS=4,9 YEARS=8; Ausgabe play-skill-SKILL.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AREAS, applyCommand, createGame, enemiesOf, ranking, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Schwierigkeit', () => {
  const file = `play-skill-${process.env.SKILL ?? 1}.txt`, scn = buildScenario(rd('modern'), rd('modern-extras'));
  fs.writeFileSync(file, '');
  for (const tag of (process.env.TAGS ?? 'POL,TUR,EGY,ARG,VNM,NGA').split(',')) for (const seed of (process.env.SEEDS ?? '4').split(',')) {
    const s = createGame(scn, Number(seed)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), row: string[] = [];
    s.settings.aiSkill = Number(process.env.SKILL ?? 1) as 1;
    for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
    let war = 0, ev = '';
    for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 8) && s.countries[p].alive; d++) {
      tick(s);
      if (enemiesOf(s, p).length) war++;
      for (const e of s.events) if (e.type === 'feud') ev += ` T${s.day} ${e.how} ${s.countries[e.foe].tag}`; else if (e.type === 'peace' && (e.a === p || e.b === p)) ev += ` T${s.day} Friede F${s.stats[p].cells}`;
      if (d % 730 === 0) row.push(`F${s.stats[p].cells} E${s.stats[p].income.toFixed(1)}${s.countries[p].overlord >= 0 ? 'V' : ''}`);
    }
    fs.appendFileSync(file, `${tag} ${seed}: ${row.join(' ')} Krieg ${war} ${s.countries[p].alive ? 'Platz ' + (ranking(s).findIndex((r) => r.id === p) + 1) : 'untergegangen T' + s.day}${ev}\n`);
  }
}, 7_200_000);
