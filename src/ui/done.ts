// Quittung für einen Klick in der „Lage“: Die Zeile verschwindet, sobald sie erledigt ist. Hier steht kurz, was gerade passiert ist.

import type { Command, GameState } from '../sim';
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
    case 'deal': return t('dn_deal', { n });
    case 'build': return t('dn_build', { x: t('proj_' + c.project) });
    case 'invest': return t('dn_invest');
    case 'improveRelations': return t('dn_rel', { c: name(c.target) });
    default: return t('dn_ok');
  }
}
