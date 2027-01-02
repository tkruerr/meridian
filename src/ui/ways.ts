// „Was jetzt hilft“: Auswege aus einem Krieg, der schlecht läuft. Steht im Seitenfeld über den eigenen Kriegen.

import { PLEA_COST, alliesOf, cheapPeace, isGive, enemiesOf, foeRatio, inTrouble, lostShare, SUE_KINDS, SUE_STAB, sueBlock, sueList, greedyFoe, worstFoe, spoilsAny, yieldBlock, type Command } from '../sim';
import { t } from './i18n';
import { clauseText } from './peace';
import { sureAsked } from './sure';
import { signed, type WinCtx } from './windows';

const PEACES = 2; // so viele Friedensschlüsse stehen höchstens zur Wahl
/** offers: Länder, deren Friedensangebot gerade auf dem Tisch liegt. */
export function waysHtml(c: WinCtx, offers: readonly number[] = []): string {
  const { s, esc } = c, p = s.player;
  if (!inTrouble(s)) return '';
  const out: string[] = [], foes = enemiesOf(s, p);
  const way = (icon: string, title: string, sub: string, attr: string) => out.push(`<button ${attr}>${c.icon(icon)}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`);
  // Wer etwas hergibt, wird vorher gefragt
  const deal = (icon: string, title: string, sub: string, x: Command) => {
    const k = JSON.stringify(x) + sub, asked = sureAsked(k, performance.now());
    way(asked ? 'Check' : icon, asked ? t('wy_sure') : title, sub, `${cmd(x)} data-sure="${esc(k)}"${asked ? ' class="asked"' : ''}`);
  };
  const cmd = (x: Command) => `data-cmd="${esc(JSON.stringify(x))}"`;
  for (const e of offers) if (foes.includes(e)) way('Handshake', t('wy_offer', { c: c.name(e) }), t('wy_offer_s'), `data-card="offer:peace:${e}"`);
  let n = 0;
  for (const e of foes) {
    const list = n < PEACES ? cheapPeace(s, e) : null;
    if (!list) continue;
    n++;
    const title = t('wy_peace', { c: c.name(e) }), x: Command = { t: 'treaty', target: e, list };
    if (list.some(isGive)) deal('Handshake', title, t('wy_peace_for', { list: list.map((y) => clauseText(c, p, e, y)).join(', ') }), x);
    else way('Handshake', title, t(list.length ? 'wy_peace_home' : 'wy_peace_s'), cmd(x));
  }
  const worst = worstFoe(s), sue = n ? 'impossible' : sueBlock(s, worst), seen = new Set<string>();
  if (sue === '') for (const kind of SUE_KINDS) {
    const list = sueList(s, worst, kind), key = list ? [...list].sort().join() : '';
    if (!list || seen.has(key)) continue; // gleiche Pakete nur einmal zeigen
    seen.add(key);
    deal(kind === 'land' ? 'MapPin' : kind === 'gold' ? 'Coins' : 'Shield', t('wy_sue_' + kind, { c: c.name(worst) }), t('wy_sue_s', { list: list.map((x) => clauseText(c, worst, p, x)).join(', '), st: signed(SUE_STAB) }), { t: 'sue', target: worst, kind });
  }
  plea: for (const a of alliesOf(s, p)) for (const e of foes) if (spoilsAny(s, a, e)) { way('HeartHandshake', t('wy_plea', { a: c.name(a) }), t('wy_plea_s', { c: c.name(e), n: PLEA_COST }), cmd({ t: 'spoils', act: 'ask', target: a, foe: e })); break plea; }
  const lord = foes.find((e) => yieldBlock(s, p, e) === '');
  if (lord !== undefined) way('Crown', t('wy_yield', { c: c.name(lord) }), t('wy_yield_s'), `data-a="pick" data-v="${lord}"`);
  const lost = Math.round(lostShare(s) * 100), r = foeRatio(s), facts = [r >= 50 ? t('wy_bare') : r >= 1.2 ? t('wy_ratio', { v: (r >= 10 ? Math.round(r) : Math.round(r * 10) / 10).toLocaleString(c.lang) }) : '', lost ? t('wy_lost', { n: lost }) : ''].filter(Boolean).join(' ');
  const note = sue === 'early' ? 'early' : seen.size && greedyFoe(s, worst) ? 'greedy' : out.length ? '' : 'none';
  return `<h3>${esc(t('wy'))}</h3>${facts ? `<p class="hint">${esc(facts)}</p>` : ''}${out.length ? `<div class="ways">${out.join('')}</div>` : ''}${note ? `<p class="hint">${esc(t('wy_' + note, { c: c.name(worst) }))}</p>` : ''}`;
}
