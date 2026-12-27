// Der Kartentisch rund um die Weltkarte: Lineal, Bleistift, Zirkel, Windrose, Kaffee und ein paar Spielsteine.
// Zu sehen nur, solange die Karte kleiner ist als der Bildschirm: bei der Länderwahl, beim Zuschauen und ganz herausgezoomt. Wird einmal gezeichnet und steht dann still.

import { Container, Graphics } from 'pixi.js';

const IVORY = 0xf4efe3, GOLD = 0xe6b93f, WOOD = 0x0e1a2b, STEEL = 0x5d7590, DEEP = 0x09111d, BRASS = 0xb8913a;

function ruler(u: number): Graphics {
  const g = new Graphics(), w = 40 * u, h = 3.6 * u;
  g.roundRect(0.35 * u, 0.5 * u, w, h, 0.3 * u).fill({ color: DEEP, alpha: 0.6 }).roundRect(0, 0, w, h, 0.3 * u).fill(BRASS).rect(0, 0, w, h * 0.12).fill({ color: IVORY, alpha: 0.28 });
  for (let i = 0; i <= 76; i++) g.rect((1 + i * 0.5) * u, 0.12 * h, 0.07 * u, h * (i % 10 === 0 ? 0.5 : i % 5 === 0 ? 0.38 : 0.24)).fill({ color: DEEP, alpha: 0.75 });
  return g.circle(w - 1.4 * u, h * 0.72, 0.5 * u).fill(WOOD);
}
function pencil(u: number): Graphics {
  const g = new Graphics(), h = 1.1 * u, l = 17 * u;
  g.roundRect(0.3 * u, 0.4 * u, l, h, 0.3 * u).fill({ color: DEEP, alpha: 0.6 });
  g.roundRect(0, 0, 1.6 * u, h, 0.4 * u).fill(0xc9756a).rect(1.3 * u, 0, 0.9 * u, h).fill(STEEL);
  g.rect(2.2 * u, 0, l - 4.6 * u, h).fill(0x3f6d9a).rect(2.2 * u, h * 0.36, l - 4.6 * u, h * 0.28).fill(0x5488b8);
  return g.poly([l - 2.4 * u, 0, l, h / 2, l - 2.4 * u, h]).fill(0xd9c295).poly([l - 0.8 * u, h * 0.33, l, h / 2, l - 0.8 * u, h * 0.67]).fill(DEEP);
}
/** Stechzirkel, halb geöffnet; der Griff liegt im Nullpunkt. */
function dividers(u: number): Graphics {
  const g = new Graphics(), leg = (a: number, off: number, color: number, alpha: number) => {
    const c = Math.cos(a), q = Math.sin(a), at = (r: number, n: number) => [r * c - n * q + off, r * q + n * c + off] as const;
    g.poly([...at(0.5 * u, -0.5 * u), ...at(12 * u, -0.26 * u), ...at(16 * u, 0), ...at(12 * u, 0.26 * u), ...at(0.5 * u, 0.5 * u)]).fill({ color, alpha });
  };
  for (const a of [-0.2, 0.24]) leg(a, 0.45 * u, DEEP, 0.6);
  for (const a of [-0.2, 0.24]) leg(a, 0, STEEL, 1);
  return g.roundRect(-3 * u, -0.4 * u, 2.4 * u, 0.8 * u, 0.3 * u).fill(BRASS).circle(0, 0, 1.15 * u).fill(BRASS).circle(0, 0, 0.45 * u).fill(WOOD);
}
function rose(u: number): Graphics {
  const g = new Graphics(), star = (r: number, w: number, turn: number, a: number, b: number) => {
    for (let i = 0; i < 4; i++) {
      const t = turn + (i * Math.PI) / 2, x = Math.cos(t), y = Math.sin(t), c = Math.cos(t + Math.PI / 4) * w, s = Math.sin(t + Math.PI / 4) * w, d = Math.cos(t - Math.PI / 4) * w, e = Math.sin(t - Math.PI / 4) * w;
      g.poly([0, 0, x * r, y * r, c, s]).fill(a).poly([0, 0, x * r, y * r, d, e]).fill(b);
    }
  };
  g.circle(0.4 * u, 0.5 * u, 5 * u).fill({ color: DEEP, alpha: 0.6 }).circle(0, 0, 5 * u).fill(0x15263c).stroke({ color: BRASS, width: 0.35 * u });
  for (let i = 0; i < 32; i++) { const t = (i * Math.PI) / 16; g.moveTo(Math.cos(t) * 4.2 * u, Math.sin(t) * 4.2 * u).lineTo(Math.cos(t) * 4.65 * u, Math.sin(t) * 4.65 * u); }
  g.stroke({ color: IVORY, width: 0.1 * u, alpha: 0.6 });
  star(2.7 * u, 0.7 * u, Math.PI / 4, STEEL, 0x3b5270);
  star(4 * u, 0.95 * u, 0, IVORY, 0xb9b6ab);
  return g.poly([0, -4 * u, 0.67 * u, -0.67 * u, 0, 0, -0.67 * u, -0.67 * u]).fill(GOLD).circle(0, 0, 0.4 * u).fill(WOOD);
}
function coffee(u: number): Graphics {
  const g = new Graphics();
  g.circle(0.4 * u, 0.5 * u, 4.9 * u).fill({ color: DEEP, alpha: 0.6 }).circle(0, 0, 4.9 * u).fill(0xd8d2c2).circle(0, 0, 4.2 * u).fill(0xe9e4d6);
  g.roundRect(2.2 * u, -0.55 * u, 2.5 * u, 1.1 * u, 0.5 * u).fill(0xb3ab97).circle(0, 0, 2.9 * u).fill(0xf4efe3).circle(0, 0, 2.5 * u).fill(0x3a2418);
  return g.moveTo(Math.cos(3.4) * 1.9 * u, Math.sin(3.4) * 1.9 * u).arc(0, 0, 1.9 * u, 3.4, 4.6).stroke({ color: 0x8a5d3c, width: 0.3 * u, cap: 'round' }).circle(-0.6 * u, 0.7 * u, 0.25 * u).fill(0x6a452c);
}
/** Truppensteine wie auf der Karte, vor dem Spiel noch beiseitegelegt. */
function stones(u: number): Graphics {
  const g = new Graphics();
  for (const [x, y, c] of [[0, 0, GOLD], [4.1, 0.7, 0x6f93b5], [1.9, 3.5, 0x8fb98a]] as const) {
    g.roundRect((x + 0.3) * u, (y + 0.4) * u, 3.4 * u, 2.5 * u, 0.3 * u).fill({ color: DEEP, alpha: 0.6 }).roundRect(x * u, y * u, 3.4 * u, 2.5 * u, 0.3 * u).fill(c);
    g.rect((x + 0.5) * u, (y + 0.5) * u, 2.4 * u, 1.5 * u).moveTo((x + 0.5) * u, (y + 0.5) * u).lineTo((x + 2.9) * u, (y + 2) * u).moveTo((x + 2.9) * u, (y + 0.5) * u).lineTo((x + 0.5) * u, (y + 2) * u).stroke({ color: WOOD, width: 0.18 * u });
  }
  return g;
}

/** Tischplatte aus Bohlen rund um das Kartenblatt (das Gelände liegt unter dieser Ebene, darum bleibt die Mitte frei) und sein Schatten. */
function planks(W: number, H: number, u: number): Graphics {
  const g = new Graphics(), side = 80 * u, h = H / 6;
  for (let i = -20; i < 26; i++) {
    const inside = i >= 0 && i < 6, joint = (((i * 37) % 90) + 90) % 90;
    for (const [x, w] of inside ? [[-side, side], [W, side]] : [[-side, W + 2 * side]]) g.rect(x, i * h, w, h).fill([0x101e31, 0x0e1b2d, 0x112034][((i % 3) + 3) % 3]).rect(x, i * h, w, 0.12 * u).fill({ color: DEEP, alpha: 0.9 });
    if (!inside) g.rect(joint * u, i * h, 0.14 * u, h).fill({ color: DEEP, alpha: 0.9 });
  }
  for (const [d, a] of [[2.4 * u, 0.16], [1.6 * u, 0.2], [0.9 * u, 0.3]]) {
    const fill = { color: 0x050b14, alpha: a };
    g.rect(-d, -d * 0.6, W + 2 * d, d * 0.6).fill(fill).rect(-d, H, W + 2 * d, d * 1.4).fill(fill).rect(-d, 0, d, H).fill(fill).rect(W, 0, d, H).fill(fill);
  }
  return g;
}

export function tableTop(W: number, H: number): Container {
  const box = new Container(), u = W / 100;
  const put = (g: Graphics, x: number, y: number, turn = 0): void => { g.position.set(x * u, y); g.rotation = turn; g.tint = 0xc3cedd; box.addChild(g); };
  box.addChild(planks(W, H, u));
  put(dividers(u), 9, -7.4 * u, 0.06);
  put(stones(u), 44, -10.4 * u, -0.05);
  put(coffee(u), 88, -8.2 * u, -0.5);
  put(ruler(u), 5, H + 5.4 * u, -0.025);
  put(pencil(u), 54, H + 5.2 * u, 0.14);
  put(rose(u), 90, H + 8 * u);
  return box;
}
