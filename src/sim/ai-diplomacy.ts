// KI-Diplomatie: Unabhängigkeit, Unterwerfung, Bündnisse und Koalitionen gegen bedrohliche Länder.
// Wird aus ai.ts bei jedem Nachdenken eines Bot-Landes aufgerufen. Alles deterministisch über rand(s).

import { REST_SEEN } from './rest';
import { powers } from './rival';
import { plotJoin } from './plot';
import { INDEPENDENCE_RATIO, MAX_ALLIANCES, THREAT_COALITION, THREAT_NOTICE, VASSAL_DEMAND_SCORE } from './balance';
import { canDeclareWar, combatTech, canVassalize, declareIndependence, declareWar, offerPeace, warScore } from './actions';
import { aiAcceptsAlliance, alliesOf, commonThreat, leagueOf, relBaseline, breakAlliance, canAlly, canGuarantee, defendersOf, formAlliance, guaranteedBy, guarantorsOf, guarantee, linked, relation, revokeGuarantee, vassalsOf, warJoiners } from './diplomacy';
import { danger } from './ai-economy';
import { buyShield, endShield, isNeutral, neutralBlock, setNeutral, shieldOffers, shieldsOf } from './shield';
import { aiSurrender } from './surrender';
import { aiLeague } from './league';
import { startCabal } from './cabal';
import { rand } from './rng';
import { enemiesOf, findWar } from './state';
import type { GameState, War } from './types';

export const NEUTRAL_AWE = 1.25; // Angreifer scheuen den Ruf, Neutrale zu überfallen
const AI_GUARANTEES = 2; // KI-Länder halten sich mit Garantien zurück, damit sich Kriege nicht weltweit verketten
export const ALLY_ASK_GAP = 270, ALLY_ASK_FIRST = 100, ALLY_ASK_REST = 8; // Tage zwischen zwei Bündnisangeboten an den Spieler, erster Tag dafür, Ruhe nach einer anderen Frage

export function power(s: GameState, c: number): number {
  return (s.stats[c].armyStrength - (s.stats[c].asleep ?? 0) * (1 - REST_SEEN) + s.countries[c].manpower * 0.3) * combatTech(s, c);
}

/** Stärke eines Landes samt allen, die ihm bei einem Angriff beistehen. */
export function defensePower(s: GameState, c: number): number {
  let p = power(s, c);
  for (const d of defendersOf(s, c)) p += power(s, d);
  return s.countries[c].neutral !== undefined ? p * NEUTRAL_AWE : p;
}

/** Stärke, auf die `a` bei einem Angriff auf `c` wirklich trifft: ohne Helfer, die durch Waffenruhe oder Freundschaft gebunden sind. */
export function resistance(s: GameState, a: number, c: number): number {
  let p = power(s, c);
  for (const d of warJoiners(s, a, c)) p += power(s, d);
  return s.countries[c].neutral !== undefined ? p * NEUTRAL_AWE : p;
}

/**
 * Ist es Zeit für ein Angebot in diesem Krieg? KI-Länder verhandeln alle `every` Tage; dem Spieler schickt jedes Land
 * höchstens alle halbe Jahre eines. (war.lastOffer teilen sich beide Seiten, daher zählt es nur gegenüber dem Spieler.)
 */
export function offerDue(s: GameState, war: War, to: number, after: number, every: number): boolean {
  const age = s.day - war.start;
  if (age < after) return false;
  return to === s.player ? s.day - war.lastOffer >= 180 || war.lastOffer <= war.start : age % every < 5;
}

const CONTENT = 10; // ab dieser Beziehung bleibt ein Vasall treu
export type Loyalty = 'loyal' | 'calm' | 'restless' | 'rebel';

/** Ohne eigenes Heer erklärt niemand seine Unabhängigkeit, auch wenn der Lehnsherr gerade woanders kämpft: Er stünde am nächsten Tag wieder in der Hauptstadt. */
export const REBEL_PART = 0.06;
const armed = (s: GameState, v: number): boolean => !s.cities || s.stats[v].armyStrength >= REBEL_PART * s.stats[s.countries[v].overlord].armyStrength;
/** Andere unzufriedene Vasallen desselben Lehnsherrn: Sie stehen gemeinsam auf. (Der Spieler entscheidet selbst.) */
export const fellowRebels = (s: GameState, v: number): number[] => {
  const o = s.countries[v].overlord;
  return o < 0 ? [] : vassalsOf(s, o).filter((x) => x !== v && x !== s.player && relation(s, x, o) < CONTENT);
};

/**
 * Treue eines Vasallen: Er reißt sich los, wenn er unzufrieden ist und die Lage es hergibt. Dafür zählen auch andere
 * unzufriedene Vasallen und zur Hälfte die Länder, die gerade gegen den Lehnsherrn kämpfen.
 */
export function vassalLoyalty(s: GameState, v: number): { state: Loyalty; ratio: number } {
  const o = s.countries[v].overlord;
  if (o < 0) return { state: 'calm', ratio: 0 };
  let side = power(s, v);
  for (const x of fellowRebels(s, v)) side += power(s, x);
  for (const x of enemiesOf(s, o)) if (s.countries[x].overlord !== o) side += 0.5 * power(s, x);
  const ratio = side / Math.max(1, power(s, o));
  if (relation(s, v, o) >= CONTENT) return { state: 'loyal', ratio };
  return { state: ratio >= INDEPENDENCE_RATIO ? 'rebel' : ratio >= INDEPENDENCE_RATIO * 0.6 ? 'restless' : 'calm', ratio };
}

/** Gibt true zurück, wenn das Land in diesem Zug nichts anderes mehr tun soll. */
export function aiDiplomacy(s: GameState, id: number): boolean {
  const c = s.countries[id];

  // 1. Vasall: sich losreißen, wenn stark genug und unzufrieden
  if (c.overlord >= 0) {
    if (vassalLoyalty(s, id).state === 'rebel' && rand(s) < 0.02 && armed(s, id)) {
      const others = s.cities ? fellowRebels(s, id).filter((x) => armed(s, x)) : [];
      declareIndependence(s, id);
      for (const x of others) declareIndependence(s, x);
      return true;
    }
    return false;
  }

  // 2. Gewonnene Kriege: Unterwerfung fordern
  for (const e of enemiesOf(s, id)) {
    const war = findWar(s, id, e);
    if (!war) continue; // endete eben mit dem Krieg seines Lehnsherrn
    if (!offerDue(s, war, e, e === s.player ? 30 : 100, 40)) continue;
    if (warScore(s, war, id) < VASSAL_DEMAND_SCORE || !canVassalize(s, id, e)) continue;
    war.lastOffer = s.day;
    offerPeace(s, id, e, 'vassal');
  }

  // 2b. Aussichtslose Kriege: lieber Vasall als ausgelöscht
  if (s.cities && aiSurrender(s, id)) return true;

  // 3. Zerrüttete Bündnisse lösen
  for (const al of alliesOf(s, id)) {
    if (relation(s, id, al) < -20 && rand(s) < 0.1) breakAlliance(s, id, al, id, -20);
  }
  // Ein Bündnis braucht einen Zweck: einmal im Jahr wird es überprüft
  if (s.cities && Math.floor((s.day + id * 35) / 5) % 73 === 0) reviewAlliances(s, id);

  // 4. Bündnis gegen eine Bedrohung suchen
  if (alliesOf(s, id).length < MAX_ALLIANCES && rand(s) < 0.1) seekAlliance(s, id);

  aiLeague(s, id);

  // 4b. Garantien: befreundete kleine Nachbarn vor einem bedrohlichen Dritten schützen, zerrüttete aufgeben
  for (const g of guaranteedBy(s, id)) if (relation(s, id, g) < -10 && rand(s) < 0.1) revokeGuarantee(s, id, g);
  if (enemiesOf(s, id).length === 0 && guaranteedBy(s, id).length < AI_GUARANTEES && rand(s) < 0.02) { if (!s.cities || !contain(s, id)) seekGuarantee(s, id); }

  // 4c. Schwache in Gefahr kaufen sich Schutz oder erklären sich für neutral; ist die Gefahr vorbei, sparen sie das Geld
  if (s.cities && rand(s) < 0.01) seekShield(s, id);

  // 5. Koalition: einem bedrohlichen Nachbarn gemeinsam den Krieg erklären
  if (enemiesOf(s, id).length === 0 && s.stats[id].armies > 0) {
    for (const x of s.stats[id].neighbors) {
      const t = s.countries[x];
      if (!t.alive || t.threat < THREAT_COALITION || relation(s, id, x) > -30 || !canDeclareWar(s, id, x)) continue;
      // nur, wenn andere schon gegen ihn kämpfen oder Verbündete mitziehen
      const busy = enemiesOf(s, x).length > 0;
      const side = power(s, id) + alliesOf(s, id).reduce((v, a) => v + power(s, a), 0);
      if (s.cabal?.foe === x) continue; // schlägt schon mit den anderen los
      const pact = s.cities && x !== s.player ? coalitionOf(s, x) : undefined;
      if (pact ? !pact.length : !busy && side < 0.6 * power(s, x)) continue;
      const chance = 0.03 * c.aggression * s.settings.aiAggression + 0.01, roll = rand(s);
      if (x === s.player && s.cities) { plotJoin(s, id, roll, chance); continue; }
      if (roll < chance) {
        if (pact && startCabal(s, x, pact)) return false;
        for (const j of pact ?? [id]) if (canDeclareWar(s, j, x)) { s.events.push({ type: 'coalition', country: j, against: x }); declareWar(s, j, x); }
        return true;
      }
    }
  }
  return false;
}

export const COAL_ODDS = 0.8, COAL_PART = 0.06;
/** Wer zöge mit gegen einen bedrohlichen Nachbarn? Alle Willigen schlagen am selben Tag zu, aber nur, wenn es zusammen mit seinen
 * jetzigen Gegnern reicht. Einzeln und nacheinander würden sie nur einer nach dem anderen geschlagen. */
export function coalitionOf(s: GameState, x: number): number[] {
  const might = power(s, x);
  const ids = s.stats[x].neighbors.filter((n) => n !== s.player && s.countries[n].alive && s.countries[n].overlord < 0 && s.stats[n].armies > 0 && relation(s, n, x) <= -30
    && !enemiesOf(s, n).length && canDeclareWar(s, n, x) && power(s, n) >= COAL_PART * might);
  const sum = [...ids, ...enemiesOf(s, x)].reduce((v, n) => v + power(s, n), 0);
  return ids.length && sum >= COAL_ODDS * resistance(s, ids[0], x) ? ids : []; // samt den Freunden, die ihm beistehen
}

const ALLIANCE_YEARS = 3, PARTING_TRUCE = 365, PARTING_REL = -25;
/** Nach einigen Jahren kündigt ein Bot Bündnisse, die ihm nichts mehr bringen. Danach herrscht ein Jahr Waffenstillstand. */
function reviewAlliances(s: GameState, id: number): void {
  if (enemiesOf(s, id).length || leagueOf(s, id)) return;
  for (const x of s.alliances) {
    if (x.a !== id && x.b !== id) continue;
    const al = x.a === id ? x.b : x.a;
    if (s.day - x.since < 365 * ALLIANCE_YEARS || enemiesOf(s, al).length || relBaseline(s, id, al) >= 10 || commonThreat(s, id, al) >= 0) continue;
    // Gegen einen gefährlichen Nachbarn bleibt ein starker Freund willkommen
    if (power(s, al) > 0.5 * power(s, id) && danger(s, id) > 0.3) continue;
    if (rand(s) > 0.3 + 0.5 * s.countries[id].aggression) continue;
    breakAlliance(s, id, al, id, PARTING_REL);
    s.truces.push({ a: id, b: al, until: s.day + PARTING_TRUCE });
    return;
  }
}

function seekShield(s: GameState, id: number): void {
  const d = danger(s, id), paid = shieldsOf(s, id);
  if (d < 0.1 && paid.length) { endShield(s, id, paid[0]); return; }
  if (isNeutral(s, id)) { if (d < 0.1 && s.countries[id].aggression > 0.5) setNeutral(s, id, false); return; }
  if (d < 0.9 || paid.length || alliesOf(s, id).length || enemiesOf(s, id).length) return;
  // Der Spieler wird nicht ungefragt zur Schutzmacht
  const by = shieldOffers(s, id).find((x) => x.why === 'ok' && x.id !== s.player);
  if (by) buyShield(s, id, by.id);
  else if (s.countries[id].aggression < 0.45 && neutralBlock(s, id, true) === '') setNeutral(s, id, true);
}

/** Einen kleineren, befreundeten Nachbarn garantieren, der an ein bedrohliches Land grenzt. */
function seekGuarantee(s: GameState, id: number): void {
  const mine = s.stats[id].cells;
  for (const x of s.stats[id].neighbors) {
    if (s.stats[x].cells * 2 > mine || relation(s, id, x) < 0 || !canGuarantee(s, id, x)) continue;
    const danger = s.stats[x].neighbors.some((y) => y !== id && s.countries[y].alive && relation(s, id, y) <= 0 && s.countries[y].threat >= THREAT_NOTICE);
    if (danger) { guarantee(s, id, x); return; }
  }
}

const CONTAIN_POWER = 0.4, CONTAIN_REL = -10;
/**
 * Eindämmung: Greift ein Land immer weiter um sich, stellen Großmächte, die es nicht mögen, dessen schwächste freie
 * Nachbarn unter ihren Schutz, auch weit weg von zu Hause. Wer den nächsten überfällt, bekommt es mit ihnen zu tun.
 */
export function contain(s: GameState, id: number): boolean {
  let foe = -1;
  for (const c of s.countries) if (c.alive && c.id !== id && c.threat >= THREAT_COALITION && (foe < 0 || c.threat > s.countries[foe].threat)) foe = c.id;
  if (foe < 0 || linked(s, id, foe) || relation(s, id, foe) >= 0 || power(s, id) < CONTAIN_POWER * power(s, foe) || !powers(s).includes(id)) return false;
  let best = -1, bp = Infinity;
  for (const x of s.stats[foe].neighbors) {
    if (linked(s, x, foe) || relation(s, id, x) < CONTAIN_REL || guarantorsOf(s, x).length || !canGuarantee(s, id, x)) continue;
    const v = power(s, x);
    if (v < bp) { bp = v; best = x; }
  }
  if (best < 0) return false;
  guarantee(s, id, best);
  if (foe === s.player) s.events.push({ type: 'contain', by: id, of: best, against: foe });
  return true;
}

/** Partner gegen den gefährlichsten Nachbarn suchen (oder gegen `foe`, der gerade aufmarschiert). */
export function seekAlliance(s: GameState, id: number, foe = -1): void {
  const mine = power(s, id);
  // gefährlichster Nachbar
  let threat = foe, worst = 0;
  if (foe < 0) for (const x of s.stats[id].neighbors) {
    const k = s.countries[x];
    if (!k.alive || linked(s, id, x) || relation(s, id, x) >= 10) continue;
    const danger = k.threat / THREAT_NOTICE + defensePower(s, x) / Math.max(1, 1.5 * mine) + (s.countries[id].rival === x ? 0.4 : 0);
    if (danger > 1 && danger > worst) { worst = danger; threat = x; }
  }
  if (threat < 0) return;
  // bester Partner: grenzt an die Bedrohung oder an uns, gute Beziehungen, möglichst stark
  const cand = new Set([...s.stats[threat].neighbors, ...s.stats[id].neighbors]);
  let best = -1, bestScore = -Infinity;
  for (const p of cand) {
    if (p === id || p === threat || !canAlly(s, id, p) || linked(s, p, threat)) continue;
    const r = relation(s, id, p);
    if (r < 0) continue;
    const score = r + 20 * Math.log10(1 + power(s, p) / Math.max(1, mine));
    if (score > bestScore) { bestScore = score; best = p; }
  }
  if (best < 0) return;
  if (best === s.player) {
    // Früher ging das nur an fünf Tagen im Jahr: Bots schlossen je Partie Hunderte Bündnisse, der Spieler bekam in acht Jahren keine drei Angebote
    const last = s.allyAsk;
    if (s.day < (last ? last.at + ALLY_ASK_GAP : ALLY_ASK_FIRST) || last?.by === id || (s.asked !== undefined && s.day - s.asked < ALLY_ASK_REST) || !aiAcceptsAlliance(s, id, best)) return;
    s.allyAsk = { by: id, foe: threat, at: s.day };
    s.events.push({ type: 'allianceOffer', from: id, to: best });
    return;
  }
  if (aiAcceptsAlliance(s, best, id) && aiAcceptsAlliance(s, id, best)) formAlliance(s, id, best);
}
