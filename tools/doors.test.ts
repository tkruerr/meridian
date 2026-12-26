// Offene Türen: Bei wie vielen Ländern steht eine Möglichkeit überhaupt offen, Halbjahr für Halbjahr? Gold spielt keine
// Rolle (die Kasse ist voll). Eine Spalte, die auf 0 fällt, ist ein Teil des Spiels, der still verschwindet. (TAGS, YEARS, SEED)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, type GameState } from '../src/sim';
import * as A from '../src/sim/actions';
import { baseBlock } from '../src/sim/base';
import { aiAcceptsAlliance, canAlly, canGuarantee } from '../src/sim/diplomacy';
import { heartsBlock } from '../src/sim/hearts';
import { loanBlock } from '../src/sim/loan';
import { planBlock } from '../src/sim/road';
import { PROJECTS, canBuild } from '../src/sim/projects';
import { ringBlock } from '../src/sim/ring';
import { canSpy } from '../src/sim/spy';
import { canMeet, summitBlock } from '../src/sim/summit';
import { squeezeBlock } from '../src/sim/tradewar';
import { goodsBlock, pactBlock } from '../src/sim/trade';
import { canDemandTribute } from '../src/sim/tribute';
import { ultimatumBlock } from '../src/sim/ultimatum';
import { wallBlock } from '../src/sim/wall';
import { schemeBlock } from '../src/sim/warplan';
import { wonderBlock, WONDER_DAYS, rivalDone } from '../src/sim/wonders';
import { WONDERS } from '../src/sim/mods';
import { bestBuild, bestTarget } from '../src/sim/advice';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const DOORS: Record<string, (s: GameState, p: number, c: number) => boolean> = {
  Gegenbund: (s, p, c) => ringBlock(s, c) === '', Krieg: A.canDeclareWar, Umwerben: A.canImproveRelations, Bund: (s, p, c) => canAlly(s, p, c) && aiAcceptsAlliance(s, c, p), Garantie: canGuarantee, Abkommen: (s, p, c) => pactBlock(s, p, c) === '',
  Nahrung: (s, p, c) => goodsBlock(s, c, p, 0, false) === '', Öl: (s, p, c) => goodsBlock(s, c, p, 1, false) === '', Eisen: (s, p, c) => goodsBlock(s, c, p, 2, false) === '', Erden: (s, p, c) => goodsBlock(s, c, p, 3, false) === '',
  Verkauf: (s, p, c) => [0, 1, 2, 3].some((r) => goodsBlock(s, p, c, r, true) === ''), Kredit: (s, p, c) => loanBlock(s, p, c, 0) === '', Leihen: (s, p, c) => loanBlock(s, c, p, 0) === '',
  Gipfel: (s, p, c) => canMeet(s, c) && summitBlock(s, c) === '', Spion: canSpy, Herzen: (s, p, c) => heartsBlock(s, c) === '', Tribut: canDemandTribute, Ultimatum: (s, p, c) => ultimatumBlock(s, p, c) === '',
  Handelskrieg: (s, p, c) => squeezeBlock(s, c) === '', Kriegsplan: (s, p, c) => schemeBlock(s, c) === '', Wall: (s, p, c) => wallBlock(s, c) === '', Stützpunkt: (s, p, c) => baseBlock(s, c) === '', Straße: (s, p, c) => planBlock(s, c) === '',
};
it('Türen', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), names = Object.keys(DOORS), years = Number(process.env.YEARS ?? 6);
  for (const tag of (process.env.TAGS ?? 'DEU,EGY,POL,BRA').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 3)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), rows: Record<string, number[]> = {};
    for (let d = 0; d <= years * 365; d++) {
      if (d % 180 === 0 && s.countries[p].alive) {
        const gold = s.countries[p].treasury; s.countries[p].treasury = 1e6;
        for (const n of names) (rows[n] ??= []).push(s.countries.filter((c) => c.alive && c.id !== p && DOORS[n](s, p, c.id)).length);
        (rows.Projekt ??= []).push(PROJECTS.filter((x) => canBuild(s, p, x)).length);
        (rows.Wunder ??= []).push(WONDERS.filter((w) => wonderBlock(s, p, w.id) === '' && rivalDone(s, p, w.id) > s.day + WONDER_DAYS).length);
        (rows.Bauplatz ??= []).push(bestBuild(s, p) ? 1 : 0); (rows.Zielvorschlag ??= []).push(bestTarget(s, p) >= 0 ? 1 : 0);
        s.countries[p].treasury = gold;
      }
      tick(s);
    }
    fs.writeFileSync(`play-doors-${tag}.txt`, Object.entries(rows).map(([n, v]) => n.padEnd(14) + v.map((x) => String(x).padStart(4)).join('')).join('\n') + '\n');
  }
}, 3600000);
