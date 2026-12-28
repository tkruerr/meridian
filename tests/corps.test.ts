// Hilfstruppen: Kleine und ferne Vasallen führen keinen Krieg auf dem Papier, sondern schicken ihrem Herrn Männer.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { declareWar, vassalize } from '../src/sim/actions';
import { formAlliance, sendsMen, warGivers, warJoiners } from '../src/sim/diplomacy';
import { atWar } from '../src/sim/state';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function world(player: string) {
  const s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x);
  s.player = id(player); s.day = 100; s.alliances = []; s.guarantees = [];
  return { s, id, deu: id('DEU'), pol: id('POL') };
}
describe('Hilfstruppen der Vasallen', () => {
  it('Ein ferner Vasall schickt Männer und führt selbst keinen Krieg', () => {
    const { s, id, deu, pol } = world('DEU'), far = id('NZ1');
    vassalize(s, far, deu); s.countries[far].manpower = 50000; const men = s.countries[deu].manpower;
    s.events.length = 0; declareWar(s, deu, pol);
    expect(atWar(s, deu, pol)).toBe(true); expect(atWar(s, far, pol)).toBe(false);
    expect(s.countries[far].manpower).toBe(35000); expect(s.countries[deu].manpower).toBe(men + 15000);
    expect(s.events.filter((e) => e.type === 'corps')).toEqual([{ type: 'corps', men: 15000, foe: pol }]);
  });
  it('Das gilt auch für den Angegriffenen, und unter Bots gibt es keine Meldung', () => {
    const { s, id, deu, pol } = world('BRA'), far = id('NZ1');
    vassalize(s, far, pol); s.countries[far].manpower = 50000; const men = s.countries[pol].manpower;
    declareWar(s, deu, pol);
    expect(atWar(s, far, deu)).toBe(false); expect(s.countries[pol].manpower).toBe(men + 15000);
    expect(s.events.some((e) => e.type === 'corps')).toBe(false);
  });
  it('Nachbarn des Feindes und der Spieler selbst kämpfen weiter mit', () => {
    const { s, id, deu, pol } = world('BRA'), cze = id('CZE');
    vassalize(s, cze, deu); s.stats[cze].armyStrength = 0;
    expect(sendsMen(s, cze, deu, pol)).toBe(false);
    vassalize(s, s.player, deu); expect(sendsMen(s, s.player, deu, pol)).toBe(false);
  });
  it('Greift der Spieler an, schicken ferne schwache Verbündete nur Männer, nahe kämpfen', () => {
    const { s, id, deu, pol } = world('DEU'), far = id('NZ1'), near = id('CZE');
    formAlliance(s, far, pol); formAlliance(s, near, pol); s.countries[far].manpower = 40000;
    expect(warJoiners(s, deu, pol)).toEqual([near]); expect(warGivers(s, deu, pol)).toEqual([far]);
    const men = s.countries[pol].manpower; declareWar(s, deu, pol);
    expect(atWar(s, far, deu)).toBe(false); expect(atWar(s, near, deu)).toBe(true);
    expect(s.countries[far].manpower).toBe(28000); expect(s.countries[pol].manpower).toBe(men + 12000);
  });
  it('Unter Bots schickt auch ein Vasall neben seinem Herrn nur Männer, wenn der Feind weit weg ist; beim Spieler kämpft er', () => {
    for (const player of ['BRA', 'DEU']) {
      const { s, id, deu } = world(player), cze = id('CZE'), foe = id('EGY');
      vassalize(s, cze, deu); s.stats[cze].armyStrength = 0.1 * s.stats[foe].armyStrength;
      expect(sendsMen(s, cze, deu, foe)).toBe(player === 'BRA');
    }
  });
  it('Dem Spieler steht auch ein ferner Verbündeter selbst bei', () => {
    const { s, id, deu, pol } = world('POL'), far = id('NZ1');
    formAlliance(s, far, pol); expect(warJoiners(s, deu, pol)).toContain(far); expect(warGivers(s, deu, pol)).toEqual([]);
  });
  it('Die Meldung gibt es in beiden Sprachen', () => { for (const l of [deFront, enFront] as Record<string, string>[]) { expect(l.ev_corps).toContain('{{n}}'); expect(l.ev_corps).toContain('{{c}}'); } });
});
