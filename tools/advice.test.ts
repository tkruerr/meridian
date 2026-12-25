// Wie weit kommt, wer nur den Vorschlägen unter „Lage“ folgt? (nicht Teil der normalen Tests)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, canInvest, canResearch, createGame, cheapPeace, enemiesOf, inTrouble, shortArmies, tick, TECHS } from '../src/sim';
import { bestBuild, bestPact, bestTarget, neighborRisk } from '../src/ui/advice';
import { ripePeace } from '../src/ui/harvest';
import { bestSpend, buyRemedy, calmRemedy, purseRemedy } from '../src/ui/remedy';

it('Nichtstun, Frieden und Krieg nach Vorschlag', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const me of ['ITA', 'POL', 'VNM', 'BRA', 'SWE', 'EGY']) for (const way of ['Frieden', 'Schutz', 'Schutz+', 'Krieg', 'Krieg+', 'Krieg++', 'Schutz+$', 'Krieg++$']) for (const seed of [1, 2]) {
    const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === me)), k = s.countries[p], line: string[] = [];
    const why: string[] = [], n = { bau: 0, pakt: 0, ausbau: 0, tech: 0, krieg: 0, heer: 0, bund: 0, kauf: 0, ruhe: 0, kasse: 0, ernte: 0, ausweg: 0, gold: 0 };
    for (let d = 0; d <= 5 * 365; d++) {
      if (d % 365 === 0) { const inc = s.countries.filter((c) => c.alive).map((c) => s.stats[c.id].income).sort((a, b) => b - a); line.push(`${s.stats[p].income.toFixed(2)} (${inc.indexOf(s.stats[p].income) + 1}.) ${s.stats[p].cells}F ${Math.round(k.treasury)}G S${Math.round(k.stab ?? 0)}`); }
      if (!k.alive) { line.push('untergegangen'); break; }
      if (way !== 'nichts') {
        const b = bestBuild(s, p), c = bestPact(s, p), sh = shortArmies(s);
        if (way.includes('+')) { // Warnungen, die sich per Klick lösen lassen
          const st = s.stats[p], buy = buyRemedy(s, p), calm = (k.stab ?? 60) < 40 ? calmRemedy(s, p) : null, purse = k.treasury < 0 || st.upkeep >= 0.85 * st.income ? purseRemedy(s, p) : null;
          for (const x of buy?.cmds ?? []) if (applyCommand(s, p, x)) n.kauf++;
          for (const x of calm?.cmds ?? []) if (applyCommand(s, p, x)) n.ruhe++;
          for (const x of purse?.cmds ?? []) if (applyCommand(s, p, x)) n.kasse++;
        }
        const sp = way.endsWith('$') ? bestSpend(s, p) : null; // übriges Gold sinnvoll ausgeben
        if (sp) for (const x of sp.cmds) if (applyCommand(s, p, x)) { n.gold++; why.push(`${d}:${sp.id} ${sp.what}${sp.target >= 0 ? s.countries[sp.target].tag : ''} ${sp.cost.toFixed(1)}`); }
        if (way.includes('++')) { // Kriege im richtigen Moment beenden, verlorene so früh wie möglich
          const x = ripePeace(s);
          if (x && applyCommand(s, p, { t: 'treaty', target: x.foe, list: x.list })) { n.ernte++; why.push(`${d}:${s.countries[x.foe].tag} ${x.why} ${x.list.join('+')}`); }
          if (inTrouble(s)) for (const e of enemiesOf(s, p)) { const l = cheapPeace(s, e); if (l && applyCommand(s, p, { t: 'treaty', target: e, list: l })) { n.ausweg++; break; } }
        }
        const r = way === 'Frieden' ? null : neighborRisk(s, p);
        if (r && r.ally >= 0) { if (applyCommand(s, p, { t: 'proposeAlliance', target: r.ally })) n.bund++; } else if (r) for (let i = 0; i < r.armies; i++) if (applyCommand(s, p, { t: 'recruit' })) n.heer++;
        for (let i = 0; i < sh; i++) if (applyCommand(s, p, { t: 'recruit' })) n.heer++;
        if (b && applyCommand(s, p, { t: 'city', city: b.city, b: b.b })) n.bau++;
        if (c >= 0 && applyCommand(s, p, { t: 'pact', target: c })) n.pakt++;
        if (!k.research) { const id = TECHS.find((x) => canResearch(s, p, x.id))?.id; if (id && applyCommand(s, p, { t: 'research', id })) n.tech++; }
        if (canInvest(s, p) && !enemiesOf(s, p).length && applyCommand(s, p, { t: 'invest' })) n.ausbau++;
        if (way.startsWith('Krieg') && !enemiesOf(s, p).length && (k.stab ?? 60) >= 40 && (k.weary ?? 0) < 0.5 && d > 30) { const x = bestTarget(s, p); if (x) { if (!s.muster) { applyCommand(s, p, { t: 'muster', on: true }); applyCommand(s, p, { t: 'standing', mode: 'attack' }); } if (applyCommand(s, p, { t: 'declareWar', target: x.c })) n.krieg++; } }
      }
      tick(s);
    }
    out.push(`${me} ${way} ${seed}: ${line.join(' | ')} ${JSON.stringify(n)} ${why.join(', ')}`);
  }
  fs.writeFileSync('play-advice.txt', out.join('\n') + '\n');
}, 1800000);
