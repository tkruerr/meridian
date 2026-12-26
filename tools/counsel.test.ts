// Prüft die Ratgeber: Bringt das empfohlene Forschungsziel mehr als die Automatik, und stimmt die Einschätzung der Reichsziele?
// Aufruf: TAGS=DEU,POL DAYS=1500 npx vitest run --mode balance tools/counsel.test.ts; Ausgabe: play-counsel-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ambitionOdds, applyCommand, AMBITIONS, createGame, gradeOf, techCounsel, tick } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Ratgeber', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], tags = (process.env.TAGS ?? 'DEU').split(','), days = Number(process.env.DAYS ?? 1500);
  for (const tag of tags) for (const mode of ['auto', 'rat']) {
    const s = createGame(scn, 7), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    s.countries[p].treasury = 30 * s.stats[p].income;
    for (const area of ['eco', 'home', 'army', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
    for (let d = 0; d < days && s.countries[p].alive; d++) {
      if (d === 60 && mode === 'rat') out.push(`${tag} Ziele: ${AMBITIONS.filter((a) => (!a.when || a.when(s, p)) && (!a.arg || a.arg(s, p) >= 0)).map((a) => `${a.id} ${ambitionOdds(s, p, a.id).toFixed(2)} ${gradeOf(ambitionOdds(s, p, a.id))}`).join(', ')}`);
      const x = mode === 'rat' && d % 5 === 0 ? techCounsel(s) : null;
      if (x) { applyCommand(s, p, { t: 'research', id: x.id, after: true }); if (d < 900) out.push(`  ${d} ${x.id} ${x.steps} ${x.days}`); }
      tick(s);
    }
    out.push(`${tag} ${mode}: lebt ${s.countries[p].alive} Einkommen ${s.stats[p].income.toFixed(1)} Heer ${Math.round(s.stats[p].armyStrength)} Felder ${s.stats[p].cells} Techs ${s.countries[p].techs?.length} Gold ${Math.round(s.countries[p].treasury)}`);
  }
  fs.writeFileSync(`play-counsel-${tags[0]}.txt`, out.join('\n') + '\n');
}, 3_600_000);
