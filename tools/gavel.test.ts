// Versteigerungen über 10 Jahre: wie oft, zu welchem Preis (in Tagen Einkommen), und lohnt sich Hochtreiben (nicht Teil der normalen Tests)?
// npx vitest run --mode balance tools/gavel.test.ts, TAGS=…, PLAN=bid|jump|pass|bluff. Schreibt play-gavel.txt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, gavelMood, tick, type DeputyArea } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Versteigerungen', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), o: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,US1,POL,KEN').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 5)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), row: string[] = [];
    for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 10) && s.countries[p].alive; d++) {
      tick(s);
      if (!s.gavel) continue;
      const inc = s.stats[p].income, start = s.gavel.price, names = s.gavel.bids.map((b) => `${s.countries[b.c].tag}${(b.max / inc).toFixed(0)}`).join(' '), purse = s.countries[p].treasury / inc;
      const plan = process.env.PLAN ?? 'bid'; let n = 0;
      const from = s.events.length;
      while (s.gavel) {
        const act = plan === 'bluff' ? (s.gavel.bids.some((b) => !b.out && ['calm', 'think', 'stone'].includes(gavelMood(s, b))) ? 'bid' : 'pass') : plan;
        n++; if (!applyCommand(s, p, { t: 'gavel', act: act as 'bid' })) applyCommand(s, p, { t: 'gavel', act: 'pass' });
      }
      const e = s.events.slice(from).find((x) => x.type === 'gavel');
      if (e?.type === 'gavel') row.push(`T${s.day} ${e.lot} Kasse ${purse.toFixed(0)}T Start ${(start / inc).toFixed(1)} [${names}] ${n}× ${e.how} ${e.by !== undefined ? s.countries[e.by].tag : ''} ${((e.gold ?? 0) / inc).toFixed(1)}T Anteil ${((e.share ?? 0) / inc).toFixed(1)}T`);
    }
    o.push(`${tag}\n  ${row.join('\n  ')}`);
  }
  fs.writeFileSync(process.env.OUT ?? 'play-gavel.txt', o.join('\n')); expect(o.length).toBeGreaterThan(0);
}, 3e6);
