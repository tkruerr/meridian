// Seekrieg (nicht Teil der normalen Tests): Japan gegen Südkorea mit selbstständigen Armeen.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
import { siegeDays } from '../src/sim/war';

it('Japan gegen Korea', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const s = createGame(scn, 4, { aiAggression: 0 });
  const jp = s.countries.findIndex((c) => c.tag === 'JPN'), kr = s.countries.findIndex((c) => c.tag === 'KOR');
  s.player = jp;
  for (let i = 0; i < 6; i++) applyCommand(s, jp, { t: 'recruit' } as never);
  applyCommand(s, jp, { t: 'declareWar', target: kr } as never);
  const ids = s.armies.filter((a) => a.owner === jp).map((a) => a.id);
  applyCommand(s, jp, { t: 'auto', ids, on: true } as never);
  const out: string[] = [`Armeen ${ids.length}, Krieg ${s.wars.length}`];
  for (let d = 1; d <= 300; d++) {
    tick(s);
    if (d >= 100 && d <= 250 && d % 5 === 0) { const js = s.armies.filter((a) => a.owner === jp); out.push(`  d${d} siege ${js.map((a) => a.siege ?? '-').join(',')} battle ${js.filter((a) => a.battle).length} KOR-Armeen ${s.armies.filter((a) => a.owner === kr).length} cap ${s.countries[kr].capital} owner ${s.countries[s.owner[s.countries[kr].capital]].tag} jp-cells ${js.map((a) => a.cell + '/' + a.next).join(',')}`); }
    if (d % 30 === 0) out.push(`T${d}: KOR Zellen ${s.stats[kr].cells}, JPN besetzt ${s.stats[jp].occupied}, Armeen JPN ${s.stats[jp].armies} (${Math.round(s.stats[jp].armyStrength / 1000)}k) KOR ${s.stats[kr].armies}, Seoul ${s.countries[s.owner[s.countries[kr].capital]].tag}, Pfade ${s.armies.filter((a) => a.owner === jp && a.path.length).length}`);
  }
  const cap = s.countries[kr].capital, W = s.W;
  const xy = (c: number) => `${c % W},${Math.floor(c / W)}`;
  out.push(`Seoul ${xy(cap)} Belagerungstage ${siegeDays(s, kr)}`);
  for (const a of s.armies.filter((a) => a.owner === jp)) out.push(`Armee ${a.id} bei ${xy(a.cell)} next ${a.next} auto ${a.auto} siege ${a.siege} battle ${a.battle} morale ${a.morale.toFixed(2)} terrain ${s.terrain[a.cell]} owner ${s.countries[s.owner[a.cell]]?.tag}`);
  const left: string[] = []; for (let i = 0; i < s.owner.length; i++) if (s.owner[i] === kr) left.push(xy(i));
  for (const b of s.armies) if (b.owner !== jp && Math.abs((b.cell % W) - (cap % W)) <= 3 && Math.abs(Math.floor(b.cell / W) - Math.floor(cap / W)) <= 3) out.push(`Fremd ${s.countries[b.owner].tag} ${xy(b.cell)} ${Math.round(b.strength)} retreating ${b.retreating} morale ${b.morale.toFixed(2)}`);
  out.push(`KOR Gold ${s.countries[kr].treasury.toFixed(2)} Rekruten ${Math.round(s.countries[kr].manpower)} nextId ${(s as any).nextArmyId}`);
  out.push('Kriege ' + s.wars.map((w) => s.countries[w.a].tag + '-' + s.countries[w.b].tag).join(' '));
  out.push('KOR-Zellen ' + left.join(' '));
  fs.writeFileSync('sea-report.txt', out.join('\n') + '\n');
});
