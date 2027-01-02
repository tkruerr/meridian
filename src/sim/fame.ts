// Ruf des Herrschers (nur Spieler): Jede größere Tat zählt für eine von fünf Seiten. Wer oft auf dieselbe Art handelt,
// bekommt einen Beinamen mit passendem Vorteil. Alte Taten verblassen, der Ruf lässt sich also ändern.

import { moreDilemma } from './dilemma-more';
import { thirdOf } from './third';
import type { Command } from './actions';
import type { Fx } from './mods';
import type { FameId, GameState } from './types';

export const FAME_IDS: readonly FameId[] = ['iron', 'kind', 'sly', 'builder', 'friend'];
export const FAME_LEVELS = [6, 16];
export const FAME_FADE = 0.97, FAME_STEP = 30;
const LEAD = 2; // so viel Vorsprung braucht ein neuer Beiname vor dem bisherigen
export const FAME_FX: Record<FameId, Fx> = {
  iron: { dmg: 0.03, siege: 0.1, stab: -3 },
  kind: { stab: 4, weary: -0.12 },
  sly: { spy: 0.07, spyDef: 0.07 },
  builder: { build: -0.07, income: 0.015 },
  friend: { trade: 0.15, threat: -0.1 },
};
type Deed = [FameId, number];

/** Entscheidungen des Landes zählen nach ihrer Wirkung. */
function dilemmaDeed(kind: string, opt: number): Deed | null {
  const n = opt === 2 ? thirdOf(kind)?.need : undefined;
  if (n) return typeof n === 'object' && 'fame' in n ? [n.fame, 1] : ['builder', 1];
  const d = moreDilemma(kind), e = d && (opt === 0 ? d.a : d.b);
  if (!e) return null;
  if ((e.threat ?? 0) >= 3 || (e.rel ?? 0) <= -15) return ['iron', 1];
  if ((e.dev ?? 0) > 0 || (e.research ?? 0) > 0) return ['builder', 1];
  if ((e.rel ?? 0) >= 10) return ['friend', 1];
  return (e.stab ?? 0) >= 5 ? ['kind', 1] : null;
}
const ANSWER_DEED: Record<string, Deed> = { spend: ['kind', 2], feast: ['kind', 2], relief: ['kind', 2], share: ['friend', 3], close: ['iron', 1], build: ['builder', 2], labs: ['builder', 2], drill: ['builder', 1], raid: ['sly', 3], convoy: ['iron', 1] };

/** Wofür ein Befehl des Spielers steht; vor der Ausführung fragen, weil offene Entscheidungen danach weg sind. */
export function deedOf(s: GameState, c: Command): Deed | null {
  switch (c.t) {
    case 'declareWar': case 'ultimatum': case 'demandTribute': return ['iron', 2];
    case 'strike': return ['iron', c.kind === 'nuke' ? 10 : 0.5];
    case 'capture': return c.id === 'plunder' ? ['iron', 3] : c.id === 'mercy' ? ['kind', 3] : null;
    case 'aftermath': return c.id === 'parade' ? ['iron', 2] : c.id === 'memorial' ? ['kind', 3] : c.id === 'home' ? ['kind', 1] : null;
    case 'occ': return c.id === 'harsh' ? ['iron', 3] : c.id === 'autonomy' ? ['kind', 3] : null;
    case 'showdown': return c.act === 'raise' ? ['iron', 1] : c.act === 'deal' ? ['friend', 2] : null;
    case 'tax': return c.v < 0 ? ['kind', 1.5] : c.v > 0 ? ['iron', 1] : null;
    case 'draft': return c.v > 0 ? ['iron', 1] : null;
    case 'rally': return ['kind', 1];
    case 'promote': return c.pick === 'honour' ? ['kind', 1] : null;
    case 'brink': return c.act === 'mediate' ? ['kind', 3] : c.act === 'loyal' ? ['friend', 2] : null;
    case 'cold': return c.act === 'talk' ? ['kind', 2] : c.act === 'smear' ? ['iron', 1] : null;
    case 'squeeze': return ['iron', 2];
    case 'bubble': return c.act === 'guard' ? ['builder', 2] : null;
    case 'captive': return c.act === 'free' ? ['kind', 3] : c.act === 'pay' || c.act === 'swap' ? ['kind', 1] : c.act === 'raid' || c.act === 'sneak' ? ['sly', 2] : c.act === 'quiz' ? ['iron', 2] : null;
    case 'space': return c.act === 'steal' || c.act === 'hush' ? ['sly', 2] : c.act === 'joint' ? ['friend', 2] : c.act === 'launch' ? ['builder', 1] : null;
    case 'firm': return c.act === 'found' || c.act === 'home' || c.act === 'lab' ? ['builder', 1] : c.act === 'branch' || c.act === 'half' ? ['friend', 1] : null;
    case 'campaign': return c.act === 'smear' ? ['sly', 2] : c.act === 'gifts' ? ['kind', 1] : c.act === 'flag' ? ['iron', 1] : null;
    case 'lostVote': return c.act === 'defy' ? ['iron', 4] : ['friend', 1];
    case 'talks': return c.act === 'sign' ? ['kind', 4] : c.act === 'press' ? ['iron', 1.5] : null;
    case 'spoils': return c.act === 'waive' ? ['kind', 2] : null;
    case 'giveback': return c.act === 'gift' ? ['kind', 3] : c.act === 'ally' ? ['kind', 1] : c.act === 'no' ? ['iron', 1] : null;
    case 'regain': return c.act === 'vow' || c.act === 'strike' ? ['iron', 1] : c.act === 'peace' || c.act === 'buy' ? ['kind', 2] : null;
    case 'fallen': return c.act === 'oath' ? ['iron', 2] : c.act === 'mourn' ? ['kind', 2] : null;
    case 'forge': return ['builder', 1];
    case 'convoy': return c.act === 'decoy' ? ['sly', 3] : c.act === 'escort' || c.act.startsWith('lane') ? ['iron', 1] : null;
    case 'wedge': return c.act === 'rumor' ? ['sly', 3] : c.act === 'blow' ? ['iron', 2] : c.act === 'buy' ? ['friend', 1] : null;
    case 'pinch': return c.act === 'back' ? ['iron', 2] : c.act === 'yield' ? ['kind', 1] : null;
    case 'joint': return ['friend', 1];
    case 'coup': return c.act === 'radio' ? ['kind', 2] : c.act === 'guard' ? ['iron', 2] : c.act === 'shuffle' ? ['iron', 1] : null;
    case 'upset': return c.act === 'go' || c.act === 'rush' ? ['sly', 3] : c.act === 'free' ? ['kind', 3] : c.act === 'lord' ? ['iron', 3] : c.act === 'friend' ? ['friend', 1] : null;
    case 'golden': return c.id === 'later' ? null : c.id === 'pride' ? ['iron', 2] : c.id === 'trade' ? ['friend', 2] : ['builder', 2];
    case 'ferry': return c.act === 'wave' ? ['friend', 2] : c.act === 'fee' ? ['sly', 1] : ['iron', 1];
    case 'cabal': return c.act === 'join' ? ['iron', 1] : c.act === 'gold' ? ['friend', 1] : c.act === 'warn' ? ['sly', 1] : null;
    case 'fall': return c.act === 'help' || c.act === 'free' ? ['friend', 1] : c.act === 'grab' ? ['iron', 1] : null;
    case 'giant': return c.act === 'woo' ? ['friend', 1] : c.act === 'rumor' ? ['sly', 2] : c.act === 'stand' ? ['iron', 2] : c.act === 'yield' ? ['kind', 2] : null;
    case 'dry': return c.act === 'home' ? ['kind', 1] : c.act === 'tax' ? ['iron', 1] : null;
    case 'call': return c.act === 'stay' ? ['kind', 1] : ['iron', 1];
    case 'peril': return c.act === 'clear' ? ['kind', 1] : c.act === 'watch' ? ['iron', 1] : null;
    case 'proxy': return c.act === 'vow' ? ['kind', 1] : c.act === 'cut' ? ['iron', 1] : null;
    case 'stray': return c.act === 'ban' ? ['iron', 1] : c.act === 'feast' ? ['kind', 1] : null;
    case 'hearts': return c.act === 'waive' ? ['kind', 2] : c.act === 'buy' || c.act === 'pay' ? ['friend', 1] : c.act === 'join' ? ['sly', 2] : null;
    case 'feud': return c.act === 'calm' ? ['kind', 1] : c.act === 'none' ? null : ['iron', 1];
    case 'loom': return c.act === 'show' ? ['iron', 1.5] : c.act === 'buy' ? ['kind', 1] : null;
    case 'ring': return c.act === 'strike' ? ['sly', 2] : null;
    case 'polar': return c.act === 'treaty' ? ['friend', 3] : c.act === 'station' ? ['builder', 2] : c.act === 'mine' ? ['iron', 1] : null;
    case 'frost': return c.id === 'rush' ? ['iron', 1] : null;
    case 'wall': return c.id === 'drop' ? null : ['iron', 1];
    case 'road': return c.act === 'plan' ? ['friend', 1] : c.act === 'refuse' ? ['iron', 1] : null;
    case 'beach': return c.act === 'go' ? ['iron', 1] : null;
    case 'base': return c.on ? ['friend', 1.5] : null;
    case 'strait': return c.mode === 'high' ? ['iron', 1] : c.mode === 'free' ? ['friend', 1] : null;
    case 'bar': return c.yes ? ['iron', 2] : null;
    case 'prep': return c.id === 'drop' ? null : ['sly', 1.5];
    case 'drill': return c.id === 'show' ? ['iron', 1.5] : null;
    case 'rule': return c.id === 'tax' || c.id === 'levy' ? ['iron', 1.5] : c.id === 'free' ? ['kind', 2] : null;
    case 'summit': return c.act !== 'say' ? null : c.id === 'firm' ? ['iron', 1] : c.id === 'secret' ? ['sly', 1] : c.id === 'yield' ? ['friend', 1] : null;
    case 'chance': return c.opt === 1 ? ['friend', 2] : null;
    case 'caught': return c.act === 'ransom' ? ['kind', 2] : c.act === 'deny' ? ['sly', 2] : ['iron', 2];
    case 'affair': return c.act === 'hush' ? ['sly', 2] : null;
    case 'spy': return ['sly', 2];
    case 'incite': case 'default': case 'breakAlliance': return ['sly', 3];
    case 'race': return c.act === 'push' ? ['builder', 2] : c.act === 'sabotage' ? ['sly', 3] : c.act === 'deal' ? ['friend', 2] : null;
    case 'plot': return c.act === 'calm' ? ['friend', 2] : c.act === 'buy' ? ['sly', 2] : c.act === 'hear' ? ['sly', 1] : c.act === 'fort' ? ['iron', 1] : null;
    case 'opening': return c.id === 'world' ? ['friend', 3] : c.id === 'people' ? ['kind', 2] : ['sly', 1];
    case 'answer': return ANSWER_DEED[c.id] ?? null;
    case 'city': return ['builder', 0.4];
    case 'build': return ['builder', 2];
    case 'wonder': return ['builder', 3];
    case 'invest': return ['builder', 1];
    case 'pact': case 'subsidize': case 'lend': return ['friend', 1.5];
    case 'guarantee': case 'league': return ['friend', 2.5];
    case 'improveRelations': return ['friend', 0.4];
    case 'forgive': return ['kind', 3];
    case 'answerPlea': return c.help ? ['friend', 3] : null;
    case 'dilemma': return s.dilemma ? dilemmaDeed(s.dilemma.kind, c.opt) : null;
    default: return null;
  }
}
export function noteDeed(s: GameState, [id, n]: Deed): void {
  if (!s.cities) return;
  const p = (s.fame ??= { p: {} }).p;
  p[id] = (p[id] ?? 0) + n;
}
export const famePoints = (s: GameState, id: FameId): number => s.fame?.p[id] ?? 0;
const levelOf = (v: number) => FAME_LEVELS.filter((x) => v >= x).length;
export function fameStep(s: GameState): void {
  const f = s.fame;
  if (!f || s.day % FAME_STEP) return;
  for (const id of FAME_IDS) if (f.p[id]) f.p[id] = f.p[id]! * FAME_FADE;
  let top = f.id ?? FAME_IDS[0];
  for (const id of FAME_IDS) if (famePoints(s, id) > famePoints(s, top) + (top === f.id ? LEAD : 0)) top = id;
  const v = famePoints(s, top);
  // Einmal erreichte Stufen halten etwas länger, sonst wechselt der Beiname ständig
  const lvl = top === f.id ? Math.max(levelOf(v), Math.min(f.lvl ?? 0, levelOf(v * 1.25))) : levelOf(v);
  if ((lvl ? top : undefined) === f.id && lvl === (f.lvl ?? 0)) return;
  const up = lvl > 0 && (top !== f.id || lvl > (f.lvl ?? 0));
  if (lvl) { f.id = top; f.lvl = lvl; } else { delete f.id; delete f.lvl; }
  if (up) s.events.push({ type: 'fame', id: top, lvl });
}
export function fameFx(s: GameState): Fx | undefined {
  const f = s.fame;
  return f?.id && f.lvl ? (Object.fromEntries(Object.entries(FAME_FX[f.id]).map(([k, v]) => [k, v! * f.lvl!])) as Fx) : undefined;
}
/** Eine eiserne Hand macht Drohungen glaubwürdiger. */
export const fameThreat = (s: GameState, c: number): number => (c === s.player && s.fame?.id === 'iron' ? 1 + 0.08 * (s.fame.lvl ?? 0) : 1);
