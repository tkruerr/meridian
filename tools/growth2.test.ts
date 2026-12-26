// Wie stark wächst ein friedliches Land? Alle Minister an, dazu nationaler Weg, Forschungsrat und Schwerpunkt; Einkommen und Platz je Jahr.
// Aufruf: TAGS=DEU,GRC YEARS=8 npx vitest run --mode balance tools/growth2.test.ts; Ausgabe: play-growth2-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { ripePeace } from '../src/ui/harvest';
import { buildScenario } from '../src/data/scenario';
import { ambitionCounsel, applyCommand, bestTarget, createGame, enemiesOf, eraCounsel, nationCounsel, tick, type DeputyArea } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Wachstum', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], tags = (process.env.TAGS ?? 'DEU').split(',');
  for (const tag of tags) for (const mode of (process.env.MODES ?? 'nichts,voll').split(',')) {
    const s = createGame(scn, 7), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), row: string[] = [], bill: Record<string, number> = {}, wars: string[] = [];
    if (mode !== 'nichts') for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    for (let d = 0; d <= 365 * Number(process.env.YEARS ?? 8) && s.countries[p].alive; d++) {
      if (d % 365 === 0) {
        const inc = s.stats.map((x) => x.income), world = inc.reduce((a, b) => a + b, 0);
        row.push(`${inc[p].toFixed(2)}/${s.stats[p].upkeep.toFixed(2)} P${inc.filter((x) => x > inc[p]).length + 1} W${world.toFixed(0)} F${s.stats[p].cells} G${Math.round(s.countries[p].treasury)} T${s.countries[p].techs?.length ?? 0}`);
      }
      if (mode === 'krieg' && d > 90 && d % 5 === 0) {
        const k = s.countries[p], war = enemiesOf(s, p).length, x = war || (k.stab ?? 60) < 45 || (k.weary ?? 0) > 0.3 || k.threat > 45 || k.treasury < 20 * s.stats[p].income ? null : bestTarget(s, p), ripe = ripePeace(s);
        const free = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id);
        if (free.length && war) applyCommand(s, p, { t: 'auto', ids: free, on: true });
        if (x && applyCommand(s, p, { t: 'declareWar', target: x.c })) wars.push(`${s.countries[x.c].tag}@${d}`);
        if (ripe && applyCommand(s, p, { t: 'treaty', target: ripe.foe, list: ripe.list })) wars.push(`Frieden@${d}`);
      }
      if (mode !== 'nichts' && d % 5 === 0) {
        const n = nationCounsel(s), a = ambitionCounsel(s), e = eraCounsel(s);
        if (n) applyCommand(s, p, { t: 'nation', id: n });
        if (a) applyCommand(s, p, { t: 'ambition', id: a.id });
        if (e) applyCommand(s, p, { t: 'eraFocus', id: e.id });
      }
      tick(s);
      for (const x of s.events) if (x.type === 'ambition') bill[`${x.id}:${x.phase}`] = d;
    }
    out.push(`${tag} ${mode} lebt ${s.countries[p].alive} Felder ${s.stats[p].cells}: ${row.join(' | ')}  Weg ${s.nation?.done.join(',') ?? ''} Ziele ${JSON.stringify(bill)} Kriege ${wars.join(' ')} Vasallen ${s.countries.filter((c) => c.alive && c.overlord === p).length}`);
  }
  fs.writeFileSync(`play-growth2-${tags[0]}.txt`, out.join('\n') + '\n');
}, 3_600_000);
