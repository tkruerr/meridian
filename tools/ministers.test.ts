// Überlebt ein Land, das der Spieler seinen Ministern überlässt? Vergleich mit demselben Land als Bot.
// TAGS=ITA,KEN SEED=4 YEARS=5 WHO=bot|four|all OUT=x npx vitest run --mode balance tools/ministers.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const DRAMA = ['feud', 'giant', 'massing', 'showdown', 'crisis', 'coup', 'upset', 'proxy', 'ultimatum', 'cabal', 'cold', 'peril', 'fall', 'coalition', 'tributeDemand', 'finale']; // DRAMA=1 listet auch diese Ereignisse
it('Minister', () => {
  const out: string[] = [], scn = buildScenario(rd('modern'), rd('modern-extras')), who = process.env.WHO ?? 'all', years = Number(process.env.YEARS ?? 5);
  const run = (s: ReturnType<typeof createGame>, ps: number[]) => {
    const from = ps.map((p) => s.stats[p].cells), rows = ps.map(() => [] as string[]), war = ps.map(() => 0);
    for (let d = 0; d < 365 * years; d++) {
      tick(s);
      for (const e of s.events) if (e.type === 'war') ps.forEach((p, i) => { if (e.a === p || e.b === p) rows[i].push(`T${s.day}${e.a === p ? '>' : '<'}${s.countries[e.a === p ? e.b : e.a].tag}`); });
      if (process.env.DRAMA && s.player >= 0) for (const e of s.events) if (DRAMA.includes(e.type) && (!('on' in e) || !('to' in e) || e.to === s.player)) rows[0].push(`T${s.day}${e.type}${'how' in e ? ':' + e.how : ''}`);
      ps.forEach((p, i) => { if (s.countries[p].alive && enemiesOf(s, p).length) war[i]++; });
      if (ps.every((p) => !s.countries[p].alive)) break;
    }
    ps.forEach((p, i) => { const k = s.countries[p], st = s.stats[p]; out.push(`${k.tag} ${who} ${k.alive ? 'lebt' : 'WEG '} Felder ${Math.round((100 * st.cells) / from[i])}% Heer ${st.armies} Kasse ${k.treasury.toFixed(0)} Einkommen ${st.income.toFixed(2)} Unterhalt ${st.upkeep.toFixed(2)} Kriegstage ${war[i]} ${k.overlord >= 0 ? 'VASALL ' : ''}${rows[i].join(' ')}`); });
  };
  const tags = process.env.TAGS!.split(','), id = (s: ReturnType<typeof createGame>, t: string) => s.countries.findIndex((c) => c.tag === t);
  const seed = Number(process.env.SEED ?? 4);
  if (who === 'bot') { const s = createGame(scn, seed); run(s, tags.map((t) => id(s, t))); }
  else for (const t of tags) {
    const s = createGame(scn, seed), p = (s.player = id(s, t));
    for (const area of who === 'all' ? (['eco', 'science', 'home', 'army', 'abroad'] as const) : (['eco', 'science', 'home', 'army'] as const)) applyCommand(s, p, { t: 'deputy', area, on: true });
    run(s, [p]);
  }
  fs.writeFileSync(`play-min-${process.env.OUT ?? who}.txt`, out.join('\n') + '\n');
}, 3_600_000);
