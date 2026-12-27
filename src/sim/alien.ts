// Blip, der Besucher aus dem All (nur Spieler, einmal je Partie): Sein Raumschiff stürzt irgendwo im eigenen Land ab. Der Spieler hat zehn Nächte, um es
// heimlich zu reparieren. Jede Nacht zählt nur eine Sache: schrauben, Freundschaft schließen oder verstecken. Fliegt das Geheimnis auf, will ein anderes
// Land den Besucher haben. Zum Abschied gibt es ein Geschenk, und einen guten Freund lässt Blip nicht im Stich. Ohne Zufallsstrom.

import { capitalBesieged } from './actions';
import { addRelation } from './diplomacy';
import type { Fx } from './mods';
import { asking, grim, quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { AlienAct, AlienGift, GameState } from './types';
import { ranking } from './victory';
import { lostShare } from './ways';

export const UFO_FIRST = 420, UFO_SPREAD = 260, UFO_PATIENCE = 60, UFO_OPEN = 25, UFO_GAP = 9, UFO_NIGHTS = 10, UFO_FIX = 7, UFO_LOVE = 5, UFO_HUSH = 55, UFO_AGAIN = 35, UFO_PAL = 4;
/** Nächte: Was Schrauben (Teile, Heimlichkeit, Gold), Freundschaft und Verstecken gerade bringen */
export interface UfoNight { id: string; fix: [part: number, hush: number]; pal: [love: number, hush: number]; hide: number }
export const UFO_SCENES: readonly UfoNight[] = [
  { id: 'spoons', fix: [1, -14], pal: [1, -4], hide: 16 }, { id: 'press', fix: [1, -22], pal: [1, -12], hide: 28 }, { id: 'storm', fix: [1, -4], pal: [1, -8], hide: 10 },
  { id: 'school', fix: [1, -12], pal: [2, -14], hide: 16 }, { id: 'magnet', fix: [2, -20], pal: [1, -6], hide: 14 }, { id: 'home', fix: [1, -12], pal: [2, -5], hide: 16 },
  { id: 'agents', fix: [1, -26], pal: [1, -16], hide: 32 }, { id: 'costume', fix: [1, -7], pal: [1, -1], hide: 10 }, { id: 'goat', fix: [1, -10], pal: [1, -5], hide: 18 },
  { id: 'rocket', fix: [2, -26], pal: [1, -8], hide: 18 }, { id: 'snow', fix: [1, -6], pal: [2, -10], hide: 12 }, { id: 'radio', fix: [1, -15], pal: [1, -8], hide: 24 },
];
export const UFO_GIFTS: Record<AlienGift, Fx> = { drive: { speed: 0.06, trade: 0.1 }, fluff: { food: 0.2, stab: 3 }, shell: { def: 0.06, air: 0.08 } };
export const UFO_GIFT_IDS: readonly AlienGift[] = ['drive', 'fluff', 'shell'];
export const UFO_GIVE_DAYS = 45, UFO_GIVE_REL = 40, UFO_KEEP_REL = -30, UFO_SHOW_REL = 6, UFO_BEAM = 0.5, UFO_BEAM_CELLS = 14;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 191 + 67, 0x9e3779b1) ^ Math.imul(s.player * 37 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const alienOpen = (s: GameState): boolean => !!s.alien?.card && here(s);
/** Blip steht zu sehen auf der Karte: vom Absturz bis zum Abflug */
export const alienHere = (s: GameState): boolean => !!s.alien && s.alien.night !== undefined && !s.alien.end;
export const alienNight = (s: GameState): UfoNight => UFO_SCENES[s.alien!.scene ?? 0];
export const alienPartGold = (s: GameState): number => Math.max(2, s.stats[s.player].income * 5);
export const alienOfferGold = (s: GameState): number => Math.max(20, s.stats[s.player].income * UFO_GIVE_DAYS);
/** Wie stark das Geschenk wirkt: Freundschaft zählt, wer es nicht rechtzeitig schafft, bekommt nur ein Andenken */
export const alienScale = (s: GameState): number => { const a = s.alien!; return (a.late ? 0.5 : 1) * (a.love! >= UFO_PAL ? 1.5 : a.love! >= 2 ? 1 : 0.5); };
export function alienGiftFx(s: GameState, id: AlienGift, k = alienScale(s)): Fx {
  return Object.fromEntries(Object.entries(UFO_GIFTS[id]).map(([f, v]) => [f, Math.round(v! * k * 1000) / 1000]));
}
export const alienFx = (s: GameState): Fx | null => (s.alien?.gift ? alienGiftFx(s, s.alien.gift) : null);

/** Absturzstelle: ein Feld im eigenen Land, möglichst weit weg von Städten */
function crashSite(s: GameState): number {
  const own: number[] = [], W = s.W; for (let i = 0; i < s.owner.length; i++) if (s.owner[i] === s.player) own.push(i);
  let best = -1, far = -1;
  for (let k = 0; k < 24 && own.length; k++) {
    const c = own[Math.floor(odd(s, 100 + k) * own.length)];
    let d = 1e9; for (const x of s.cities!) { const dx = Math.abs((x.cell % W) - (c % W)); d = Math.min(d, Math.hypot(Math.min(dx, W - dx), Math.floor(x.cell / W) - Math.floor(c / W))); }
    if (Math.min(d, 6) > far) { far = Math.min(d, 6); best = c; }
  }
  return best;
}
/** Wer Blip haben will: das stärkste Land, das weder Freund noch Feind ist */
function hunter(s: GameState): number {
  const p = s.player;
  return ranking(s).map((r) => r.id).filter((c) => c !== p && s.countries[c].alive && !atWar(s, p, c) && s.countries[c].overlord !== p)[Math.floor(odd(s, 300 + (s.alien!.seen ?? 0)) * 3)] ?? -1;
}
const say = (s: GameState, how: 'crash' | 'seen' | 'home' | 'sold' | 'back', c = s.player): void => { s.events.push({ type: 'alien', how, c }); };
function dusk(s: GameState): void { // die nächste Nacht
  const a = s.alien!;
  if (a.fix! >= UFO_FIX || a.night! >= UFO_NIGHTS) { a.late = a.fix! < UFO_FIX; a.card = 'bye'; a.until = s.day + UFO_OPEN; return; }
  const left = UFO_SCENES.map((_, i) => i).filter((i) => !a.had!.includes(i));
  a.scene = left[Math.floor(odd(s, 20 + a.night!) * left.length)]; a.had!.push(a.scene);
  a.card = 'night'; a.until = s.day + UFO_OPEN;
}
const wait = (s: GameState): void => { const a = s.alien!; delete a.card; a.next = s.day + UFO_GAP; };
export function meetAlien(s: GameState, act: AlienAct): boolean {
  if (!alienOpen(s)) return false;
  const a = s.alien!, p = s.player, k = s.countries[p];
  if (a.card === 'crash') {
    if (act !== 'hello' && act !== 'army') return false;
    Object.assign(a, { night: 0, fix: 0, love: act === 'hello' ? 1 : 0, hush: UFO_HUSH + (act === 'army' ? 20 : 0), had: [] });
    wait(s); return true;
  }
  if (a.card === 'night') {
    const n = alienNight(s);
    if (act === 'fix') { const g = alienPartGold(s); if (k.treasury < g) return false; k.treasury -= g; a.fix = Math.min(UFO_FIX, a.fix! + n.fix[0]); a.hush! += n.fix[1]; }
    else if (act === 'pal') { a.love = Math.min(UFO_LOVE, a.love! + n.pal[0]); a.hush! += n.pal[1]; }
    else if (act === 'hide') a.hush = Math.min(100, a.hush! + n.hide);
    else return false;
    a.night!++; a.did = act;
    if (a.open) a.hush = 100;
    if (a.hush! <= 0) {
      a.hush = 0; const c = hunter(s);
      if (c >= 0) { a.who = c; a.seen = (a.seen ?? 0) + 1; a.card = 'seen'; a.until = s.day + UFO_OPEN; say(s, 'seen', c); return true; }
      a.hush = UFO_AGAIN;
    }
    wait(s); return true;
  }
  if (a.card === 'seen') {
    const c = a.who!;
    if (act === 'give') { k.treasury += alienOfferGold(s); addRelation(s, p, c, UFO_GIVE_REL); addStab(s, p, -4); a.end = 'sold'; delete a.card; say(s, 'sold', c); return true; }
    if (act === 'keep') { addRelation(s, p, c, UFO_KEEP_REL); a.hush = UFO_AGAIN; a.love = Math.min(UFO_LOVE, a.love! + 1); }
    else if (act === 'show') { a.open = true; a.hush = 100; a.love = Math.max(0, a.love! - 2); for (const r of ranking(s).slice(0, 25)) if (r.id !== p && s.countries[r.id].alive) addRelation(s, p, r.id, UFO_SHOW_REL); }
    else return false;
    wait(s); return true;
  }
  if (a.card === 'bye') {
    if (act !== 'drive' && act !== 'fluff' && act !== 'shell') return false;
    a.gift = act; a.end = 'home'; delete a.card; a.pal = a.love! >= UFO_PAL; addStab(s, p, 3); say(s, 'home'); return true;
  }
  if (act !== 'ok') return false;
  delete a.card; return true;
}
/** Rat für den Minister: Geheimnis hüten, schrauben, wenn es billig ist, dazwischen Freundschaft */
export function alienAdvice(s: GameState): AlienAct {
  const a = s.alien!;
  if (a.card === 'crash') return 'hello';
  if (a.card === 'seen') return 'keep';
  if (a.card === 'bye') return enemiesOf(s, s.player).length ? 'shell' : 'fluff';
  if (a.card === 'back') return 'ok';
  const n = alienNight(s), left = UFO_NIGHTS - a.night!, need = UFO_FIX - a.fix!, rich = s.countries[s.player].treasury >= alienPartGold(s);
  if (!a.open && a.hush! + Math.min(n.fix[1], n.pal[1]) <= 0) return 'hide';
  if (!a.open && n.hide >= 24 && a.hush! < 60 && left > need) return 'hide';
  if (rich && (n.fix[0] > 1 || n.fix[1] > -11 || left <= need)) return 'fix';
  if (n.pal[0] > 1 && a.love! < UFO_PAL) return 'pal';
  return rich ? 'fix' : 'pal';
}
/** Der Freund kommt zurück: Steht der Feind vor der Hauptstadt oder ist viel verloren, lähmt sein Strahl alle Angreifer rundherum */
function rescue(s: GameState): void {
  const p = s.player, cap = s.countries[p].capital, W = s.W; let hit = 0;
  for (const x of s.armies) {
    if (x.owner === p || x.kind === 'fleet' || !atWar(s, x.owner, p)) continue;
    const dx = Math.abs((x.cell % W) - (cap % W)), dy = Math.abs(Math.floor(x.cell / W) - Math.floor(cap / W));
    if (Math.hypot(Math.min(dx, W - dx), dy) > UFO_BEAM_CELLS && s.owner[x.cell] !== p) continue;
    x.strength *= 1 - UFO_BEAM; x.morale = Math.min(x.morale, 0.3); hit++;
  }
  if (!hit) return; // niemand in der Nähe: Blip wartet auf den richtigen Augenblick
  const a = s.alien!; a.pal = false; a.hit = hit; a.card = 'back'; a.until = s.day + UFO_OPEN; addStab(s, p, 8); say(s, 'back');
}
export function alienStep(s: GameState): void {
  if (!here(s)) { if (s.alien?.card) delete s.alien.card; return; }
  if (!s.alien) { if (s.day < 5) return; s.alien = { next: Math.max(s.day + 40, UFO_FIRST + Math.floor(odd(s, 1) * UFO_SPREAD)) }; }
  const a = s.alien;
  if (a.end) {
    if (a.card) { if (s.day >= a.until!) delete a.card; return; }
    if (a.pal && enemiesOf(s, s.player).length && (capitalBesieged(s, s.player) || lostShare(s) > 0.12)) rescue(s);
    return;
  }
  if (a.card) { // Wer nicht antwortet, für den entscheidet der Minister
    if (s.day >= a.until!) { if (a.card === 'crash') { delete s.alien; s.alien = { next: s.day + 200 }; } else meetAlien(s, alienAdvice(s)); }
    return;
  }
  if (s.day < a.next) return;
  if (a.night === undefined) {
    if (enemiesOf(s, s.player).length || grim(s) || (s.day < a.next + UFO_PATIENCE && !quiet(s))) return;
    const cell = crashSite(s); if (cell < 0) return;
    a.cell = cell; a.card = 'crash'; a.until = s.day + UFO_OPEN; asking(s); say(s, 'crash'); return;
  }
  if (s.owner[a.cell!] !== s.player) a.cell = crashSite(s); // die Front kam zu nah: umgezogen
  dusk(s);
}
