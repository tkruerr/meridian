// Der Lehnsherr entscheidet über Krieg und Frieden: Schließt er Frieden, schweigen auch die Waffen seiner Vasallen.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, type GameState } from '../src/sim';
import { declareWar, followStep, makePeace, vassalize } from '../src/sim/actions';
import { aiDiplomacy } from '../src/sim/ai-diplomacy';
import { hasTruce, atWar, findWar, updateStats } from '../src/sim/state';
import { captureCell } from '../src/sim/war';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function world(player = 'BRA') {
  const s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x);
  s.player = id(player); s.day = 100; s.alliances = []; s.guarantees = []; delete s.leagues;
  return { s, id, deu: id('DEU'), pol: id('POL'), cze: id('CZE'), svk: id('SVK') };
}
const at = (s: GameState, day: number) => { s.day = day; followStep(s); };

describe('Vasallen folgen ihrem Herrn in den Frieden', () => {
  it('Der Frieden des Angreifers gilt für seinen Vasallen', () => {
    const { s, deu, pol, cze } = world();
    vassalize(s, cze, deu); declareWar(s, deu, pol);
    expect(atWar(s, cze, pol)).toBe(true);
    makePeace(s, deu, pol);
    expect(atWar(s, cze, pol)).toBe(false);
    expect(hasTruce(s, cze, pol)).toBe(true);
  });
  it('Der Frieden gilt auch für die Vasallen des Verteidigers', () => {
    const { s, deu, pol, svk } = world();
    vassalize(s, svk, pol); declareWar(s, deu, pol);
    expect(atWar(s, svk, deu)).toBe(true);
    makePeace(s, deu, pol);
    expect(atWar(s, svk, deu)).toBe(false);
  });
  it('Schließt nur der Vasall Frieden, kämpft sein Herr weiter', () => {
    const { s, deu, pol, cze } = world();
    vassalize(s, cze, deu); declareWar(s, deu, pol);
    makePeace(s, cze, pol);
    expect(atWar(s, deu, pol)).toBe(true);
  });
  it('Kriege gegen Dritte bleiben bestehen', () => {
    const { s, deu, pol, cze, id } = world();
    vassalize(s, cze, deu); declareWar(s, deu, pol); declareWar(s, id('AUT'), cze);
    makePeace(s, deu, pol);
    expect(atWar(s, id('AUT'), cze)).toBe(true);
  });
  it('Der Spieler bekommt für alle Vasallen eine einzige Meldung', () => {
    const { s, deu, pol, cze, svk } = world('DEU');
    vassalize(s, cze, pol); vassalize(s, svk, pol); declareWar(s, deu, pol);
    s.events.length = 0; makePeace(s, deu, pol);
    expect(atWar(s, deu, cze) || atWar(s, deu, svk)).toBe(false);
    expect(s.events.filter((e) => e.type === 'peace')).toHaveLength(1);
    expect(s.events.find((e) => e.type === 'follow')).toMatchObject({ foes: expect.arrayContaining([cze, svk]) });
    for (const l of [deFront, enFront] as Record<string, string>[]) { expect(l.ev_follow).toContain('{{c}}'); expect(l.ev_follows).toContain('{{l}}'); }
  });
  it('Alte Spielstände: Ein verwaister Krieg endet im nächsten Monat', () => {
    const { s, deu, pol, cze } = world();
    vassalize(s, cze, deu); declareWar(s, deu, pol);
    s.wars = s.wars.filter((w) => w.a !== deu && w.b !== deu);
    expect(findWar(s, cze, pol)?.help).toBe(deu);
    at(s, 100); expect(atWar(s, cze, pol)).toBe(true);
    at(s, 131); expect(atWar(s, cze, pol)).toBe(false);
  });
  it('Zieht der Spieler für seinen Vasallen in den Krieg, beendet er ihn selbst', () => {
    const { s, deu, pol, cze } = world('DEU');
    vassalize(s, cze, deu); declareWar(s, pol, cze);
    expect(findWar(s, deu, pol)).toMatchObject({ a: deu, help: cze });
    makePeace(s, cze, pol); at(s, 131);
    expect(atWar(s, deu, pol)).toBe(true);
  });
  it('Ein zweiter Friedensschluss am selben Tag ändert nichts mehr', () => {
    const { s, deu, pol, cze } = world('DEU');
    vassalize(s, cze, pol); declareWar(s, deu, pol);
    makePeace(s, deu, pol); s.events.length = 0; const n = s.truces.length;
    makePeace(s, deu, cze);
    expect(s.truces).toHaveLength(n); expect(s.events).toHaveLength(0);
  });
  it('Fordert ein Sieger die Unterwerfung, endet auch der Krieg mit dem Vasallen, ohne dass sein Zug abbricht', () => {
    const { s, deu, pol, cze, svk } = world();
    vassalize(s, cze, pol); vassalize(s, svk, pol); declareWar(s, deu, pol);
    // Polen ist geschlagen: Es hat fast sein ganzes Land und seine Armeen verloren
    s.armies = s.armies.filter((a) => ![pol, cze, svk].includes(a.owner));
    for (const c of s.landCells) if (s.owner[c] === pol && c !== s.countries[pol].capital) captureCell(s, c, deu);
    updateStats(s); s.day += 400;
    for (const w of s.wars) { w.lastOffer = 0; w.start = 100; }
    expect(() => aiDiplomacy(s, deu)).not.toThrow();
  });
  it('Einen mitgebrachten Krieg beendet der neue Lehnsherr nach vier Monaten, einen des Spielers nicht', () => {
    for (const [who, over] of [['BRA', true], ['POL', false]] as const) {
      const { s, deu, pol, cze } = world(who);
      declareWar(s, pol, cze); vassalize(s, cze, deu);
      at(s, 131); expect(atWar(s, pol, cze)).toBe(true);
      at(s, 221); expect(atWar(s, pol, cze)).toBe(!over);
    }
  });
});
