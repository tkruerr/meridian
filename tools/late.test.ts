// Späte Partien (nicht Teil der normalen Tests): Wie steht ein Land da, das zwölf Jahre lang nur die Minister führen? Spannung, Gold, Forschung. TAGS, SEED, YEARS; GOLD=1 ruft jedes Goldene Zeitalter aus.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AREAS, applyCommand, createGame, GOLDEN_IDS, tick } from '../src/sim';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
it('Späte Partie', () => {
  const o: string[] = [];
  for (const tag of (process.env.TAGS ?? 'BRA,DEU,POL,EGY,IDN,FR1').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 4)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), k = s.countries[p];
    for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
    let war = 0, seen: Record<string, number> = {};
    o.push('== ' + tag);
    for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 12) && k.alive; d++) {
      if (process.env.GOLD && s.golden) for (const id of GOLDEN_IDS) if (applyCommand(s, p, { t: 'golden', id })) o.push(`  T${s.day} ${id}`);
      tick(s); if (s.wars.some((w) => w.a === p || w.b === p)) war++;
      for (const e of s.events) if (e.type === 'golden') o.push(`  T${s.day} ${e.how}`);
      for (const e of s.events) seen[e.type] = (seen[e.type] ?? 0) + 1;
      if (d % 730) continue;
      const st = s.stats[p], rank = s.stats.filter((x, i) => s.countries[i].alive && x.income > st.income).length + 1;
      o.push(`J${d / 365} Zellen ${st.cells} Rang ${rank} Einkommen ${st.income.toFixed(1)} netto ${(st.income - st.upkeep).toFixed(1)} Gold ${Math.round(k.treasury)} (${Math.round(k.treasury / st.income)} T) Stab ${Math.round(k.stab ?? 0)} Bedrohung ${Math.round(k.threat)} Techs ${k.techs?.length ?? 0} Kriegstage ${war} Armeen ${st.armies}`); war = 0;
    }
  }
  fs.writeFileSync(`play-late-${process.env.TAGS ?? 'alle'}.txt`, o.join('\n')); expect(o.length).toBeGreaterThan(0);
}, 3e6);
