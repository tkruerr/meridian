// Reichsziele und Weltkrisen.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AMBITIONS, PERKS, ambitionProgress, applyCommand, createGame, loadGame, mods, relation, saveGame, type GameState } from '../src/sim';
import { ambitionStep } from '../src/sim/ambition';
import { crisisStep, startCrisis } from '../src/sim/crisis';
import { refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
const game = (tag = 'DEU') => { const s = createGame(scn, 5, { aiAggression: 0 }); s.player = id(s, tag); return s; };
/** Lässt `x` untergehen; sein Land fällt an `by`. */
function conquer(s: GameState, by: number, x: number) {
  for (const i of s.landCells) if (s.owner[i] === x) s.owner[i] = by;
  s.armies = s.armies.filter((a) => a.owner !== x);
  s.countries[x].alive = false; s.countries[x].fellOn = s.day;
  updateStats(s);
}

it('alle Texte in beiden Sprachen', () => {
  const need = [...AMBITIONS.flatMap((a) => ['an_' + a.id, 'am_' + a.id]), ...['climate', 'uprising', 'hegemon'].flatMap((k) => ['cr_' + k, 'crd_' + k, `ev_crisis_${k}_start`, `ev_crisis_${k}_won`]), 'crd_hegemonUs', 'ev_crisis_climate_lost', 'ev_crisis_hegemon_lost', ...['offer', 'start', 'won', 'lost'].map((x) => 'ev_ambition_' + x)];
  for (const tx of [deFront, enFront] as Record<string, string>[]) for (const k of need) expect(tx[k], k).toBeTruthy();
});

describe('Reichsziele', () => {
  it('drei Vorschläge, Wahl, Erfolg mit dauerhaftem Vorteil', () => {
    const s = game(), p = s.player;
    s.day = 60; ambitionStep(s);
    expect(s.ambitionOffer).toHaveLength(3);
    expect(applyCommand(s, p, { t: 'ambition', id: 'gibtsnicht' })).toBe(false);
    s.ambitionOffer = ['sword'];
    const before = mods(s, p).upkeep;
    expect(applyCommand(s, p, { t: 'ambition', id: 'sword' })).toBe(true);
    expect(applyCommand(s, p, { t: 'ambition', id: 'sword' })).toBe(false);
    ambitionStep(s);
    expect(s.countries[p].perks).toBeUndefined();
    s.counters = { battles: 15 };
    expect(ambitionProgress(s).have).toBe(15);
    ambitionStep(s);
    expect(s.countries[p].perks).toEqual(['sword']);
    expect(s.ambition).toBeUndefined();
    refreshMods(s);
    expect(mods(s, p).upkeep).toBeCloseTo(before - 0.12);
    expect(loadGame(saveGame(s)).countries[p].perks).toEqual(['sword']);
  });
  it('verfehlt nach der Frist: Stabilität sinkt, ein Jahr Pause', () => {
    const s = game(), p = s.player;
    s.ambitionOffer = ['sword'];
    applyCommand(s, p, { t: 'ambition', id: 'sword' });
    const stab = s.countries[p].stab ?? 60;
    s.day = s.ambition!.until; ambitionStep(s);
    expect(s.countries[p].stab).toBe(stab - 10);
    expect(s.nextAmbition).toBe(s.day + 365);
  });
  it('jedes Ziel hat einen Vorteil und ist am Anfang nicht schon erreicht', () => {
    for (const tag of ['DEU', 'LUX', 'IND', 'BRA']) {
      const s = game(tag), p = s.player;
      for (const d of AMBITIONS) {
        expect(PERKS[d.id], d.id).toBeDefined();
        const arg = d.arg ? d.arg(s, p) : -1;
        if ((d.when && !d.when(s, p)) || (d.arg && arg < 0)) continue;
        expect(d.now(s, p, arg) - (d.delta ? d.now(s, p, arg) : 0), `${tag} ${d.id}`).toBeLessThan(d.goal(s, p, arg));
      }
    }
  });
});

describe('Weltkrisen', () => {
  it('Klima: ein voller Fonds rettet das Einkommen und bringt Zahlern Freunde', () => {
    const s = game(), p = s.player;
    expect(startCrisis(s, 'climate')).toBe(true);
    expect(startCrisis(s, 'climate')).toBe(false);
    expect(applyCommand(s, p, { t: 'aid', level: 3 })).toBe(false);
    expect(applyCommand(s, p, { t: 'aid', level: 2 })).toBe(true);
    const friend = s.countries.find((c) => c.aid && c.id !== p)!.id, rel = relation(s, p, friend), gold = s.countries[p].treasury, inc = s.cellIncome[s.landCells[0]];
    crisisStep(s);
    expect(s.countries[p].treasury).toBeLessThan(gold);
    s.crisis!.fund = s.crisis!.goal; crisisStep(s);
    expect(s.crisis).toBeUndefined();
    expect(relation(s, p, friend)).toBeGreaterThan(rel);
    expect(s.cellIncome[s.landCells[0]]).toBe(inc);
    expect(s.countries.every((c) => c.aid === undefined)).toBe(true);
  });
  it('Klima: gescheitert kostet überall Einkommen', () => {
    const s = game(), i = s.landCells.find((c) => s.cellIncome[c] > 0)!, inc = s.cellIncome[i];
    startCrisis(s, 'climate');
    s.day = s.crisis!.until; crisisStep(s);
    expect(s.cellIncome[i]).toBeCloseTo(inc * 0.92);
  });
  it('Erhebungen: eroberte Völker kündigen Aufstände an, ohne Eroberer gibt es keine Krise', () => {
    const s = game(), p = s.player, x = id(s, 'CZE');
    expect(startCrisis(s, 'uprising')).toBe(false);
    conquer(s, p, x);
    s.day += 3000;
    expect(startCrisis(s, 'uprising')).toBe(true);
    expect(s.countries[x].unrestFrom).toBe(p);
  });
  it('Vormacht: die Welt wendet sich gegen den Eroberer; hält er stand, wird er belohnt', () => {
    const s = game(), p = s.player, pol = id(s, 'POL'), fra = s.stats[p].neighbors.find((n) => n !== pol)!;
    expect(startCrisis(s, 'hegemon')).toBe(false);
    conquer(s, p, pol);
    s.countries[p].heldForeign = 257;
    const rel = relation(s, p, fra);
    expect(startCrisis(s, 'hegemon')).toBe(true);
    expect(s.crisis!.arg).toBe(p);
    expect(s.countries[p].threat).toBeGreaterThanOrEqual(40);
    expect(relation(s, p, fra)).toBeLessThan(rel);
    const stab = s.countries[p].stab ?? 60;
    expect(loadGame(saveGame(s)).crisis).toEqual(s.crisis);
    s.day = s.crisis!.until; crisisStep(s);
    expect(s.countries[p].stab).toBe(stab + 15);
    expect(s.nextCrisis).toBeGreaterThan(s.day);
  });
});
