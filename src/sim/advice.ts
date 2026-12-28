// Konkrete Vorschläge für „Lage“: welcher Ausbau in welcher Stadt, welches Abkommen mit wem.

import { courseGold } from './coursetip';
import { courseCost } from './realm';
import { cityLevels, grandCities, grandSlots, GRAND_LEVELS } from './grand';
import { pactEarn } from './duty';
import { dayNet } from './flows';
import { farArmies } from './garrison';
import { canDeclareWar, investCost, type Command } from './actions';
import { defensePower, power, resistance } from './ai-diplomacy';
import { ARMY_SIZE, INVEST_GAIN, PROJECT_REFORM_ADMIN, PROJECT_TRADE_GAIN, THREAT_WAR } from './balance';
import { FULL, MAX_LEVEL, buildBlock, buildCost, citiesOf, stepGain } from './cities';
import { allianceAnswer, allied, canAlly, linked, warJoiners } from './diplomacy';
import { cellDistance } from './grid';
import { musterRoom } from './muster';
import { bulkGain } from './bulk';
import { storeBlock, storeCost } from './store';
import { foundGold, foundPay, foundSites, FOUND_LAG, newCityBlock } from './found';
import { nextBlock, roadPay, roadShare } from './road';
import { canPlan, planned } from './worklist';
import { AD_DAYS, adBlock, adCost, adGain, beachGain } from './tourism';
import { calmCells, takeable } from './restraint';
import { projectCost } from './projects';
import { adminShare, enemiesOf, hasTruce, standingOf } from './state';
import { pactBlock, pactSwap, pactSlots, pactsOf } from './trade';
import type { BuildingId, GameState } from './types';

/** Der beste bezahlbare Ausbau: in der größten Stadt mit der niedrigsten Stufe, Fabrik vor Universität. */
export function bestBuild(s: GameState, p: number): { city: number; b: BuildingId; cost: number } | null {
  let best: { city: number; b: BuildingId; cost: number } | null = null, top = 0;
  for (const i of citiesOf(s, p)) for (const b of ['factory', 'university'] as const) {
    if (buildBlock(s, p, i, b) !== '') continue;
    const v = Math.sqrt(s.cities![i].pop) * (MAX_LEVEL + 1 - (s.cities![i].b[b] ?? 0)) * (b === 'factory' ? 1.2 : 1);
    if (v > top) { top = v; best = { city: i, b, cost: buildCost(s, p, i, b) }; }
  }
  return best;
}
export const GROW_SAVE = 200, GROW_WAIT = 400, GROW_STUDY = 0.2; // so viele Tage lohnt es sich höchstens zu sparen; nach GROW_WAIT Tagen zählt ein Vorhaben nur noch halb; Wert einer Universität gegenüber einer Fabrik mit gleichem Ausbau
export const GROW_GRAND = 0.003; // so viel Einkommen ist jede Stufe wert, die eine Stadt einem Prachtbau näher bringt
export interface Growth { id: 'invest' | 'project' | 'build'; what: string; cost: number; gain: number; days: number; cmds: Command[] }
/** Was bringt der Wirtschaft je Goldstück am meisten? Vergleicht „Wirtschaft ausbauen“, Großprojekte und Bauten in den Städten. days: so lange muss
 *  das Land noch sparen (0: sofort bezahlbar). keep: Reserve, die liegen bleibt. study: Wert einer Universität gegenüber einer Fabrik. Was zu lange dauert, bleibt weg. */
export function bestGrowth(s: GameState, p: number, keep = 0, study = GROW_STUDY): Growth | null {
  const k = s.countries[p], st = s.stats[p], inc = Math.max(0.05, st.income), core = 1 - st.occupied / Math.max(1, st.cells), net = dayNet(s, p);
  if (!s.cities || !k?.alive) return null;
  let best: Growth | null = null, top = 0;
  const offer = (id: Growth['id'], what: string, gain: number, cost: number, cmds: Command[]) => {
    const miss = cost + keep - k.treasury, days = miss <= 0 ? 0 : net > 0 ? Math.ceil(miss / net) : Infinity;
    const v = gain / cost / (1 + days / GROW_WAIT);
    if (gain > 0 && days <= GROW_SAVE && v > top) { top = v; best = { id, what, cost, gain: gain * inc, days, cmds }; }
  };
  if ((k.nextInvest ?? 0) <= s.day + 30) offer('invest', '', INVEST_GAIN * core, investCost(s, p), [{ t: 'invest' }]);
  if (!k.building) for (const x of ['trade', 'reform'] as const) if (!k.projects?.includes(x)) offer('project', x, x === 'trade' ? PROJECT_TRADE_GAIN * core : (1 - PROJECT_REFORM_ADMIN) * adminShare(s, p), projectCost(s, p), [{ t: 'build', project: x }]);
  const list = citiesOf(s, p), n = Math.max(1, list.length) * MAX_LEVEL;
  for (const b of ['factory', 'university', 'port'] as const) {
    let pick = -1, v = Infinity; // niedrigste Stufe zuerst, dann die größte Stadt
    for (const i of list) { const lvl = s.cities[i].b[b] ?? 0, w = lvl * 1e6 - s.cities[i].pop; if (w < v && ['', 'gold'].includes(buildBlock(s, p, i, b))) { v = w; pick = i; } }
    if (pick >= 0) offer('build', b, (b === 'university' ? study : FULL[b]) / n + (b === 'port' ? beachGain(s, p, pick) / inc : 0), buildCost(s, p, pick, b), [{ t: 'city', city: pick, b }]);
  }
  // Eine Stadt groß machen, bis ein Prachtbau hineinpasst: Jede Stufe dort bringt den Bau näher
  const at = grandGoal(s, p);
  if (at >= 0) for (const b of ['factory', 'university', 'port', 'barracks'] as const) if (['', 'gold'].includes(buildBlock(s, p, at, b))) offer('build', b, (b === 'university' ? study : b === 'barracks' ? 0 : FULL[b]) / n + GROW_GRAND, buildCost(s, p, at, b), [{ t: 'city', city: at, b }]);
  return best;
}
/** Die Stadt, die am ehesten einen Prachtbau tragen kann: am weitesten ausgebaut, dann die größte. -1: Kein Platz für einen Bau oder schon eine Stadt bereit. */
export function grandGoal(s: GameState, p: number): number {
  if (grandCities(s, p).length >= grandSlots(s, p)) return -1;
  let best = -1, top = -1;
  for (const i of citiesOf(s, p)) {
    const x = s.cities![i], v = cityLevels(x);
    if (x.grand) continue;
    if (v >= GRAND_LEVELS) return -1;
    if (v > top || (v === top && x.pop > s.cities![best].pop)) { top = v; best = i; }
  }
  return best;
}
/** Was Land und Städte ohne Fabriken und Häfen einbringen: Nur darauf wirken deren Prozente, nicht auf Handel, Gäste und Zölle. */
function homeIncome(s: GameState, p: number): number {
  const st = s.stats[p], list = citiesOf(s, p), part = (b: 'factory' | 'port') => stepGain(s, p, b) * list.reduce((v, i) => v + (s.cities![i].b[b] ?? 0), 0);
  return Math.max(0, st.income - (st.tradeIncome ?? 0) - (st.visit ?? 0) - (st.road ?? 0) - (st.toll ?? 0)) / (1 + part('factory') + part('port'));
}
/** So viel Gold am Tag bringt die nächste Stufe einer Fabrik oder eines Hafens in dieser Stadt. Andere Gebäude: 0. */
export function stepGold(s: GameState, p: number, city: number, b: BuildingId, land = homeIncome(s, p)): number {
  return b === 'factory' || b === 'port' ? stepGain(s, p, b) * land + (b === 'port' ? beachGain(s, p, city) : 0) : 0;
}
export const STAKE_TOP = 7300; // was erst nach zwanzig Jahren bezahlt ist, ist keine Geldanlage
export interface Stake { id: 'invest' | 'project' | 'build' | 'road' | 'advert' | 'store' | 'found' | 'course'; what: string; cost: number; gain: number; back: number; wait: number; cmd: Command; later?: true } // later: Alle Baustellen sind belegt, der Klick merkt den Bau vor
/** Alles, was der Kasse nachweislich mehr Gold am Tag bringt, nach der Zeit geordnet, in der es sich bezahlt macht (`back` in Tagen).
 *  `wait`: so viele Tage muss das Land dafür noch sparen, Infinity heißt nie. Nur Vorhaben, denen höchstens das Gold fehlt. */
export function stakes(s: GameState, p: number): Stake[] {
  const k = s.countries[p], st = s.stats[p], inc = Math.max(0.05, st.income), core = 1 - st.occupied / Math.max(1, st.cells), net = dayNet(s, p), out: Stake[] = [];
  if (!s.cities || !k?.alive) return out;
  const offer = (id: Stake['id'], what: string, gain: number, cost: number, cmd: Command, later = false) => {
    const miss = cost - k.treasury;
    if (gain > 0 && cost / gain <= STAKE_TOP) out.push({ id, what, cost, gain, back: cost / gain, wait: miss <= 0 ? 0 : net > 0 ? Math.ceil(miss / net) : Infinity, cmd, ...(later ? { later } : {}) });
  };
  if ((k.nextInvest ?? 0) <= s.day) offer('invest', '', INVEST_GAIN * core * inc, investCost(s, p), { t: 'invest' });
  if (!k.building) for (const x of ['trade', 'reform'] as const) if (!k.projects?.includes(x)) offer('project', x, (x === 'trade' ? PROJECT_TRADE_GAIN * core : (1 - PROJECT_REFORM_ADMIN) * adminShare(s, p)) * inc, projectCost(s, p), { t: 'build', project: x });
  const list = citiesOf(s, p), land = homeIncome(s, p);
  for (const b of ['factory', 'port'] as const) {
    let pick = -1, cost = 0, gain = 0; // das beste Verhältnis; ein erster Hafen am warmen Meer lockt auch Badegäste
    const full = p === s.player && list.some((i) => buildBlock(s, p, i, b) === 'slots'); // dann warten alle Städte, und der Bau kommt auf die Bauliste
    for (const i of list) {
      if (full ? buildBlock(s, p, i, b) !== 'slots' || !canPlan(s, i, b) || planned(s, i, b) : !['', 'gold'].includes(buildBlock(s, p, i, b))) continue;
      const v = buildCost(s, p, i, b), g = stepGold(s, p, i, b, land);
      if (pick < 0 || g * cost > gain * v) { pick = i; cost = v; gain = g; }
    }
    if (pick >= 0) offer('build', b, gain, cost, { t: full ? 'plan' : 'city', city: pick, b }, full);
  }
  if (p === s.player && ['', 'gold'].includes(newCityBlock(s))) { // sie wächst erst, das zählt bei der Rückzahlung mit
    offer('found', '', foundGold(s), foundPay(s), { t: 'found', kind: (foundSites(s).find((x) => x.kind === 'heart') ?? foundSites(s)[0]).kind });
    const x = out[out.length - 1]; if (x?.id === 'found') x.back += FOUND_LAG;
  }
  if (p === s.player && ['', 'gold'].includes(nextBlock(s))) offer('road', '', (roadShare(s, s.road!.built + 1) - roadShare(s, s.road!.built)) * inc, roadPay(s), { t: 'road', act: 'build' });
  if (p === s.player && ['', 'gold'].includes(storeBlock(s, 'build'))) offer('store', '', bulkGain(s), storeCost(s), { t: 'store', act: 'build' }); // die nächste Stufe bringt bessere Großaufträge
  if ((k.course ?? 'balance') === 'balance' && (k.nextCourse ?? 0) <= s.day) offer('course', 'trade', courseGold(s, p, 'trade'), courseCost(s, p), { t: 'course', id: 'trade' }); // nur wer noch keine Richtung hat
  if (['', 'gold'].includes(adBlock(s, p))) offer('advert', '', adGain(s, p) / AD_DAYS, adCost(s, p), { t: 'advert' });
  return out.filter((x) => x.id !== 'advert' || x.back < AD_DAYS).sort((a, b) => a.back - b.back);
}
/** Das einträglichste Land, das jetzt ein Handelsabkommen unterschreibt, ohne dafür ein anderes zu verdrängen; -1: keins. */
export function bestPact(s: GameState, p: number): number {
  if (pactsOf(s, p).length >= pactSlots(s, p)) return -1;
  let best = -1;
  for (const x of s.countries) if (x.alive && pactBlock(s, p, x.id) === '' && pactSwap(s, x.id) < 0 && (best < 0 || pactEarn(s, p, x.id) > pactEarn(s, p, best))) best = x.id;
  return best;
}

export const TARGET_FAIR = 0.5; // mindestens so viel vom Ziel muss man nehmen können, ohne eine Koalition zu wecken
export const TARGET_FAR = 0.5; // steht mehr vom Heer weit weg, ist jetzt nicht der Moment
export const TARGET_ODDS = 2.2; // so viel stärker als das Ziel samt Beistand muss man mindestens sein
/** Der lohnendste Nachbar für einen Krieg: Seine Bevölkerung zählt, aber nur, wenn man auch gegen seine Freunde klar überlegen ist. -1: keiner. */
export function bestTarget(s: GameState, p: number): { c: number; odds: number; friends: number } | null {
  const mine = power(s, p);
  // Bevölkerung statt Einkommen: Vom Reichtum eines Stadtstaats bleibt nach der Eroberung wenig
  let best: { c: number; odds: number; friends: number } | null = null, top = 0;
  for (const c of s.stats[p].neighbors) {
    const k = s.countries[c];
    if (!k.alive || !canDeclareWar(s, p, c) || allied(s, p, c) || k.overlord === p) continue;
    const odds = mine / Math.max(1, resistance(s, p, c));
    if (odds < TARGET_ODDS) continue;
    // Was die Welt nicht hinnimmt, ist kein Gewinn: Danach greift eine Koalition an
    if (farArmies(s, p, c).share > TARGET_FAR) continue;
    const fair = s.cities ? Math.min(1, calmCells(s, p, THREAT_WAR) / Math.max(1, takeable(s, p, c))) : 1;
    if (fair < TARGET_FAIR) continue;
    // Ferne Kriege gehen schlecht aus: Die Truppen kommen spät und fehlen zu Hause
    const v = (fair * Math.max(1, s.stats[c].pop) * Math.min(3, odds)) / (1 + cellDistance(k.capital, s.countries[p].capital, s.W) / 30);
    if (v > top) { top = v; best = { c, odds, friends: warJoiners(s, p, c).length }; }
  }
  return best;
}

export const RISK_ODDS = 1.3; // ab dieser Übermacht ist ein Nachbar eine Gefahr, auch wenn gerade Frieden herrscht
export const RISK_HOPELESS = 4; // ab hier helfen ein paar Armeen mehr nicht, sie kosten nur Geld
export const RISK_KEEP = 0.4; // so viel vom Einkommen bleibt neben dem Heer frei
export const FRIEND_NEAR = 90; // Felder zwischen den Hauptstädten: Wer weiter weg ist, kommt zu spät zu Hilfe
export interface Risk { c: number; odds: number; ally: number; armies: number }
/** Der gefährlichste Nachbar und was gegen ihn hilft: ein Bündnis (ally) oder mehr Truppen (armies). null: keine Gefahr. */
export function neighborRisk(s: GameState, p: number): Risk | null {
  if (enemiesOf(s, p).length || s.countries[p].overlord >= 0) return null;
  const mine = Math.max(1, defensePower(s, p));
  let c = -1, top = 0;
  for (const x of s.stats[p].neighbors) {
    if (!s.countries[x].alive || linked(s, p, x) || hasTruce(s, p, x)) continue;
    const v = power(s, x);
    if (v > top) { top = v; c = x; }
  }
  const odds = top / mine;
  if (c < 0 || odds < RISK_ODDS) return null;
  // Erst wer nah genug ist, um wirklich zu kommen, dann der stärkste; ein Zwerg als Freund schreckt niemanden ab
  let ally = -1, best = 0;
  for (const x of s.countries) {
    if (x.id === c || !canAlly(s, p, x.id) || !allianceAnswer(s, x.id, p).ok) continue;
    const v = power(s, x.id), near = s.stats[p].neighbors.includes(x.id) || cellDistance(x.capital, s.countries[p].capital, s.W) <= FRIEND_NEAR;
    if (v < 0.25 * mine) continue;
    const w = near ? v + 1e9 : v;
    if (w > best) { best = w; ally = x.id; }
  }
  const each = (power(s, p) / Math.max(1, s.stats[p].armyStrength)) * ARMY_SIZE;
  // Im Frieden muss das Heer dauerhaft bezahlbar bleiben, sonst fehlt das Geld für den Aufbau
  const x = s.stats[p], upkeep = (x.upkeep / Math.max(1, x.armyStrength)) * ARMY_SIZE, spare = upkeep > 0 ? Math.max(0, Math.floor((x.income * (1 - RISK_KEEP) - x.upkeep) / upkeep)) : 5;
  return { c, odds, ally, armies: odds >= RISK_HOPELESS ? 0 : Math.min(musterRoom(s), spare, 5, Math.ceil((top / RISK_ODDS - mine) / Math.max(1, each * 0.7))) };
}

const GO_ODDS = 1.3; // ab dieser Übermacht gegen alle Gegner zusammen lohnt der Angriff
/** Krieg, das Heer ist klar stärker, verteidigt aber nur: gegen wen es vorrücken könnte. c: der schwächste Gegner, odds: Übermacht gegen alle.
 *  Wer selbst „nur in der Nähe“ gewählt hat, führt lieber von Hand und wird nicht gedrängt. */
export function goAhead(s: GameState): { c: number; odds: number } | null {
  const p = s.player;
  if (p < 0 || !s.cities || standingOf(s) !== 'guard' || !s.armies.some((a) => a.owner === p && a.kind !== 'fleet')) return null;
  const men = (c: number) => s.stats[c].armyStrength, foes = enemiesOf(s, p).filter((e) => s.countries[e].alive);
  const odds = men(p) / Math.max(1, foes.reduce((n, e) => n + men(e), 0));
  return foes.length && odds >= GO_ODDS ? { c: foes.sort((a, b) => men(a) - men(b) || a - b)[0], odds } : null;
}
