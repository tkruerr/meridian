// Freiwillige: Helfer ohne Front schicken jeden Monat Männer und Gold, und Männer aus dem Ausland verfallen nicht an der Obergrenze.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { addMen, guestMen, idleHelp, VOL_MOST, volunteerStep } from '../src/sim/volunteers';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Polen kämpft gegen Deutschland, Brasilien hilft Polen, findet aber keine Front. */
function world(player = 'POL') {
  const s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x);
  s.player = id(player); s.day = 100;
  const pol = id('POL'), deu = id('DEU'), bra = id('BRA');
  openWar(s, pol, deu); openWar(s, bra, deu).help = pol;
  s.events.length = 0; s.countries[bra].manpower = 1e6; s.countries[bra].treasury = 1e4;
  return { s, pol, deu, bra };
}
const at = (s: GameState, day: number) => { s.day = day; volunteerStep(s); };
describe('Freiwillige', () => {
  it('Ein Helfer ohne Front schickt Männer und Gold, einmal gemeldet', () => {
    const { s, pol, deu, bra } = world(), men = s.countries[pol].manpower, gold = s.countries[pol].treasury;
    at(s, 109); expect(s.countries[pol].manpower).toBe(men); // zu früh
    at(s, 139);
    expect(s.countries[pol].manpower).toBe(men + VOL_MOST); expect(s.countries[bra].manpower).toBe(1e6 - VOL_MOST);
    expect(s.countries[pol].treasury).toBeGreaterThan(gold);
    expect(s.events).toEqual([{ type: 'volunteers', by: bra, men: VOL_MOST, foe: deu }]);
    s.events.length = 0; at(s, 169);
    expect(s.countries[pol].manpower).toBe(men + 2 * VOL_MOST); expect(s.events).toHaveLength(0);
  });
  it('Wer kämpft, wer der Spieler ist oder wessen Freund Frieden hat, schickt nichts', () => {
    const { s, pol, deu, bra } = world(), w = s.wars.find((x) => x.a === bra)!;
    s.day = 139; expect(idleHelp(s, w)).toBe(true);
    w.hot = 120; expect(idleHelp(s, w)).toBe(false); delete w.hot;
    s.player = bra; expect(idleHelp(s, w)).toBe(false); s.player = pol;
    s.wars = s.wars.filter((x) => !(x.a === pol && x.b === deu)); expect(idleHelp(s, w)).toBe(false);
  });
  it('Männer aus dem Ausland bleiben über der Obergrenze erhalten, auch nach dem Laden, und sind nach dem Verbrauch weg', () => {
    const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')); tick(s);
    const c = s.countries[p], cap = s.stats[p].manpowerCap; c.manpower = cap; addMen(c, 20000);
    const y = loadGame(saveGame(s)); for (let i = 0; i < 3; i++) tick(y);
    expect(y.countries[p].manpower).toBeGreaterThan(y.stats[p].manpowerCap + 15000);
    c.manpower = cap - 5000; expect(guestMen(c, cap)).toBe(0); expect(c.guests).toBeUndefined();
  });
  it('Die Meldung gibt es in beiden Sprachen', () => { for (const l of [deFront, enFront] as Record<string, string>[]) for (const k of ['{{by}}', '{{c}}', '{{n}}']) expect(l.ev_volunteers).toContain(k); });
});
