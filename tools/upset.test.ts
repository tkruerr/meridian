// Umsturz durchspielen (nicht Teil der normalen Tests): Dauer, Kosten und Erfolg je Paar. Aufruf: npx vitest run --mode balance tools/upset.test.ts; Ausgabe: play-upset.txt
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, UPSET_EDGE, UPSET_STEPS, upsetAsk, upsetBlock, upsetCost, upsetOdds, type UpsetStep } from '../src/sim';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const PAIRS = [['POL', 'BLR'], ['DEU', 'POL'], ['DEU', 'FR1'], ['KEN', 'ETH'], ['KEN', 'US1'], ['BRA', 'ARG'], ['US1', 'RUS'], ['IND', 'PAK'], ['LUX', 'BEL'], ['GRC', 'TUR']];
// Vorgehen: careful verwischt rechtzeitig, bold nie; losgeschlagen wird ab der gewünschten Chance
const PLANS: Record<string, { hide: number; odds: number }> = { vorsichtig: { hide: 30, odds: 0.8 }, mittel: { hide: 45, odds: 0.65 }, frech: { hide: 999, odds: 0.45 } };
it('Umsturz', () => {
  const o: string[] = [];
  for (const [a, b] of PAIRS) {
    const base = createGame(buildScenario(read('modern'), read('modern-extras')), 4), p = (base.player = base.countries.findIndex((c) => c.tag === a)), foe = base.countries.findIndex((c) => c.tag === b);
    for (let d = 0; d < 400; d++) tick(base);
    const save = saveGame(base);
    for (const [name, plan] of Object.entries(PLANS)) {
      const s = loadGame(save); if (upsetBlock(s, foe) && upsetBlock(s, foe) !== 'gold') { o.push(`${a}>${b}: ${upsetBlock(s, foe)}`); break; }
      s.countries[p].treasury = 1e6; applyCommand(s, p, { t: 'upset', act: 'start', foe }); const from = s.day; let gold = 1e6 - s.countries[p].treasury, how = '', outs = 0, odds = 0;
      while (s.upset && !s.upset.won && s.day - from < 950) {
        const x = s.upset, use = (id: UpsetStep) => { const c = upsetCost(s, id); if (applyCommand(s, p, { t: 'upset', act: id })) gold += c; };
        if (upsetAsk(s) === 'out') { outs++; applyCommand(s, p, { t: 'upset', act: 'dare' }); }
        else if (upsetOdds(s) >= plan.odds) { odds = upsetOdds(s); applyCommand(s, p, { t: 'upset', act: 'go' }); }
        else if (!x.doing) use(!x.out && x.sus >= plan.hide ? 'hide' : x.guards < 2 && x.v > 45 ? 'guard' : (s.day - from) % 50 < 25 ? 'fund' : 'radio');
        tick(s); for (const e of s.events) if (e.type === 'upset') how = e.how;
      }
      o.push(`${a}>${b} ${name}: ${s.day - from} Tage, ${(gold / Math.max(0.05, s.stats[p].income)).toFixed(0)} Tageseinnahmen, Chance ${(odds * 100).toFixed(0)} %, ${how}, aufgeflogen ${outs}`);
    }
  }
  fs.writeFileSync('play-upset.txt', o.join('\n')); expect(UPSET_STEPS.length + UPSET_EDGE).toBeGreaterThan(0);
}, 3e6);
