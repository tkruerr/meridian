// Staatshaushalt: zerlegt Einkommen und Ausgaben eines Landes in Posten. Reine Rechnung, ohne Oberfläche.
import { baseRent, creditsOf, dayNet, debtsOf, flows, wallRent, type GameState } from '../sim';

export interface Ledger {
  inc: [key: string, v: number][]; // Einnahmen, größte zuerst
  out: [key: string, v: number][]; // Ausgaben, größte zuerst
  net: number;
  days: number; // so lange reicht das Gold noch, Infinity bei Überschuss
}
const SMALL = 0.005; // darunter zeigt die Anzeige ohnehin 0

/** Teilposten von der Summe abziehen. Der erste Name bekommt den Rest, so geht die Rechnung immer auf. */
function split(total: number, rest: string, parts: [string, number][]): [string, number][] {
  const out: [string, number][] = [];
  let left = Math.max(0, total);
  for (const [k, v] of parts) { const x = Math.min(left, v); if (x > SMALL) { out.push([k, x]); left -= x; } }
  if (left > SMALL) out.push([rest, left]);
  return out.sort((a, b) => b[1] - a[1]);
}
export function ledger(s: GameState, c: number): Ledger {
  const st = s.stats[c], me = c === s.player, bases = s.bases ?? [], sum = (l: { pay: number }[]) => l.reduce((x, y) => x + y.pay, 0);
  const inc = split(st.income, 'land', [
    ['trade', st.tradeIncome ?? 0], ['visit', st.visit ?? 0], ['road', st.road ?? 0], ['toll', st.toll ?? 0], ['credit', sum(creditsOf(s, c))],
    ['host', bases.filter((b) => b.host === c).length * baseRent(s)], ['city', st.cityIncome ?? 0], ['won', st.incOther ?? 0],
  ]);
  const out = split(st.upkeep, 'army', [
    ['admin', st.admin ?? 0], ['weary', st.weary ?? 0], ['goods', st.tradeCost ?? 0], ['research', st.resCost ?? 0], ['debt', sum(debtsOf(s, c))],
    ['walls', me ? wallRent(s) : 0], ['bases', me ? bases.length * baseRent(s) : 0],
  ]);
  const fill = me ? s.fillPay ?? 0 : 0;
  if (fill > SMALL) out.push(['fill', fill]);
  // Abgaben und Zahlungen zwischen Ländern stehen weder im Einkommen noch im Unterhalt
  for (const [k, v] of flows(s, c)) if (v > SMALL) inc.push([k, v]); else if (v < -SMALL) out.push([k, -v]);
  inc.sort((a, b) => b[1] - a[1]); out.sort((a, b) => b[1] - a[1]);
  const net = dayNet(s, c) - fill;
  return { inc, out, net, days: net >= -SMALL ? Infinity : Math.max(0, s.countries[c].treasury) / -net };
}
