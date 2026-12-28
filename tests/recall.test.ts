// Rückruf aus Übersee: Nach einem fernen Krieg bleibt nicht das ganze Heer auf der anderen Seite der Welt.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick, type GameState } from '../src/sim';
import { declareWar, recruitFree } from '../src/sim/actions';
import { landmass } from '../src/sim/ai-war';
import { posts, recall } from '../src/sim/garrison';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Frankreich mit fünf Armeen in Französisch-Guayana und keiner daheim. */
function world(player: string) {
  const s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), fr = id('FR1');
  s.player = id(player); s.day = 100; s.alliances = [];
  s.armies = s.armies.filter((a) => a.owner !== fr);
  const home = landmass(s, s.countries[fr].capital), far = [...s.landCells].find((c) => s.owner[c] === fr && landmass(s, c) === landmass(s, s.countries[id('BRA')].capital))!;
  recruitFree(s, fr, 5, 20000); updateStats(s);
  const own = s.armies.filter((a) => a.owner === fr);
  for (const a of own) a.cell = far;
  const heading = () => own.filter((a) => a.path.length && landmass(s, a.path[a.path.length - 1]) === home || landmass(s, a.cell) === home).length;
  return { s, id, fr, own, heading };
}
const often = (s: GameState, id: number) => { for (let i = 0; i < 5; i++) recall(s, id); };
describe('Rückruf aus Übersee', () => {
  it('Alle bis auf eine Besatzung fahren heim, auch im Krieg gegen einen Nachbarn daheim', () => {
    const { s, id, fr, heading } = world('DEU');
    declareWar(s, id('CHE'), fr); often(s, fr);
    expect(heading()).toBe(4);
  });
  it('Steht der Gegner auf derselben Landmasse, bleibt das Heer dort', () => {
    const { s, id, fr, heading } = world('DEU');
    declareWar(s, fr, id('SUR')); often(s, fr);
    expect(heading()).toBe(0);
  });
  it('Der Armeeminister holt deine Armeen heim, „Halten“ gilt weiter, und ohne ihn bleibt alles, wo du es hinstellst', () => {
    const run = (staff: boolean) => {
      const { s, fr, own, heading } = world('FR1');
      if (staff) applyCommand(s, fr, { t: 'deputy', area: 'army', on: true });
      own[4].stance = 'hold'; const at = own[4].cell;
      for (let i = 0; i < 40; i++) tick(s);
      expect(own[4].cell).toBe(at);
      return heading();
    };
    expect(run(true)).toBe(3); expect(run(false)).toBe(0);
  });
  it('Grenzen in Übersee binden im Frieden nur einen kleinen Teil des Heeres', () => {
    const { s, fr } = world('DEU'), home = landmass(s, s.countries[fr].capital);
    expect(posts(s, fr).filter((x) => landmass(s, x.cell) !== home).reduce((v, x) => v + x.w, 0)).toBeLessThan(0.2);
  });
});
