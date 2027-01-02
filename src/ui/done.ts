// Quittung für einen Klick in der „Lage“: Die Zeile verschwindet, sobald sie erledigt ist. Hier steht kurz, was gerade passiert ist.

import type { AllianceAnswer, Command, GameState } from '../sim';
import { t } from './i18n';

export const DONE_MS = 4500;
/** Was haben die Befehle bewirkt? `ok` zählt die, die geklappt haben. */
export function doneText(s: GameState, cmds: readonly Command[], ok: number, name: (c: number) => string = () => ''): string {
  const c = cmds[0], n = ok;
  if (!c || !ok) return t('dn_no');
  switch (c.t) {
    case 'research': return t(s.countries[s.player].research?.id === c.id ? 'dn_research' : 'dn_queue', { x: t('tech_' + c.id) });
    case 'recruit': return t('dn_recruit', { n });
    case 'move': return t('dn_move', { n: c.ids.length });
    case 'standing': return t('dn_standing');
    case 'deal': return t(c.sell ? 'dn_sell' : 'dn_deal', { n });
    case 'build': return t('dn_build', { x: t('proj_' + c.project) });
    case 'city': return t('dn_city');
    case 'pact': return t('dn_pact', { c: name(c.target) });
    case 'road': return t(c.act === 'build' ? 'dn_road' : 'dn_ok');
    case 'invest': return t('dn_invest');
    case 'improveRelations': return t('dn_rel', { c: name(c.target) });
    default: return t('dn_ok');
  }
}

export type AskAct = 'ally' | 'unally' | 'improve' | 'tribute' | 'guarantee' | 'unguarantee' | 'incite' | 'subsidize';
/** Antwort eines Landes auf einen Knopf im Länderfeld. `gold`: um so viel hat sich die eigene Kasse verändert, `ans`: Stand der Bündnisfrage vor dem Klick. */
export function answerText(act: AskAct, ok: boolean, gold: number, ans: AllianceAnswer | null, c: string): { text: string; good: boolean } {
  if (act === 'ally' && !ok) {
    const why = ans?.why === 'threat' ? t('dn_allyThreat') : ans?.why === 'full' ? t('dn_allyFull') : ans && !ans.ok && ans.why === 'relation' ? t('dn_allyRel', { need: ans.need }) : '';
    return { text: [t('dn_allyNo', { c }), why].filter(Boolean).join(' '), good: false };
  }
  if (!ok) return { text: t('dn_no'), good: false };
  if (act === 'tribute') return gold > 0 ? { text: t('dn_trib', { c, n: Math.round(gold) }), good: true } : { text: t('dn_tribNo', { c }), good: false };
  return { text: t({ ally: 'dn_ally', unally: 'dn_bye', improve: 'dn_rel', guarantee: 'dn_guar', unguarantee: 'dn_guarEnd', incite: 'dn_incite', subsidize: 'dn_aid' }[act], { c }), good: true };
}
