// Was erlebt ein mittelgroßes Land? Fragen an den Spieler je Jahr und Art, längste Stille und warum es keinen Krieg beginnt.
// Aufruf: TAGS=POL,GRC SEED=8 YEARS=8 npx vitest run --mode balance tools/quiet.test.ts; Ausgabe: play-quiet-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { ripePeace } from '../src/ui/harvest';
import { TARGET_ODDS } from '../src/sim/advice';
import { defensePower, power, resistance } from '../src/sim/ai-diplomacy';
import { allied } from '../src/sim/diplomacy';
import { canDeclareWar } from '../src/sim/actions';
import { asks } from '../src/sim/pace';
import { buildScenario } from '../src/data/scenario';
import { doHearts, heartsActBlock, heartsBlock, heartsChoices, heartsPace, heartsNear, applyCommand, prepBlock, shielded, bestTarget, createGame, enemiesOf, nationCounsel, ambitionCounsel, tick, type DeputyArea, type GameState } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
/** Woran scheitert jeder Nachbar als Ziel? Die häufigste Ursache zählt: erst Verbot, dann Stärke, dann die Welt. */
const reason = (s: GameState, p: number): string => {
  const out: string[] = [];
  for (const c of s.stats[p].neighbors) if (s.countries[c].alive && s.countries[c].overlord !== p) out.push(allied(s, p, c) ? 'verbündet' : !canDeclareWar(s, p, c) ? 'verboten' : power(s, p) < TARGET_ODDS * power(s, c) ? 'zu stark' : power(s, p) < TARGET_ODDS * defensePower(s, c) ? 'Beistand' : 'Bedrohung');
  return ['Bedrohung', 'Beistand', 'verboten', 'verbündet', 'zu stark'].find((x) => out.includes(x)) ?? 'keine Nachbarn';
};
it('Stille', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), seed = Number(process.env.SEED ?? 8);
  for (const tag of (process.env.TAGS ?? 'POL').split(',')) {
    const s = createGame(scn, seed, { aiSkill: Number(process.env.SKILL ?? 1) as 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), out: string[] = [], WAR = process.env.WAR !== '0';
    if (process.env.MINISTER !== '0') for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    let n: Record<string, number> = {}, why: Record<string, number> = {}, last = 0, gap = 0;
    for (let d = 0; d <= 365 * Number(process.env.YEARS ?? 8) && s.countries[p].alive; d++) {
      if (d && d % 365 === 0) { out.push(`Jahr ${d / 365} F${s.stats[p].cells} Eink ${s.stats[p].income.toFixed(1)} Gold ${Math.round(s.countries[p].treasury)} Bed ${Math.round(s.countries[p].threat ?? 0)} | Fragen ${Object.values(n).reduce((a, b) => a + b, 0)} längste Stille ${gap} ${JSON.stringify(n)} | kein Krieg: ${JSON.stringify(why)}`); n = {}; why = {}; gap = 0; }
      if (d > 90 && d % 5 === 0) {
        const k = s.countries[p], war = enemiesOf(s, p).length, no = (w: string) => { why[w] = (why[w] ?? 0) + 5; };
        const free = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id), ripe = ripePeace(s);
        if (free.length && war) applyCommand(s, p, { t: 'auto', ids: free, on: true });
        if (ripe) applyCommand(s, p, { t: 'treaty', target: ripe.foe, list: ripe.list });
        if (war) no('im Krieg'); else if ((k.stab ?? 60) < 45) no('Zufriedenheit'); else if ((k.weary ?? 0) > 0.3) no('Müdigkeit'); else if (k.treasury < 20 * s.stats[p].income) no('Gold');
        else { const x = bestTarget(s, p); if (!x) no(reason(s, p)); else if (WAR && !applyCommand(s, p, { t: 'declareWar', target: x.c })) no('verboten'); }
        // Geheimer Plan: Helfer fernhalten, bis das Ziel allein dasteht, dann angreifen
        if (process.env.PLAN && !war && (k.stab ?? 60) >= 45 && (k.weary ?? 0) < 0.3) {
          const x = s.scheme, sh = x || bestTarget(s, p) ? null : shielded(s);
          if (sh && applyCommand(s, p, { t: 'scheme', foe: sh.c })) out.push(`  T${d} Plan gegen ${s.countries[sh.c].tag}, ${sh.helpers.length} Helfer, ${sh.cost.toFixed(0)} Gold`);
          else if (x && !x.doing && !x.hit) {
            if (power(s, p) >= TARGET_ODDS * resistance(s, p, x.foe)) { if (applyCommand(s, p, { t: 'declareWar', target: x.foe })) out.push(`  T${d} Krieg gegen ${s.countries[x.foe].tag} F${s.stats[p].cells} aufgeflogen ${x.out ?? 'nein'} Gegner ${enemiesOf(s, p).length}`); }
            else if (!(x.sus > 25 && !x.out && applyCommand(s, p, { t: 'prep', id: 'hide' })) && !applyCommand(s, p, { t: 'prep', id: 'isolate' }) && ['help', 'done'].includes(prepBlock(s, 'isolate'))) { applyCommand(s, p, { t: 'prep', id: 'drop' }); out.push(`  T${d} Plan aufgegeben`); }
          }
        }
        const g = nationCounsel(s), a = ambitionCounsel(s);
        if (process.env.HEARTS) { // um Regionen werben
          const x = s.hearts, was = s.stats[p].cells;
          if (!x) { const y = heartsNear(s).filter((n) => heartsBlock(s, n) === '').flatMap((n) => heartsChoices(s, n).map((i) => ({ n, i, v: heartsPace(s, n, i) }))).sort((a, b) => b.v - a.v)[0]; if (y && doHearts(s, 'start', y.n, y.i)) out.push(`  T${d} wirbt in ${s.countries[y.n].tag} ${y.v.toFixed(2)} am Tag`); }
          else if (x.ask) { const list = x.ask === 'protest' ? ['pay', 'calm'] as const : ['buy', 'join'] as const; for (const a of list) if (doHearts(s, a)) { out.push(`  T${d} ${a} F${was}>${s.stats[p].cells}`); break; } }
          else if (!heartsActBlock(s, 'push') && s.countries[p].treasury > 25 * s.stats[p].income) doHearts(s, 'push');
        }
        if (g) applyCommand(s, p, { t: 'nation', id: g });
        if (a) applyCommand(s, p, { t: 'ambition', id: a.id });
      }
      tick(s);
      if (process.env.WARS) for (const w of s.wars) if ((w.a === p || w.b === p) && (w.start === s.day - 1 || w.start === s.day || s.day % 60 === 0)) { const e = w.a === p ? w.b : w.a; out.push(`  T${d} ${w.a === p ? 'wir gegen' : 'gegen uns'} ${s.countries[e].tag}${w.help !== undefined ? ` hilft ${s.countries[w.help].tag}` : ''} Macht ${(power(s, p) / Math.max(1, power(s, e))).toFixed(1)} F${s.stats[p].cells} Beute ${s.landCells.reduce((n, i) => n + (s.owner[i] === p && s.core[i] !== p ? 1 : 0), 0)} Bez ${Math.round(s.relations[e * s.countries.length + p])}`); }
      for (const e of s.events) if (e.type === 'proxy' && e.how !== 'pay') out.push(`  T${d} Stellvertreter ${e.how}: ${s.countries[e.by].tag} im Krieg gegen ${s.countries[e.foe].tag}`);
      let any = false;
      for (const e of s.events) if (asks(e, p, s)) { n[e.type] = (n[e.type] ?? 0) + 1; any = true; }
      if (any) last = d; else gap = Math.max(gap, d - last);
    }
    fs.writeFileSync(`play-quiet-${tag}${seed}${process.env.PLAN ? 'plan' : ''}S${process.env.SKILL ?? 1}.txt`, out.join('\n') + '\n');
  }
}, 3_600_000);
