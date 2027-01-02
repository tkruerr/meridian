// „Woran es lag“: Nach dem Untergang nennt das Spiel bis zu drei Gründe aus dieser Partie, jeder führt zum passenden Hilfethema.
import type { GameState } from '../sim';
import { MIN_RECRUIT } from '../sim/balance';
import { artHtml } from './art';
import { HELP, helpIndex } from './help';
import { t } from './i18n';

export type LessonId = 'few' | 'broke' | 'fear' | 'began' | 'alone' | 'men' | 'early';
/** Grund und Hilfethema, der gewichtigste zuerst. */
const TOPIC: Record<LessonId, string> = { few: 'defend', broke: 'broke', fear: 'threat', began: 'war', alone: 'friends', men: 'nogold', early: 'level' };
const MOST = 3, FEARED = 40, EARLY = 1095;

/** Die letzte Kriegserklärung mit dem Spieler vor dem Ende: Wer war der Gegner, wer hat angefangen? */
function lastWar(s: GameState, end: number): { foe: number; mine: boolean } | null {
  const p = s.player, x = (s.chronicle ?? []).filter((l) => l.key.startsWith('ev_war') && l.day <= end && (l.ids.a === p || l.ids.b === p)).pop();
  return x ? { foe: x.ids.a === p ? x.ids.b : x.ids.a, mine: x.ids.a === p } : null;
}
/** exile: Das Land fiel schon vor Jahren. Kasse, Bedrohung und das Heer des Gegners sagen dann nichts mehr über den Untergang. */
export function lessons(s: GameState, exile = false): { id: LessonId; n: number; foe: number }[] {
  const p = s.player, c = s.countries[p], out: { id: LessonId; n: number; foe: number }[] = [];
  if (!c) return out;
  const end = c.fellOn ?? s.day, war = lastWar(s, end), h = s.history ?? [], men = (h[h.length - 1] ?? 0) * 1000;
  const add = (id: LessonId, n = 0) => out.push({ id, n, foe: war?.foe ?? -1 });
  if (!exile) {
    const force = war ? s.armies.reduce((v, a) => v + (a.owner === war.foe ? a.strength : 0), 0) : 0, times = Math.round(force / Math.max(men, 1000));
    if (times >= 2) add('few', Math.min(times, 20));
    if (c.treasury <= 0) add('broke');
    if (c.threat >= FEARED) add('fear');
  }
  if (war?.mine) add('began');
  const pacts = (s.chronicle ?? []).reduce((v, l) => v + (l.ids.a !== p && l.ids.b !== p ? 0 : l.key === 'ev_allianceFormed' ? 1 : l.key.startsWith('ev_allianceBroken') ? -1 : 0), 0);
  if (pacts <= 0) add('alone');
  if (!exile && c.manpower < MIN_RECRUIT) add('men');
  if (end < EARLY && (s.settings.aiSkill ?? 1) > 0) add('early');
  return out.slice(0, MOST);
}
export function lessonHtml(s: GameState, exile: boolean, esc: (v: unknown) => string, name: (id: number) => string): string {
  const list = lessons(s, exile);
  return list.length ? `<section class="lessons"><h3>${esc(t('les_h'))}</h3><ul>${list.map((x) => { const i = helpIndex(TOPIC[x.id]); return `<li><button data-a="help" data-v="${i}">${artHtml(HELP[i].art)}<span>${esc(t(x.n === 2 ? 'les_few2' : `les_${x.id}`, { n: x.n, c: x.foe >= 0 ? name(x.foe) : '' }))}<small>${esc(t(`les_${x.id}_s`))}</small></span></button></li>`; }).join('')}</ul></section>` : '';
}
