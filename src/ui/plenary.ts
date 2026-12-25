// Der Saal des Weltrats: ein Halbrund aus Sitzen zeigt, wie die Abstimmung steht.

const W = 680, H = 196, CX = 340, CY = 186, SEATS = 132;
const YES = '#63b7a4', NO = '#b9825c', IDLE = '#4d6485', GOLD = '#e6b93f';

/** Sitze im Halbrund, von links nach rechts geordnet; Anteile entsprechen den Stimmen. */
export function plenarySeats(total: number, own: number, vote?: { yes: number; no: number; mine: number }): string[] {
  const mine = Math.max(1, Math.round((own / Math.max(1, total)) * SEATS));
  const out: string[] = Array(SEATS).fill(vote ? NO : IDLE);
  if (vote) {
    const open = vote.mine ? 0 : mine, yes = Math.round((vote.yes / Math.max(1, vote.yes + vote.no)) * (SEATS - open));
    out.fill(YES, 0, yes);
    // eigene Sitze: außen im eigenen Lager, unentschieden in der Mitte
    if (vote.mine > 0) out.fill(GOLD, Math.max(0, yes - mine), Math.max(mine, yes));
    else if (vote.mine < 0) out.fill(GOLD, Math.min(yes, SEATS - mine), Math.min(yes, SEATS - mine) + mine);
    else out.fill(GOLD, yes, yes + mine);
  } else out.fill(GOLD, (SEATS - mine) >> 1, ((SEATS - mine) >> 1) + mine);
  return out;
}

const PLACES = (() => {
  const rows = [78, 96, 114, 132, 150, 168], sum = rows.reduce((a, b) => a + b, 0), p: { x: number; y: number; a: number; r: number }[] = [];
  let left = SEATS;
  rows.forEach((r, i) => {
    const n = i === rows.length - 1 ? left : Math.round((SEATS * r) / sum); left -= n;
    for (let k = 0; k < n; k++) { const a = Math.PI - 0.12 - ((Math.PI - 0.24) * k) / (n - 1); p.push({ x: CX + Math.cos(a) * r * 1.72, y: CY - Math.sin(a) * r * 0.86, a, r }); }
  });
  return p.sort((a, b) => b.a - a.a || a.r - b.r);
})();

export function plenaryHtml(total: number, own: number, vote?: { yes: number; no: number; mine: number }): string {
  const seats = plenarySeats(total, own, vote);
  const dots = PLACES.map((p, i) => { const s = 0.72 + (p.r - 78) / 260; return `<path d="M${(p.x - 6 * s).toFixed(1)} ${(p.y + 5 * s).toFixed(1)}v${(-7 * s).toFixed(1)}a${(6 * s).toFixed(1)} ${(5 * s).toFixed(1)} 0 0 1 ${(12 * s).toFixed(1)} 0v${(7 * s).toFixed(1)}z" fill="${seats[i]}"/>`; }).join('');
  return `<svg class="plenary" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="plW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1526"/><stop offset="1" stop-color="#1d3352"/></linearGradient><radialGradient id="plL"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".42"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#plW)"/><ellipse cx="${CX}" cy="${CY - 26}" rx="250" ry="120" fill="url(#plL)"/>
    <g fill="none" stroke="#0a1322" stroke-width="13" opacity=".55">${[87, 105, 123, 141, 159].map((r) => `<path d="M${CX - r * 1.72} ${CY}A${r * 1.72} ${r * 0.86} 0 0 1 ${CX + r * 1.72} ${CY}"/>`).join('')}</g>${dots}
    <g><circle cx="${CX}" cy="${CY - 34}" r="21" fill="#f4e3bb"/><g fill="none" stroke="#6e3c1e" stroke-opacity=".45"><ellipse cx="${CX}" cy="${CY - 34}" rx="9" ry="21"/><path d="M${CX - 21} ${CY - 34}h42M${CX} ${CY - 55}v42"/></g><path d="M${CX - 58} ${H}l7-22h102l7 22z" fill="#0a1322"/><path d="M${CX - 51} ${H - 22}h102" stroke="${GOLD}" stroke-width="2"/><path d="M${CX - 9} ${H - 22}v-10q0-7 9-7t9 7v10z" fill="#0a1322"/><circle cx="${CX}" cy="${H - 44}" r="5" fill="#0a1322"/></g></svg>`;
}
