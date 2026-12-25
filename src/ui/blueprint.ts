// Blaupause für das Konstruktionsbüro: weiße Linien auf Millimeterpapier. Jeder Punkt am Zeichentisch ändert die
// Zeichnung: mehr Feuerkraft verlängert Rohre, Panzerung verdickt Wände, Tempo gibt Antrieb, billig lässt Teile weg.

import type { ForgeKind } from '../sim';

const W = 320, H = 118, BASE = 92;
const n = (v: number): string => String(Math.round(v * 10) / 10);
const path = (d: string, cls = ''): string => `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>`;
const poly = (pts: number[], cls = ''): string => path('M' + pts.reduce((a, v, i) => a + (i ? (i % 2 ? ' ' : 'L') : '') + n(v), '') + 'Z', cls);
const ring = (x: number, y: number, r: number, cls = ''): string => `<circle${cls ? ` class="${cls}"` : ''} cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`;
const times = (k: number, f: (i: number) => string): string => Array.from({ length: Math.max(0, k) }, (_, i) => f(i)).join('');
/** Maßlinie unter oder über einem Bauteil, in Gold. */
const measure = (x0: number, x1: number, y: number): string => path(`M${n(x0)} ${y - 4}V${y + 4}M${n(x1)} ${y - 4}V${y + 4}M${n(x0)} ${y}H${n(x1)}`, 'mass');

const DRAW: Record<ForgeKind, (hit: number, armor: number, speed: number, cheap: number) => string> = {
  tank(hit, armor, speed, cheap) {
    const tip = 206 + hit * 24, wheel = 6 + speed * 1.2, fine = 3 - cheap;
    return poly([64, 68, 78, 52, 214, 52, 232, 66, 222, 82, 74, 82], 'fill') + times(armor, (i) => path(`M${200 + i * 5} 52L${218 + i * 4 - i} 66L${209 + i * 4} 81`, 'heavy')) +
      poly([104, 52, 112, 32, 164, 30, 184, 42, 180, 52], 'fill') + times(armor, (i) => path(`M${160 + i * 6} ${31 + i * 3}L${168 + i * 5} 51`, 'heavy')) +
      poly([183, 38, tip - 10, 38, tip - 10, 36.5, tip, 36.5, tip, 45, tip - 10, 45, tip - 10, 43.5, 183, 43.5], 'fill') + measure(184, tip, 24) +
      path('M58 76Q58 66 70 66H226Q240 68 238 80Q234 94 220 94H78Q58 94 58 76Z') + times(6, (i) => ring(78 + i * 28, 82, wheel + 2) + ring(78 + i * 28, 82, 2.5)) +
      times(speed, (i) => path(`M${72 + i * 12} 52V43h7V52`)) + (fine > 0 ? path('M120 32V12M120 12l3 4') : '') + (fine > 1 ? path('M136 31v-6h16v6M144 26h20') : '') + (fine > 2 ? path('M88 52v-6h14v6M190 56h16v7h-16z') : '');
  },
  art(hit, armor, speed, cheap) {
    const len = 94 + hit * 17, a = -0.34, dx = Math.cos(a), dy = Math.sin(a), x = 128, y = 62, r = 15 + speed * 3, fine = 3 - cheap;
    const at = (l: number, o: number): number[] => [x + dx * l - dy * o, y + dy * l + dx * o];
    return poly([...at(-26, -7), ...at(24, -7), ...at(24, -4), ...at(len, -3), ...at(len, 3), ...at(24, 4), ...at(24, 7), ...at(-26, 7)], 'fill') + poly([...at(len - 12, -6), ...at(len, -6), ...at(len, 6), ...at(len - 12, 6)], 'fill') +
      path(`M${at(24, -17).map(n).join(' ')}L${at(len, -17).map(n).join(' ')}M${at(24, -21).map(n).join(' ')}L${at(24, -13).map(n).join(' ')}M${at(len, -21).map(n).join(' ')}L${at(len, -13).map(n).join(' ')}`, 'mass') +
      times(armor + 1, (i) => path(`M${150 + i * 5} ${36 - armor * 4}L${156 + i * 5} 82`, i ? 'heavy' : '')) + poly([118, 66, 146, 66, 140, 78, 122, 78], 'fill') + path('M122 76L44 91H34M126 78L52 94') +
      ring(136, BASE - r + 2, r, 'fill') + ring(136, BASE - r + 2, r - 4) + times(8, (i) => path(`M${n(136 + Math.cos(i * 0.785) * 4)} ${n(BASE - r + 2 + Math.sin(i * 0.785) * 4)}L${n(136 + Math.cos(i * 0.785) * (r - 4))} ${n(BASE - r + 2 + Math.sin(i * 0.785) * (r - 4))}`)) +
      (fine > 0 ? path('M110 58l-4 -11h9l4 8') : '') + (fine > 1 ? ring(104, 74, 5) + path('M104 69V58') : '') + (fine > 2 ? times(3, (i) => path(`M${236 + i * 13} 92v-15q4-8 8 0v15z`)) : '');
  },
  inf(hit, armor, speed, cheap) {
    const tip = 172 + hit * 15, fine = 3 - cheap;
    return poly([90, 48, 146, 46, 150, 60, 92, 62], 'fill') + poly([146, 48, 164, 49, 164, 58, 149, 59], 'fill') + path(`M164 52H${tip}V55H164M${tip - 8} 52V46h3v6`) + measure(146, tip, 34) +
      (speed > 1 ? path('M90 50L40 54V74L48 74L52 60L91 58') : poly([90, 50, 66, 53, 38, 56, 40, 76, 50, 76, 70, 62, 91, 60], 'fill')) + times(speed, (i) => path(`M${152 + i * 4} 50v8`)) +
      poly([98, 62, 108, 62, 103, 82, 93, 82], 'fill') + poly([118, 61, 132, 61, 138 + hit * 2, 84 + hit * 2, 125 + hit * 2, 87 + hit * 2], 'fill') + path('M108 62q2 9 10 8') +
      (fine > 0 ? path('M104 47v-7h26v6') : '') + (fine > 1 ? ring(108, 37, 4) + ring(130, 37, 5) + path('M108 33H130M108 41H130') : '') + (fine > 2 ? path('M156 59L150 84M158 59L166 84') : '') +
      path('M246 40q0-20 22-20t22 20l6 4h-54z', 'fill') + times(armor, (i) => path(`M${250 + i * 4} 40q0-${16 - i * 4} ${18 - i * 4}-${16 - i * 4}t${18 - i * 4} ${16 - i * 4}`, 'heavy')) +
      poly([250, 56, 260, 56, 263, 62, 273, 62, 276, 56, 286, 56, 290, 92, 246, 92], 'fill') + times(armor, (i) => path(`M${254 + i * 4} ${68 + i * 4}H${282 - i * 4}V${88 - i * 3}H${254 + i * 4}Z`, 'heavy'));
  },
  fleet(hit, armor, speed, cheap) {
    const guns = 1 + hit, fine = 3 - cheap;
    return poly([24, 66, 296, 62, 280, 88, 44, 88], 'fill') + path('M14 82H306', 'mass') + times(armor, (i) => path(`M${60 + i * 3} ${72 + i * 4}H${266 - i * 5}`, 'heavy')) + poly([112, 65, 116, 50, 200, 49, 206, 64], 'fill') + poly([134, 50, 138, 34, 162, 34, 166, 50], 'fill') + path('M140 40H160') +
      times(1 + speed, (i) => poly([172 + i * 10 - speed * 2, 49, 174 + i * 10 - speed * 2, 30, 180 + i * 10 - speed * 2, 30, 180 + i * 10 - speed * 2, 49], 'fill')) +
      times(guns, (i) => { const back = i % 2, x = back ? 82 - ((i / 2) | 0) * 26 : 222 + ((i / 2) | 0) * 26, y = 64 - (((i / 2) | 0) ? 0 : 5), d = back ? -1 : 1; return poly([x - 9, y, x - 7, y - 8, x + 7, y - 8, x + 9, y], 'fill') + path(`M${x + d * 7} ${y - 6}l${d * 20} -5M${x + d * 8} ${y - 3}l${d * 20} -5`) + (y < 60 ? path(`M${x - 8} ${y}v5M${x + 8} ${y}v5`) : ''); }) +
      path('M150 34V14M144 20H156') + (fine > 0 ? path('M150 14L118 50M150 14L200 49') : '') + (fine > 1 ? path('M142 27q8-6 16 0') : '') + (fine > 2 ? times(5, (i) => ring(124 + i * 16, 57, 1.8)) : '') + measure(24, 296, 104);
  },
};

export function blueprint(kind: ForgeKind, pts: readonly number[], label: string): string {
  const esc = label.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<svg class="plan" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc}">${path(Array.from({ length: 31 }, (_, i) => `M${10 + i * 10} 0V${H}`).join('') + Array.from({ length: 11 }, (_, i) => `M0 ${9 + i * 10}H${W}`).join(''), 'grid')}${DRAW[kind](pts[0], pts[1], pts[2], pts[3])}</svg>`;
}
