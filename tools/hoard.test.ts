// KI-Ressourcen (nicht Teil der normalen Tests): Wie viel Gold und Rekruten horten große Länder?
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Horten', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const s = createGame(scn, Number(process.env.SEED ?? 4));
  const out: string[] = [];
  for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 5); d++) {
    tick(s);
    if (d % 365 === 0) {
      const top = s.countries.filter((c) => c.alive).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income).slice(0, 30), days = top.map((c) => c.treasury / Math.max(0.05, s.stats[c.id].income)).sort((a, b) => a - b);
      out.push(`J${d / 365} Die 30 reichsten: Schatz in Tagen Einkommen Mitte ${Math.round(days[15])}, oberes Viertel ${Math.round(days[23])}, Spitze ${Math.round(days[29])}; Einkommen ${top.reduce((n, c) => n + s.stats[c.id].income, 0).toFixed(1)}, Erster ${s.stats[top[0].id].income.toFixed(1)}, Heer ${Math.round(top.reduce((n, c) => n + s.stats[c.id].armyStrength, 0) / 1000)}k, lebende Länder ${s.countries.filter((c) => c.alive && c.overlord < 0).length}, Kriege ${s.wars.length}`);
      for (const t of ['CH1', 'US1', 'IND', 'RUS', 'DEU', 'BRA']) {
        const i = s.countries.findIndex((c) => c.tag === t); const c = s.countries[i], st = s.stats[i];
        out.push(`J${d / 365} ${t}: lebt ${c.alive} Armeen ${st.armies} (${Math.round(st.armyStrength / 1000)}k) Rekruten ${Math.round(c.manpower / 1000)}k/${Math.round(st.manpowerCap / 1000)}k Gold ${Math.round(c.treasury)} netto ${(st.income - st.upkeep).toFixed(2)} Zellen ${st.cells}`);
      }
    }
  }
  fs.writeFileSync(`hoard-report${process.env.OUT ?? ''}.txt`, out.join('\n') + '\n');
}, 600000);
