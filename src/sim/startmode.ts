// Startszenarien: Ausgangslage der Welt je nach gewähltem Modus.

import { cellIncomeOf, costFactorFromDev, techFromDev } from './balance';
import { setupCold } from './cold';
import { TECHS } from './techtree';
import { NONE, type GameState, type StartMode } from './types';

export const START_MODES: readonly StartMode[] = ['modern', 'equal', 'powder', 'future', 'cold'];
const EQUAL_POP = 30e6;
const EQUAL_DEV = 20;

export function applyStartMode(s: GameState): void {
  const mode = s.settings.mode ?? 'modern';
  if (mode === 'cold') setupCold(s);
  if (mode === 'equal') {
    // Gleiche Chancen: jedes Land hat gleich viele Einwohner, Einkommen und Technik, nur die Lage unterscheidet sich
    const cells = new Int32Array(s.countries.length);
    for (const i of s.landCells) if (s.owner[i] !== NONE) cells[s.owner[i]]++;
    for (const i of s.landCells) {
      const o = s.owner[i];
      if (o === NONE) continue;
      s.pop[i] = EQUAL_POP / cells[o];
      s.cellIncome[i] = cellIncomeOf(s.pop[i], EQUAL_DEV);
    }
    for (const c of s.countries) { c.dev = EQUAL_DEV; c.tech = techFromDev(EQUAL_DEV); c.costFactor = costFactorFromDev(EQUAL_DEV); }
  }
  if (mode === 'powder') {
    // Pulverfass: Nachbarn verabscheuen sich, wer sich nicht berührt, rückt zusammen; die KI ist angriffslustiger
    const n = s.countries.length;
    for (const c of s.countries) {
      c.aggression = Math.min(1, c.aggression + 0.3);
      for (const b of s.stats[c.id].neighbors) {
        if (b <= c.id) continue;
        const v = Math.max(-100, Math.min(100, s.relations[c.id * n + b] - 35));
        s.relations[c.id * n + b] = v; s.relations[b * n + c.id] = v;
      }
    }
  }
  for (const c of s.countries) {
    c.stab = 60;
    // Wohlhabende Länder starten mit einem kleinen Vorsprung
    const known = mode === 'equal' ? [] : c.dev >= 30 ? ['education', 'industry', 'health', 'drill', 'agrar'] : c.dev >= 12 ? ['industry', 'agrar', 'drill'] : c.dev >= 5 ? ['agrar'] : [];
    if (mode === 'future') {
      const tier = c.dev >= 30 ? 4 : c.dev >= 10 ? 3 : 2;
      for (const t of TECHS) if (t.tier <= tier && !known.includes(t.id)) known.push(t.id);
      // Voraussetzungen aus höheren Stufen (z. B. digital vor Satelliten) dürfen nicht fehlen
      for (let changed = true; changed;) {
        changed = false;
        for (let i = known.length - 1; i >= 0; i--) {
          const t = TECHS.find((x) => x.id === known[i])!;
          if (!t.need.every((q) => known.includes(q))) { known.splice(i, 1); changed = true; }
        }
      }
    }
    if (known.length) c.techs = known;
  }
}
