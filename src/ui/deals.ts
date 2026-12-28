// Ordnet die Knöpfe zu einem fremden Land in drei Gruppen: Freundschaft, Druck und Krieg. Reine Textarbeit, ohne Oberfläche.

export type DealGroup = 'friend' | 'press' | 'war';
/** Ab so vielen Knöpfen lohnen sich Überschriften. */
export const DEAL_MANY = 6;
const PRESS = /data-a="(tribute|tradeWar|incite|upset|win|annex)"/, WAR = /class="war"|data-a="(war|warPlan|peace|peaceGold|vassal|yieldAsk)"/;

/** Was gerade geht, steht vorn, Gesperrtes und das Ende eines Bündnisses dahinter: Am Handy sind nur die ersten Knöpfe zu sehen. */
export function freeFirst(html: string): string {
  const off: string[] = [], rest = html.replace(/<button[\s\S]*?<\/button>/g, (b) => (/^<button[^>]*\s(disabled(?=[\s>])|data-a="unally")/.test(b) ? (off.push(b), '') : b));
  return rest + off.join('');
}
/** `data-g` am Knopf geht vor, sonst entscheidet die Aktion. Was kein Knopf ist, bleibt bei der Freundschaft. */
export function groupDeals(html: string, war: boolean): { id: DealGroup; html: string }[] {
  const out: Record<DealGroup, string> = { friend: '', press: '', war: '' }, rest = html.replace(/<button[\s\S]*?<\/button>/g, (b) => {
    const own = /data-g="(friend|press|war)"/.exec(b)?.[1] as DealGroup | undefined;
    out[own ?? (WAR.test(b) ? 'war' : PRESS.test(b) ? 'press' : 'friend')] += b;
    return '';
  });
  out.friend += rest;
  const order: DealGroup[] = war ? ['war', 'press', 'friend'] : ['friend', 'press', 'war'];
  return order.filter((id) => out[id]).map((id) => ({ id, html: freeFirst(out[id]) }));
}
