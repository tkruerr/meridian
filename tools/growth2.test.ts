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
    const s = createGame(scn, Number(process.env.SEED ?? 7)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), row: string[] = [], bill: Record<string, number> = {}, wars: string[] = [], seen = new Map<number, string>(), hist: string[] = []; let own: typeof s.owner | undefined, took: Record<string, number> = {};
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
      // Wer nimmt dem Land Felder ab?
      if (d % 5 === 0) { if (own) for (const i of s.landCells) if (own[i] === p && s.owner[i] !== p) { const t = `${s.countries[s.owner[i]]?.tag ?? 'niemand'}${enemiesOf(s, p).includes(s.owner[i]) ? '' : ' ohne Krieg'}`; took[t] = (took[t] ?? 0) + 1; } own = s.owner.slice(); if (d % 30 === 0 && Object.keys(took).length) { hist.push(`  T${d} verloren an ${JSON.stringify(took)} Müde ${(s.countries[p].weary ?? 0).toFixed(2)} Heer ${s.armies.filter((x) => x.owner === p).map((x) => Math.round(x.strength / 1000)).join(' ')}`); took = {}; } }
      // Jeder Krieg mit Beginn, Ende und Feldern davor und danach
      for (const w of s.wars) { const e = w.a === p ? w.b : w.b === p ? w.a : -1; if (e >= 0 && !seen.has(e)) { seen.set(e, `${w.a === p ? 'wir' : 'sie'} ${s.countries[e].tag} T${d} F${s.stats[p].cells} Heer ${Math.round(s.stats[p].armyStrength / 1000)}:${Math.round(s.stats[e].armyStrength / 1000)} Gold ${Math.round(s.countries[p].treasury)}`); } }
      for (const [e, v] of seen) if (!enemiesOf(s, p).includes(e)) { hist.push(`${v} bis T${d} F${s.stats[p].cells}`); seen.delete(e); }
      for (const x of s.events) if (x.type === 'ambition') bill[`${x.id}:${x.phase}`] = d;
    }
    out.push(...hist, ...[...seen.values()].map((v) => `${v} läuft noch`));
    out.push(`${tag} ${mode} lebt ${s.countries[p].alive} Felder ${s.stats[p].cells}: ${row.join(' | ')}  Weg ${s.nation?.done.join(',') ?? ''} Ziele ${JSON.stringify(bill)} Kriege ${wars.join(' ')} Vasallen ${s.countries.filter((c) => c.alive && c.overlord === p).length}`);
  }
  fs.writeFileSync(`play-growth2-${tags[0]}${process.env.SEED ?? ''}.txt`, out.join('\n') + '\n');
}, 3_600_000);
