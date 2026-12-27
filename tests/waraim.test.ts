// Kriegsziele: Auswahl, Fortschritt, Guthaben im Vertrag, Nachsetzen mit Risiko, Speichern.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AIM_CREDIT, aimAsk, aimOf, aimOptions, applyCommand, createGame, loadGame, mods, saveGame, treatyBudget, type GameState } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { refreshMods } from '../src/sim/mods';
import { updateStats } from '../src/sim/state';
import { captureCell } from '../src/sim/war';
import { warAimStep } from '../src/sim/waraim';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
function war(me = 'DEU', foe = 'POL', attack = true) {
  const s = createGame(scn, 3), p = (s.player = id(s, me)), e = id(s, foe);
  s.day = 100;
  expect(attack ? declareWar(s, p, e) : declareWar(s, e, p)).toBe(true);
  return { s, p, e };
}
/** Nimmt dem Feind `n` Felder ab, nur keine Hauptstadt. */
function take(s: GameState, by: number, from: number, n: number) {
  for (const c of s.landCells) { if (n <= 0) break; if (s.owner[c] === from && c !== s.countries[from].capital) { captureCell(s, c, by); n--; } }
  updateStats(s);
}
describe('Kriegsziele', () => {
  it('Landziel: Bonus, Erfolg, Punkte im Vertrag, danach Nachsetzen', () => {
    const { s, p, e } = war();
    expect(aimAsk(s)).toBe(e);
    expect(aimOptions(s, e)).not.toContain('hold'); // nur für Angegriffene
    refreshMods(s);
    const before = mods(s, p).hostile;
    expect(applyCommand(s, p, { t: 'warAim', foe: e, id: 'land' })).toBe(true);
    expect(applyCommand(s, p, { t: 'warAim', foe: e, id: 'army' })).toBe(false);
    refreshMods(s);
    expect(mods(s, p).hostile).toBeCloseTo(before + 0.15);
    take(s, p, e, aimOf(s, e)!.need!);
    const plain = treatyBudget(s, p, e);
    warAimStep(s);
    expect(aimOf(s, e)!.state).toBe('won');
    expect(treatyBudget(s, p, e)).toBe(plain + AIM_CREDIT.land);
    const x = loadGame(saveGame(s));
    expect(aimAsk(x)).toBe(e);
    expect(aimOptions(x, e)).not.toContain('land');
    expect(applyCommand(x, p, { t: 'warAim', foe: e, id: 'capital' })).toBe(true);
    captureCell(x, x.countries[e].capital, p);
    updateStats(x);
    warAimStep(x);
    expect(aimOf(x, e)!.credit).toBe(AIM_CREDIT.land + AIM_CREDIT.capital);
  });
  it('Verpasste Frist kostet Stabilität und alle Punkte', () => {
    const { s, p, e } = war();
    applyCommand(s, p, { t: 'warAim', foe: e, id: 'land' });
    take(s, p, e, aimOf(s, e)!.need!);
    warAimStep(s);
    applyCommand(s, p, { t: 'warAim', foe: e, id: 'capital' });
    const stab = s.countries[p].stab ?? 60;
    s.day = aimOf(s, e)!.until! + 1;
    warAimStep(s);
    expect(aimOf(s, e)).toMatchObject({ state: 'over', credit: 0 });
    expect(s.countries[p].stab).toBeLessThan(stab);
    expect(aimAsk(s)).toBe(-1);
  });
  it('Standhalten: nach einem Jahr gewonnen, mit gefallener Hauptstadt sofort verloren', () => {
    const { s, p, e } = war('POL', 'DEU', false), y = loadGame(saveGame(s));
    expect(applyCommand(s, p, { t: 'warAim', foe: e, id: 'hold' })).toBe(true);
    s.day += 364; warAimStep(s);
    expect(aimOf(s, e)!.state).toBe('run');
    s.day++; warAimStep(s);
    expect(aimOf(s, e)!.state).toBe('won');
    applyCommand(y, p, { t: 'warAim', foe: e, id: 'hold' });
    captureCell(y, y.countries[p].capital, e);
    y.day++; warAimStep(y);
    expect(aimOf(y, e)!.state).toBe('over');
  });
  it('Verzicht, abgelaufene Wahlzeit und Friede', () => {
    const { s, p, e } = war(), y = loadGame(saveGame(s));
    expect(applyCommand(s, p, { t: 'warAim', foe: e, id: 'none' })).toBe(true);
    expect(aimAsk(s)).toBe(-1);
    y.day += 61;
    expect(aimAsk(y)).toBe(-1);
    expect(applyCommand(y, p, { t: 'warAim', foe: e, id: 'land' })).toBe(false);
    makePeace(s, p, e); warAimStep(s);
    expect(s.waraims).toHaveLength(0);
  });
  it('Texte in beiden Sprachen', () => { for (const k of Object.keys(deFront).filter((x) => /^(wa|was_|wa_|ev_wa|sit_waraim)/.test(x))) expect((enFront as Record<string, string>)[k], k).toBeTruthy(); });
});
it('Mehrere Kriege auf einmal: Nur eine Frage, und dasselbe Ziel hilft nur einmal', () => {
  const { s, p, e } = war('DEU', 'POL', false), f = id(s, 'FR1');
  expect(declareWar(s, f, p)).toBe(true);
  const main = aimAsk(s), other = main === e ? f : e;
  expect(s.stats[main].armyStrength).toBeGreaterThanOrEqual(s.stats[other].armyStrength);
  expect(applyCommand(s, p, { t: 'warAim', foe: main, id: 'hold' })).toBe(true);
  expect(aimAsk(s)).toBe(-1);
  refreshMods(s); const def = mods(s, p).def;
  expect(applyCommand(s, p, { t: 'warAim', foe: other, id: 'hold' })).toBe(true); // im Länderfenster geht es weiter
  refreshMods(s);
  expect(mods(s, p).def).toBeCloseTo(def);
});
