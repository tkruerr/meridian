// Landfläche der Karte als Shader: Aus dem groben Zellraster entstehen beim Zeichnen weiche Küsten und Grenzen.
//
// Je Bildpunkt stimmen die 5 × 5 Zellen ringsum ab, wem er gehört (Gewicht fällt mit dem Abstand). Der Abstand zwischen
// Sieger und Zweitem ist zugleich der Abstand zur Grenze, daher sind alle Linien in jeder Zoomstufe scharf.
// Reine Darstellung: Klicks rechnen weiter mit den Zellen der Simulation.

import { riverLines } from './rivers';
import { BufferImageSource, type Container, Mesh, MeshGeometry, Shader } from 'pixi.js';
import { NONE, type GameState } from '../sim';
import { FlatLand, type FlatLook } from './flatland';

const SEA_ID = 255, LAND_ID = 254; // Meer, herrenloses Land (Antarktis); darunter Länder-IDs
const PLAIN = 8; // Bit: Umgebung einheitlich, der Shader spart sich die Abstimmung
const NOISE = 512;

export interface Look {
  /** Länderfarben (0–255) */
  colors: readonly (readonly number[])[];
  /** Streifen und Fronten zeigen (nur politische Karte) */
  fronts: boolean;
  /** Natürliche Farben statt Länderfarben */
  terrain: boolean;
  selected: number;
  player: number;
}

/** Alte, abgetragene Gebirge als Ellipsen in Grad: aus der Nähe runde Höhen statt schroffer Schneegipfel (Appalachen, kalifornische Küste, Ostaustralien, Ural, Südostbrasilien, Guayana, Indien, Drakensberge, Kongobecken, Südchina, Sambia, Mandschurei, Stanowoi, Sichote-Alin, Indochina). */
const WORN = [[-76.5, 41, 15, 11], [-86, 35, 8, 6], [-123, 37.5, 3, 6], [148, -26, 9, 16], [61, 60, 8, 11], [-48, -25.5, 10, 8], [-63, 5.5, 7, 5], [78, 16.5, 9, 11], [28, -27.5, 6, 8], [12.5, -3.5, 5, 7], [113, 27, 7, 7], [29.5, -14, 5, 5], [124, 49, 9, 8], [126, 56, 13, 4], [136, 47, 7, 7], [105, 16, 7, 8]];

export const vertex = `#version 300 es
in vec2 aPosition; in vec2 aUV; out vec2 vUV;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(){ gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); vUV = aUV; }`;

const fragment = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
const vec4 OLD[${WORN.length}] = vec4[${WORN.length}](${WORN.map((e) => `vec4(${e.map((v) => v.toFixed(1)).join(', ')})`).join(', ')});
in vec2 vUV; out vec4 outColor;
uniform sampler2D uCells, uPalette, uWar, uLand, uCover, uNoise;
uniform vec2 uSize; uniform float uTime, uTerrain, uFronts, uPlayer, uSelected, uSimple, uSeason, uSpring, uNight;

const float NIGHT = 250.0; // auch in lakes.ts; Sekunden je Umlauf; 9000 muss ein Vielfaches sein, dann springt die Nacht nie
const ivec2 ORDER[25] = ivec2[25](
  ivec2(0,0), ivec2(1,0), ivec2(-1,0), ivec2(0,1), ivec2(0,-1), ivec2(1,1), ivec2(-1,1), ivec2(1,-1), ivec2(-1,-1),
  ivec2(2,0), ivec2(-2,0), ivec2(0,2), ivec2(0,-2), ivec2(2,1), ivec2(2,-1), ivec2(-2,1), ivec2(-2,-1), ivec2(1,2), ivec2(-1,2), ivec2(1,-2), ivec2(-1,-2),
  ivec2(2,2), ivec2(-2,2), ivec2(2,-2), ivec2(-2,-2));

ivec4 cellAt(ivec2 c){
  ivec2 s = ivec2(uSize);
  c.x = (c.x + s.x) % s.x; c.y = clamp(c.y, 0, s.y - 1);
  return ivec4(texelFetch(uCells, c, 0) * 255.0 + 0.5);
}
vec3 pal(int id, int row){ return texelFetch(uPalette, ivec2(id, row), 0).rgb; }
float war(int a, int b){ return a < 254 && b < 254 ? texelFetch(uWar, ivec2(a, b), 0).r : 0.0; }
float line(float d, float w){ return 1.0 - smoothstep(w - 0.6, w + 0.6, d); } // d und w in Bildpunkten

void main(){
  vec2 p = vUV * uSize;
  float SIGMA = uSimple > 0.5 ? 0.6 : 0.78; int count = uSimple > 0.5 ? 9 : 25; // einfach: nur die 3 × 3 Zellen ringsum
  float px = 1.0 / max(length(dFdx(p)), 1e-5); // Bildpunkte je Zelle
  vec4 n1 = texture(uNoise, p / 37.5), n2 = texture(uNoise, p / 9.375 + 0.37), n3 = texture(uNoise, p / 150.0);
  // Leicht verzerrte Abtastung: bricht die Treppen des Rasters, ohne eine Zelle zu verschieben
  vec2 q = p + (vec2(n1.a, n2.a) - 0.5) * 0.7 + (vec2(n2.b, n2.a) - 0.5) * 0.35;
  ivec2 c = ivec2(floor(q));
  ivec4 here = cellAt(c);
  int a = here.r, b = here.r, stripe = here.g;
  float dist = 9.0; // Abstand zur Grenze in Zellen
  if ((here.b & 8) == 0) {
    ivec4 ids = ivec4(-1); vec4 w = vec4(0.0); int used = 0;
    float total = 0.0;
    float g[25]; ivec4 cs[25];
    for (int i = 0; i < count; i++) {
      ivec2 o = c + ORDER[i];
      ivec4 t = i == 0 ? here : cellAt(o);
      vec2 d = vec2(o) + 0.5 - q;
      float boost = float((t.b >> 4) & 3);
      float k = exp(-dot(d, d) / (2.0 * SIGMA * SIGMA)) * (boost > 2.5 ? 4.8 : 1.0 + boost * 0.85);
      g[i] = k; cs[i] = t;
      bvec4 same = equal(ids, ivec4(t.r));
      if (any(same)) w += vec4(same) * k;
      else if (used < 4) { ids[used] = t.r; w[used] = k; used++; }
    }
    int best = 0, second = -1;
    for (int i = 1; i < 4; i++) if (w[i] > w[best]) best = i;
    for (int i = 0; i < 4; i++) if (i != best && ids[i] >= 0 && (second < 0 || w[i] > w[second])) second = i;
    a = ids[best];
    if (second >= 0) {
      b = ids[second];
      float e = (w[best] - w[second]) / (w[best] + w[second]);
      dist = SIGMA * 1.2533 * e * (1.0 + 0.55 * e * e);
    }
    float sw = 0.0, top = 0.0; stripe = 0;
    for (int i = 0; i < count; i++) if (cs[i].r == a && cs[i].g > 0) { sw += g[i]; if (g[i] > top) { top = g[i]; stripe = cs[i].g; } }
    if (sw < w[best] * 0.5) stripe = 0;
  }
  // Wo der Abstand über eine ganze Zelle fast null bleibt (Gleichstand zweier Länder), gäbe es statt einer Linie einen schwarzen Fleck.
  // Mit Vorzeichen läuft der Abstand glatt über die Grenze, seine Steigung unterscheidet Linie und Fleck.
  float side = a < b ? dist : -dist, crisp = mix(0.12, 1.0, smoothstep(0.12, 0.45, length(vec2(dFdx(side), dFdy(side))) * px));
  float dpx = dist * px, seam = 1.0 - smoothstep(0.60, 0.97, dist / (SIGMA * 1.9426)); // läuft vor dem Ende der Abstandsmessung aus, sonst entstehen eckige Kanten
  vec4 land = texture(uLand, vUV), cover = texture(uCover, vUV);
  float zoomIn = smoothstep(2.0, 9.0, px);
  bool isLand = a != 255;
  vec3 col;
  // Jahreszeiten: lat in Grad, winter 1 im tiefsten Winter der jeweiligen Halbkugel, −1 im Hochsommer
  float lat = 90.0 - vUV.y * uSize.y / 2.5, winter = lat > 0.0 ? uSeason : -uSeason;
  float meridian = abs(p.x - uSize.x * 0.5) * px;
  if (!isLand) {
    // Meer: Tiefenstufen wie auf einer Seekarte
    float depth = land.g * 48.0; // Abstand zur Küste in Zellen
    if (uSimple < 0.5) { // weiter draußen über mehr Zellen gemittelt und verzogen, sonst zeigen die Stufen das Raster und gerade Strecken
      vec2 far = vec2(0.8, 0.45) * clamp(depth * 0.32, 0.0, 2.6) / uSize, bent = vUV + (vec2(n1.a, n2.a) - 0.5) * clamp(depth * 0.45, 0.0, 3.0) / uSize;
      depth = (texture(uLand, bent + far).g + texture(uLand, bent - far).g + texture(uLand, bent + vec2(-far.y, far.x) * vec2(1.0, uSize.x / uSize.y)).g + texture(uLand, bent + vec2(far.y, -far.x) * vec2(1.0, uSize.x / uSize.y)).g) * 12.0;
      depth += (n2.a - 0.5) * clamp(depth * 0.22, 0.0, 1.6) + (n2.b - 0.5) * 0.5 * zoomIn;
    }
    depth += (n1.b - 0.5) * 2.2;
    float step1 = smoothstep(1.7, 2.3, depth), step2 = smoothstep(4.8, 5.6, depth), step3 = smoothstep(11.0, 12.4, depth);
    vec3 shelf = vec3(0.176, 0.361, 0.443), shallow = vec3(0.125, 0.278, 0.365), mid = vec3(0.094, 0.216, 0.302), deep = vec3(0.071, 0.169, 0.251);
    // Warme Meere schimmern im Flachen türkis, kalte bleiben graublau
    float warm = 1.0 - smoothstep(18.0, 40.0, abs(lat));
    shelf = mix(shelf, vec3(0.160, 0.440, 0.470), warm * 0.8); shallow = mix(shallow, vec3(0.110, 0.312, 0.385), warm * 0.7);
    col = mix(mix(mix(shelf, shallow, step1), mid, step2), deep, step3);
    col = mix(mix(col, mid, 0.45), col, smoothstep(1.4, 5.0, px)); // aus der Ferne ruhiger
    col *= 0.95 + 0.1 * n3.b;
    // Packeis: im Winter weiter vom Pol weg und zuerst in flachen Küstengewässern, am Rand zu Schollen zerbrochen
    float edge = abs(lat) - mix(84.0, 76.5, smoothstep(-0.6, 0.9, winter)) + 9.0 * exp(-depth * 0.32) * smoothstep(-0.2, 1.0, winter) + (n3.b - 0.5) * 6.0;
    float ice = smoothstep(-0.8, 0.8, edge + (n1.b - 0.5) * 4.0 + (n2.b - 0.5) * 6.0 * zoomIn);
    float crack = smoothstep(0.035, 0.0, abs(n2.a - 0.5)) * smoothstep(9.0, 20.0, px);
    col = mix(col, vec3(0.66, 0.76, 0.81) * (0.94 + 0.12 * n1.a), ice * (0.62 - 0.30 * crack));
    // Aus der Nähe: Dünung und Lichtflecken, die sehr langsam ziehen; unter Eis ist das Meer still
    float swell = zoomIn * (1.0 - uSimple) * (1.0 - ice);
    if (swell > 0.0) {
      vec2 drift = vec2(uTime * 0.0035, uTime * 0.0016);
      vec4 s1 = texture(uNoise, p * vec2(0.09, 0.26) + drift), s2 = texture(uNoise, p * vec2(0.21, 0.55) - drift.yx * 1.7);
      float crest = (s1.r - 0.5) * 0.6 + (s2.r - 0.5) * 0.4;
      col *= 1.0 + swell * crest * 0.30;
      col = mix(col, vec3(0.62, 0.79, 0.83), swell * 0.10 * smoothstep(0.62, 0.86, s1.a * 0.5 + s2.a * 0.5));
    }
    // Gradnetz alle 15 Grad
    vec2 grid = abs(fract(p / 37.5 + 0.5) - 0.5) * 37.5 * px;
    col = mix(col, vec3(0.62, 0.76, 0.82), 0.10 * max(line(grid.x, 0.5), line(grid.y, 0.5)));
    // Brandungssaum
    col = mix(col, vec3(0.55, 0.74, 0.78), 0.30 * exp(-dist * 3.2) * step(dist, 8.0));
    // Aus der Nähe rollen Wellenkämme auf den Strand zu, davor schimmert das flache Wasser türkis
    float surf = swell * step(dist, 8.0) * smoothstep(12.0, 26.0, px);
    if (surf > 0.0) {
      col = mix(col, vec3(0.30, 0.56, 0.58), surf * 0.42 * exp(-dist * 1.5) * seam * (1.0 - smoothstep(48.0, 66.0, abs(lat))));
      // Korallenriffe in den Tropen: helle, verästelte Bänke im flachen Wasser
      float coral = surf * (1.0 - smoothstep(19.0, 27.0, abs(lat))) * smoothstep(0.35, 0.8, dist) * (1.0 - smoothstep(1.3, 2.2, dist)) * (1.0 - smoothstep(1.9, 2.8, depth)) * smoothstep(0.46, 0.60, n1.a);
      col = mix(col, vec3(0.42, 0.72, 0.68), coral * 0.55 * smoothstep(0.10, 0.02, abs(n2.a - 0.5)));
      col = mix(col, vec3(0.70, 0.78, 0.62), coral * 0.45 * smoothstep(0.60, 0.70, n2.b));
      float wob = (n1.b - 0.5) * 1.3 + (n2.a - 0.5) * 0.5, wave = fract(dist * 1.25 + wob + uTime * 0.055), age = 1.0 - smoothstep(0.15, 1.7, dist);
      float comb = smoothstep(0.0, 0.05, wave) * (1.0 - smoothstep(0.05, 0.30, wave)), gap = smoothstep(0.40, 0.60, texture(uNoise, p / 7.0 + vec2(uTime * 0.004, 0.3)).r + (n2.b - 0.5) * 0.4);
      col = mix(col, vec3(0.86, 0.93, 0.93), surf * 0.55 * age * comb * gap);
      col = mix(col, vec3(0.90, 0.95, 0.94), surf * 0.5 * exp(-max(0.0, dist - 0.05 - 0.05 * sin(uTime * 0.5 + wob * 9.0)) * 13.0));
    }
  } else {
    vec3 base = a == 254 ? vec3(0.80, 0.835, 0.85) : pal(a, 0);
    float mount = land.r, dry = land.b, wood = land.a, cold = smoothstep(0.22, 0.78, cover.r + ((n3.b - 0.5) * 0.9 + (n1.a - 0.5) * 0.45) * smoothstep(0.0, 0.3, cover.r) * (1.0 - smoothstep(0.7, 1.0, cover.r))), arid = cover.g; // ausgefranster Rand der Tundra
    // Flussoasen: südlich von 56 Grad steht in cover.b das bewässerte Ufer in der Wüste, nördlich das Inlandeis. Die Geländekarte zeigt weiter die Regeln
    float inland = abs(lat) > 56.0 ? cover.b : 0.0, lush = abs(lat) > 56.0 || uTerrain > 0.5 ? 0.0 : smoothstep(0.30, 0.62, cover.b + (n2.a - 0.5) * 0.30);
    dry *= 1.0 - lush; arid *= 1.0 - lush;
    // Nadelwald des Nordens, nur Farbe: ab etwa 57 Grad statt der Felder, zur Tundra hin lichter
    float taiga = uTerrain > 0.5 ? 0.0 : smoothstep(55.0, 60.0, abs(lat) + (n3.b - 0.5) * 6.0) * (1.0 - smoothstep(66.0, 71.0, abs(lat))) * (1.0 - cold) * (1.0 - dry);
    wood = max(wood, taiga * (0.30 + 0.55 * smoothstep(0.35, 0.65, n3.a)));
    vec2 slope = (n1.rg - 0.5) * 1.5 + (n2.rg - 0.5) * (0.55 + 0.5 * zoomIn);
    float relief = dot(slope, vec2(-0.72, -0.72));
    float hill = relief * (0.10 + 1.25 * mount) + (texture(uLand, vUV + vec2(1.2) / uSize).r - mount) * 0.35;
    float worn = 0.0; // 1 in alten, abgetragenen Gebirgen
    if (mount > 0.05 && (uTerrain > 0.5 || (uFronts > 0.5 && uSimple < 0.5))) {
      for (int i = 0; i < ${WORN.length}; i++) worn = max(worn, 1.0 - length((vec2(vUV.x * 360.0 - 180.0, lat) - OLD[i].xy) / OLD[i].zw));
      worn = smoothstep(0.0, 0.25, worn);
    }
    if (uTerrain > 0.5) {
      vec3 plain = mix(vec3(0.43, 0.55, 0.35), vec3(0.53, 0.60, 0.40), n3.b);
      col = mix(plain, vec3(0.82, 0.71, 0.49), dry);
      col = mix(col, vec3(0.20, 0.41, 0.27), wood);
      col = mix(col, vec3(0.72, 0.78, 0.79), cold);
      float peak = smoothstep(0.35, 0.8, mount) * (1.0 - worn);
      col = mix(col, mix(vec3(0.49, 0.44, 0.40), vec3(0.47, 0.47, 0.36), worn), smoothstep(0.40, 0.72, mount) * 0.85); // niedrige Höhen grünlicher; Zierhügel (RIDGES) bleiben Flachland
      col = mix(col, vec3(0.90, 0.91, 0.92), peak * smoothstep(0.72, 0.95, n1.b) * 0.8);
      if (a == 254) col = mix(col, vec3(0.88, 0.91, 0.93), 0.8);
    } else {
      float grey = dot(base, vec3(0.30, 0.59, 0.11));
      col = mix(vec3(grey), base, 1.08) * 0.90;
      col = mix(col, col * vec3(1.10, 1.05, 0.90), dry * 0.6);
      col = mix(col, col * vec3(0.80, 0.90, 0.82), wood * 0.5);
      col = mix(col, mix(col, vec3(0.86, 0.90, 0.92), 0.22), cold);
      col *= 1.0 - 0.12 * mount;
    }
    // Landschaft als Hauch über der Landesfarbe, damit auch die Übersicht Wüste, Urwald und Nordwald erkennen lässt
    if (uFronts > 0.5 && uTerrain < 0.5 && uSimple < 0.5) {
      float sandy = max(dry, arid), leafs = smoothstep(0.05, 0.95, wood + (n2.a - 0.5) * 0.6 * zoomIn + (n1.a - 0.5) * 0.45) * smoothstep(0.05, 0.3, wood);
      col *= mix(vec3(1.0), vec3(1.08, 1.03, 0.91), sandy * (0.45 + 0.40 * n1.b));
      col = mix(col, vec3(0.86, 0.72, 0.50) * (0.62 + 0.5 * dot(col, vec3(0.3, 0.6, 0.1))), sandy * (0.16 + 0.24 * n1.b)); // Wüste schimmert sandig durch die Landesfarbe
      col *= mix(vec3(1.0), vec3(0.72, 0.86, 0.72), leafs * (0.72 - 0.47 * smoothstep(9.0, 22.0, px))); // aus der Nähe stehen dort einzelne Bäume
    }
    col = mix(col, vec3(0.88, 0.92, 0.945) * (0.96 + 0.08 * n1.b), inland * (uFronts > 0.5 || uTerrain > 0.5 ? 0.62 : 0.0)); // Inlandeis
    // Aus der Nähe: Schneewehen auf Grönland und der Antarktis
    float ice = (a == 254 ? 1.0 : inland) * (uFronts + uTerrain > 0.5 ? 1.0 : 0.0) * (1.0 - uSimple) * smoothstep(11.0, 24.0, px);
    if (ice > 0.02) {
      float w0 = dot(p, vec2(0.42, 0.91)) * 1.1 + (n1.a - 0.5) * 3.0 + (n2.b - 0.5) * 0.7, wave = fract(w0);
      col *= 1.0 + ice * 0.07 * smoothstep(0.35, 0.65, n3.b) * (smoothstep(0.0, 0.75, wave) - 1.6 * smoothstep(0.75, 0.84, wave) * (1.0 - smoothstep(0.88, 1.0, wave)));
    }
    // Im Winter der jeweiligen Halbkugel wandert die Schneegrenze zum Äquator, in den Bergen zuerst
    float snowline = mix(82.0, 47.0, smoothstep(-0.35, 1.0, winter));
    float snow = smoothstep(-5.0, 9.0, abs(lat) + mount * (17.0 - 11.0 * worn) + (n2.a - 0.5) * 9.0 * zoomIn + (n3.b - 0.5) * 8.0 - dry * 6.0 - snowline) * (1.0 - cold * 0.6) * (a == 254 ? 0.0 : 1.0);
    // Aus der Nähe liegt er in Flecken: Wehen fast weiß, dazwischen scheint die Landesfarbe durch. Am Grenzsaum bleibt mehr Farbe stehen
    float closeUp = smoothstep(11.0, 26.0, px) * (1.0 - uSimple), drift = smoothstep(0.36, 0.62, n1.a * 0.45 + n2.b * 0.35 + n3.b * 0.20);
    float lies = mix(0.25 + 0.22 * mix(0.35, smoothstep(0.55, 0.8, n1.b), zoomIn), 0.34 + 0.40 * drift, closeUp) * (1.0 - 0.35 * closeUp * exp(-max(dist, 0.0) * 0.9) * seam);
    col = mix(col, vec3(0.90, 0.925, 0.95), snow * (uTerrain > 0.5 ? 0.72 : uFronts > 0.5 ? lies : 0.0));
    // Hochebenen von Tibet und Bolivien: zu hoch für Äcker und Wald, dort wächst nur kurzes, strohfarbenes Gras
    float lonP = vUV.x * 360.0 - 180.0, plateau = 0.0;
    if (uFronts + uTerrain > 0.5) {
      float fray = (n1.a - 0.5) * 0.5 + (n2.a - 0.5) * 0.2;
      plateau = 1.0 - smoothstep(0.85, 1.1, min(length(vec2((lonP - 88.5) / 12.5, (lat - 33.6) / 4.8)), length(vec2((lonP + 67.8) / 2.6, (lat + 18.5) / 5.0))) + fray);
      float bareness = plateau * (1.0 - smoothstep(0.2, 0.6, mount)) * (1.0 - uSimple);
      if (uTerrain > 0.5) col = mix(col, vec3(0.64, 0.60, 0.44) * (0.94 + 0.12 * n2.b), 0.75 * bareness);
      else col *= mix(vec3(1.0), mix(vec3(1.05, 1.0, 0.86), vec3(0.95, 0.93, 0.84), smoothstep(0.4, 0.6, n2.b)), 0.8 * bareness);
    }
    // Aus der Nähe: Felder und Wäldchen
    // Gebirge aus der Nähe: einzelne Gipfel mit heller und dunkler Flanke, der Grat dazwischen gezackt. Aus der Ferne trägt das weiche Relief allein
    float alps = (uFronts > 0.5 || uTerrain > 0.5 ? 1.0 : 0.0) * smoothstep(17.0, 34.0, px) * (1.0 - uSimple) * (a == 254 ? 0.0 : 1.0) * smoothstep(0.34, 0.62, mount + (n1.a - 0.5) * 0.25);
    if (alps > 0.0) {
      alps *= 1.0 - 0.8 * worn;
      vec2 m0 = p / 1.55 + (n2.ab - 0.5) * 0.55 + (n1.ab - 0.5) * 0.8, mi = floor(m0);
      float top = -9.0, face = 0.0, cap = 0.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = mi + vec2(i, j);
        vec3 r = fract(sin(vec3(dot(g, vec2(12.99, 78.23)), dot(g, vec2(39.35, 11.14)), dot(g, vec2(73.16, 52.24)))) * 43758.55);
        vec2 v = m0 - g - 0.5 - (r.xy - 0.5) * 0.7; float len = length(v), size = 0.62 + 0.38 * r.z;
        float ang = atan(v.y, v.x) + r.x * 6.28, fold = sin(ang * 3.0) + 0.6 * sin(ang * 7.0 + r.y * 6.28); // Rippen laufen vom Gipfel talwärts
        float high = size - len * (0.95 + 0.10 * fold);
        if (high > top) {
          float bend = (cos(ang * 3.0) * 3.0 + 4.2 * cos(ang * 7.0 + r.y * 6.28)) * 0.10; // Steigung der Rippen dreht das Licht
          vec2 dir = v / max(len, 1e-4), out0 = normalize(dir + vec2(-dir.y, dir.x) * bend);
          top = high; face = dot(out0, vec2(-0.707, -0.707)); cap = high / size - 0.05 * fold;
        }
      }
      float flank = smoothstep(-0.30, 0.30, face), rise = smoothstep(-0.05, 0.35, top);
      col *= mix(1.0, mix(0.70, 1.13, flank) * mix(0.90, 1.0, rise), alps * (0.45 + 0.55 * rise));
      float white = alps * (1.0 - worn) * (1.0 - smoothstep(0.2, 0.6, arid)) * smoothstep(0.71, 0.77, cap + 0.12 * snow + 0.22 * (mount - 0.75));
      col = mix(col, mix(vec3(0.66, 0.73, 0.83), vec3(0.96, 0.97, 0.98), flank), white * 0.85);
      hill *= 1.0 - 0.75 * alps - 0.35 * worn;
    }
    // In den Ansichten für Beziehungen, Stabilität und so weiter zählt die Farbe, dort bleibt das Land glatt
    float near = (uFronts > 0.5 || uTerrain > 0.5 ? 1.0 : 0.0) * smoothstep(13.0, 30.0, px) * (1.0 - uSimple) * (1.0 - cold) * (1.0 - 0.6 * snow) * (a == 254 ? 0.0 : 1.0);
    if (near > 0.0) {
      lush *= 1.0 - plateau;
      float bare = lat > 59.0 && lonP > -74.0 && lonP < -11.0 ? 1.0 : 0.0; // Grönland und Island haben weder Wald noch Äcker
      float open = (1.0 - plateau) * (1.0 - bare) * near * (1.0 - smoothstep(0.1, 0.45, mount)) * (1.0 - 0.85 * max(dry, arid)) * (1.0 - 0.8 * wood);
      col *= mix(vec3(1.0), vec3(0.84, 1.03, 0.78), lush * near * 0.8);
      float patch0 = open * (1.0 - taiga) * max(smoothstep(0.42, 0.68, n1.a + (n2.a - 0.5) * 0.45 + (n3.a - 0.5) * 0.35), lush); // Ackerland liegt in zusammenhängenden Flächen
      if (patch0 > 0.0) {
        // Fluren: unregelmäßige Gewanne, jedes in eigener Richtung in schmale Äcker geteilt, dazwischen Hecken und Wege
        vec2 f = p * 1.25 + (n2.ab - 0.5) * 0.22, fi = floor(f), best = vec2(0.0), at0 = vec2(0.0);
        float d1 = 9.0, d2 = 9.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 g = fi + vec2(i, j), c0 = g + 0.15 + 0.7 * fract(sin(vec2(dot(g, vec2(12.99, 78.23)), dot(g, vec2(39.35, 11.14)))) * 43758.55);
          float dd = distance(f, c0);
          if (dd < d1) { d2 = d1; d1 = dd; best = g; at0 = c0; } else d2 = min(d2, dd);
        }
        float h = fract(sin(dot(best, vec2(27.17, 61.71))) * 43758.55), turn0 = h * 3.1416, strip = dot(f - at0, vec2(cos(turn0), sin(turn0))) * (3.0 + 2.5 * fract(h * 7.3)), k = floor(strip);
        float crop = fract(sin(dot(best, vec2(5.3, 9.1)) + k * 17.7) * 43758.55), warm = lat > 0.0 ? uSpring : -uSpring;
        // Saat grün, reifes Korn golden, Brache braun; im Frühjahr mehr Grün, im Herbst mehr Braun
        vec3 tint = crop < 0.36 + 0.18 * warm ? vec3(0.90, 1.05, 0.84) : crop < 0.74 ? vec3(1.09, 1.045, 0.88) : vec3(0.90, 0.86, 0.82);
        float edge = 1.0 - smoothstep(0.03, 0.09, d2 - d1), furrow = 1.0 - smoothstep(0.03, 0.10, min(fract(strip), 1.0 - fract(strip)));
        col *= mix(vec3(1.0), tint, patch0 * (0.75 - 0.45 * snow));
        col *= 1.0 - patch0 * max(edge * 0.20, furrow * 0.07);
      }
      // Wüste: Dünenkämme quer zum Wind, eine Seite hell, die andere im Schatten
      float sand = near * smoothstep(0.55, 0.95, max(dry, arid)) * (1.0 - smoothstep(0.15, 0.5, mount));
      if (sand > 0.0) {
        float w1 = dot(p, vec2(0.86, 0.52)) * 1.5 + (n1.a - 0.5) * 2.6 + (n2.b - 0.5) * 0.5, ridge = fract(w1);
        col *= 1.0 + sand * (0.15 + 0.75 * smoothstep(0.3, 0.62, n3.b)) * (0.11 * smoothstep(0.0, 0.72, ridge) - 0.17 * smoothstep(0.72, 0.8, ridge) * (1.0 - smoothstep(0.86, 1.0, ridge)) - 0.03);
      }
      // Hochgebirge: Firn auf den höchsten Kämmen
      float firn = (1.0 - worn) * near * smoothstep(0.7, 0.95, mount) * smoothstep(0.56, 0.68, n1.b * 0.45 + n2.a * 0.4 + n2.b * 0.15);
      col = mix(col, vec3(0.93, 0.95, 0.97), firn * 0.5 * (1.0 - smoothstep(0.2, 0.6, arid))); // Berge in der Wüste bleiben kahl
      vec4 n4 = texture(uNoise, p / 2.6 + 0.21);
      // Laub: Herbst färbt die gemäßigten Breiten, Frühling macht sie heller; Tropen und hoher Norden bleiben gleich
      float leafy = smoothstep(31.0, 39.0, abs(lat)) * (1.0 - 0.75 * smoothstep(58.0, 66.0, abs(lat))) * (1.0 - snow), turn = lat > 0.0 ? uSpring : -uSpring;
      float autumn = leafy * smoothstep(0.35, 0.9, -turn), spring = leafy * smoothstep(0.35, 0.9, turn);
      float trees = (1.0 - plateau) * (1.0 - bare) * smoothstep(0.62 - 0.30 * wood - 0.12 * worn, 0.78 - 0.30 * wood - 0.12 * worn, n1.a * 0.35 + n2.a * 0.45 + n4.a * 0.32) * (1.0 - max(dry, arid * 0.96)) * near * (1.0 - 0.8 * (1.0 - 0.8 * worn) * smoothstep(0.45, 0.85, mount));
      col = mix(col, mix(col * vec3(0.72, 0.82, 0.70), mix(vec3(0.20, 0.33, 0.22), vec3(0.62, 0.36, 0.14), autumn), 0.28 + 0.30 * autumn) * (1.0 - (n4.r + n4.g - 1.0) * 0.8), trees * 0.45);
      // Einzelne Baumkronen: zwei versetzte Raster, Licht von links oben, Schatten nach rechts unten
      float crowns = smoothstep(18.0, 34.0, px) * (1.0 - 0.3 * snow);
      if (crowns > 0.0 && trees > 0.02) for (int k = 0; k < 2; k++) {
        vec2 g2 = (k == 0 ? mat2(0.80, 0.60, -0.60, 0.80) : mat2(0.45, -0.89, 0.89, 0.45)) * p * (k == 0 ? 4.6 : 5.7), gi = floor(g2);
        vec3 r = fract(sin(vec3(dot(gi, vec2(12.99, 78.23)), dot(gi, vec2(39.35, 11.14)), dot(gi, vec2(73.16, 52.24))) + float(k)) * 43758.55);
        float full = min(trees, 0.74);
        if (r.z > full) continue;
        vec2 v = fract(g2) - 0.5 - (r.xy - 0.5) * 0.42; float rad = (0.19 + 0.12 * fract(r.z * 37.0)) * smoothstep(0.0, 0.14, full - r.z) + 0.01, soft = (k == 0 ? 4.6 : 5.7) / px;
        vec2 sun = (k == 0 ? mat2(0.80, 0.60, -0.60, 0.80) : mat2(0.45, -0.89, 0.89, 0.45)) * vec2(-0.7, -0.7);
        col *= 1.0 - 0.32 * crowns * smoothstep(rad + soft, rad - soft, length(v + sun * 0.13));
        float lit = dot(v / rad, sun);
        float hue = fract(r.z * 91.0 + r.x);
        vec3 leaf = mix(vec3(0.13, 0.25, 0.16), vec3(0.20, 0.36, 0.15), spring * 0.8);
        leaf = mix(leaf, hue < 0.4 ? vec3(0.62, 0.32, 0.09) : hue < 0.7 ? vec3(0.66, 0.47, 0.13) : vec3(0.48, 0.17, 0.09), autumn * step(0.18, r.y)); // ein Teil bleibt grün
        float ang = atan(v.y, v.x) + r.x * 6.28;
        if (taiga + mount * 0.8 > 0.35 + 0.5 * r.y) { rad *= 0.86 + 0.20 * cos(ang * 7.0); leaf = vec3(0.09, 0.21, 0.17); lit = lit * 0.6 + 0.5 - length(v) / rad * 0.7; } // Nadelbaum: dunkel und leicht gezackt
        else if (max(lush, 1.0 - smoothstep(20.0, 27.0, abs(lat))) * step(0.72 - 0.6 * lush, hue) > 0.5) { rad *= 0.62 + 0.62 * abs(cos(ang * 2.5)); leaf = vec3(0.24, 0.42, 0.16); } // Palme: fünf Wedel
        vec3 crown = leaf * (1.0 + 0.45 * lit + 0.25 * (r.y - 0.5)) + col * 0.30 * (1.0 - 0.7 * snow);
        crown = mix(crown, vec3(0.93, 0.95, 0.97), snow * 0.85 * smoothstep(-0.05, 0.55, lit + (r.x - 0.5) * 0.4)); // Schnee auf der Lichtseite der Kronen
        col = mix(col, crown, crowns * 0.88 * smoothstep(rad + soft, rad - soft, length(v)));
      }
      // Vororte: kleine Dächer rund um die Städte, zum Rand hin lichter
      float sprawl = smoothstep(24.0, 40.0, px) * smoothstep(0.04, 0.42, cover.a + (n2.b - 0.5) * 0.12);
      if (sprawl > 0.0) {
        vec2 ha = p * 5.6 + (n1.ab - 0.5) * 1.6, hi = floor(ha);
        vec3 r = fract(sin(vec3(dot(hi, vec2(12.99, 78.23)), dot(hi, vec2(39.35, 11.14)), dot(hi, vec2(73.16, 52.24)))) * 43758.55);
        vec2 v = fract(ha) - 0.5 - (r.xy - 0.5) * 0.22, box = r.x < 0.5 ? vec2(0.30, 0.20) : vec2(0.21, 0.28);
        float soft = 5.6 / px, on = step(r.z, sprawl * sprawl * 0.65 + sprawl * 0.25) * smoothstep(24.0, 40.0, px);
        col = mix(col, col * vec3(0.90, 0.89, 0.88), sprawl * 0.5);
        vec2 q = abs(v - vec2(0.07)) - box, w = abs(v) - box;
        col *= 1.0 - 0.34 * on * smoothstep(soft, -soft, max(q.x, q.y));
        float side = r.x < 0.5 ? v.y : v.x; // zwei Dachflächen, die dem Licht zugewandte heller
        vec3 roof = r.y < 0.42 ? vec3(0.60, 0.36, 0.28) : r.y < 0.8 ? vec3(0.50, 0.49, 0.50) : vec3(0.76, 0.69, 0.58);
        roof = mix(roof, vec3(0.92, 0.94, 0.96), snow * 0.75) * (side < 0.0 ? 1.10 : 0.82);
        col = mix(col, roof, on * 0.9 * smoothstep(soft, -soft, max(w.x, w.y)));
      }
    }
    // Strand am Meer: in warmen und gemäßigten Breiten Sand, vor Gebirge und im Norden Fels
    if (b == 255 && a != 254 && near > 0.0) {
      float width = 0.06 + 0.19 * smoothstep(0.35, 0.65, n1.b) + 0.06 * (n2.a - 0.5), sandy = (1.0 - smoothstep(44.0, 58.0, abs(lat))) * (1.0 - smoothstep(0.15, 0.45, mount));
      float shore = near * (((here.b >> 4) & 3) == 0 ? 1.0 : 0.3) * (1.0 - smoothstep(width * 0.55, width, dist)); // kleine Inseln behalten ihre Landesfarbe
      col = mix(col, mix(vec3(0.47, 0.46, 0.45), vec3(0.93, 0.85, 0.66), sandy) * (0.94 + 0.12 * n2.b), shore * mix(0.30, 0.72, sandy) * (1.0 - 0.6 * snow));
    }
    // Antarktis: Windgangeln, blaues Gletschereis und Spalten, damit das Eis nicht leer wirkt
    float shelf = (a == 254 ? 1.0 : 0.0) * smoothstep(2.5, 9.0, px) * (1.0 - uSimple);
    if (shelf > 0.0) {
      vec4 q1 = texture(uNoise, p / vec2(190.0, 42.0)), q2 = texture(uNoise, p / vec2(26.0, 5.5) + 0.37);
      col = mix(col, vec3(0.52, 0.70, 0.82), shelf * 0.60 * smoothstep(0.52, 0.80, q1.b * 0.6 + n3.a * 0.4));
      col *= 1.0 + shelf * ((q2.b - 0.5) * 0.17 + (n3.b - 0.5) * 0.16);
      float ice = smoothstep(0.50, 0.66, n3.a), rift = abs(texture(uNoise, p / vec2(64.0, 30.0) + 0.61).a - 0.5);
      col = mix(col, vec3(0.20, 0.40, 0.56), shelf * ice * 0.75 * (1.0 - smoothstep(0.0, 0.012, rift)));
      col = mix(col, vec3(0.36, 0.60, 0.76), shelf * 0.45 * exp(-max(dist, 0.0) * 0.8) * seam); // Eiskante am Meer
    }
    if (stripe > 0 && uFronts > 0.5) {
      // Besetztes oder unruhiges Land: Schraffur in der Farbe des alten Besitzers
      // Aus der Nähe doppelt und vierfach so feine Streifen, sonst werden sie zu breiten Balken
      float fine = clamp(log2(px / 11.0), 0.0, 2.0), step0 = floor(fine), m = 0.0;
      for (int k = 0; k < 2; k++) {
        float pitch = 2.2 / exp2(step0 + float(k)), s = abs(fract((p.x + p.y) / pitch) - 0.5) * pitch * 0.7071;
        m += clamp((s - 0.1636 * pitch) * px + 0.5, 0.0, 1.0) * (k == 0 ? 1.0 - smoothstep(0.35, 0.65, fine - step0) : smoothstep(0.35, 0.65, fine - step0));
      }
      col = mix(col, pal(stripe - 1, 0) * 0.86, m * mix(1.0, 0.8, min(fine, 1.0)));
    }
    col *= 1.0 + hill * 0.95;
    col *= 0.975 + 0.05 * n2.b * zoomIn + 0.025 * (1.0 - zoomIn);
    // Farbsaum innen an der Grenze, wie in gedruckten Atlanten
    float band = exp(-max(dist, 0.0) * 2.0) * seam;
    if (uTerrain < 0.5) col = mix(col, col * mix(vec3(0.72), base, 0.35), band * 0.75 * smoothstep(1.2, 4.0, px));
    if (a < 254 && float(a) == uSelected) col = col * 1.10 + 0.07;
    // Grenz- und Küstenlinien
    if (b != a) {
      vec3 ink = vec3(0.045, 0.085, 0.13);
      float wide = clamp(px * 0.11, 0.55, 1.5);
      if (b == 255) col = mix(col, ink, 0.55 * crisp * line(dpx, wide * 0.8));
      else col = mix(col, ink, 0.78 * crisp * line(dpx, wide));
    }
  }
  // Die Nacht zieht langsam um die Erde: etwas dunkler, dafür leuchten die Städte. Nur politische Karte, nur aus der Ferne,
  // nicht bei reduzierter Bewegung (uTime steht dann auf 0).
  float far = (1.0 - uSimple) * uFronts * uNight * step(0.001, uTime) * (1.0 - smoothstep(9.0, 20.0, px));
  if (far > 0.0) {
    float la = radians(lat), tilt = -0.409 * uSeason, hour = (vUV.x + uTime / NIGHT) * 6.2831853; // tilt: Neigung der Sonne zur Jahreszeit
    float sun = sin(la) * sin(tilt) + cos(la) * cos(tilt) * cos(hour);
    float dark = far * smoothstep(-0.08, -0.50, sun);
    col *= mix(vec3(1.0), isLand ? vec3(0.67, 0.71, 0.82) : vec3(0.68, 0.73, 0.84), dark);
    if (isLand) {
      float lamp = cover.a * (0.72 + 0.56 * n2.a);
      col += dark * (vec3(1.0, 0.70, 0.30) * smoothstep(0.05, 0.70, lamp) * 0.70 + vec3(1.0, 0.92, 0.70) * smoothstep(0.50, 0.95, lamp) * 0.50);
    }
    // Polarlicht: grüne Schleier in der dunklen Winternacht hoher Breiten, nach oben violett
    float al = abs(lat);
    if (al > 56.0 && al < 82.0 && winter > 0.0) {
      vec4 wa = texture(uNoise, vec2(p.x / 300.0 + uTime * 0.0012, 0.31)), wb = texture(uNoise, vec2(p.x / 46.0 - uTime * 0.004, 0.77));
      float foot = 63.0 + 9.0 * wa.a + 2.4 * wb.a, up = al - foot;
      float veil = smoothstep(-0.7, 0.3, up) * exp(-max(up, 0.0) * 0.42) * (0.35 + 0.65 * smoothstep(0.30, 0.70, wb.a)) * smoothstep(0.32, 0.58, wa.b);
      col += dark * smoothstep(0.1, 0.7, winter) * veil * mix(vec3(0.16, 0.74, 0.46), vec3(0.46, 0.26, 0.72), smoothstep(0.5, 4.5, up)) * 0.80;
    }
  }
  // Umriss des eigenen und des gewählten Landes, Fronten
  if (a != b) {
    float w = clamp(px * 0.16, 0.7, 2.2);
    if (uPlayer >= 0.0 && float(a) == uPlayer) col = mix(col, vec3(0.957, 0.937, 0.890), 0.92 * crisp * line(dpx, w));
    if (uSelected >= 0.0 && float(a) == uSelected) col = mix(col, vec3(0.90, 0.73, 0.25), line(dpx, w + 0.5));
    if (uFronts > 0.5) {
      float f = max(war(a, b), war(b, a));
      if (f > 0.0) {
        bool mine = float(a) == uPlayer || float(b) == uPlayer;
        float pulse = 0.82 + 0.18 * sin(uTime * 2.4 + (p.x + p.y) * 0.7);
        vec3 red = vec3(0.93, 0.27, 0.17);
        // Verbrannter Boden beiderseits der Front, aus der Nähe
        if (isLand) col = mix(col, vec3(0.10, 0.085, 0.075), smoothstep(8.0, 18.0, px) * (1.0 - uSimple) * 0.62 * smoothstep(0.30, 0.62, n2.a * 0.6 + n1.b * 0.4 + 0.12) * exp(-dist * 1.15) * seam);
        col = mix(col, red, (mine ? 0.62 : 0.30) * pulse * exp(-dist * (mine ? 1.9 : 3.0)) * seam);
        col = mix(col, mix(red, vec3(1.0, 0.62, 0.40), 0.35 * pulse), (mine ? 1.0 : 0.75) * line(dpx, mine ? w + 0.7 : w * 0.8));
      }
    }
  }
  // Ziehende Wolkenfelder mit Schatten, nur aus der Ferne und so zart, dass die Karte lesbar bleibt
  float high = (1.0 - uSimple) * (1.0 - smoothstep(5.0, 13.0, px)) * (1.0 - uTerrain * 0.5);
  if (high > 0.0) {
    vec2 w1 = p / 410.0 + vec2(uTime * 0.0004, uTime * 0.0001), w2 = p / 143.0 + vec2(uTime * 0.0008, -uTime * 0.0002);
    float cloud = smoothstep(0.52, 1.0, texture(uNoise, w1).a * 0.62 + texture(uNoise, w2).a * 0.46);
    float shade = smoothstep(0.52, 1.0, texture(uNoise, w1 - vec2(0.006, 0.009)).a * 0.62 + texture(uNoise, w2 - vec2(0.017, 0.025)).a * 0.46);
    col *= 1.0 - 0.10 * high * shade * (1.0 - cloud);
    col = mix(col, vec3(0.90, 0.93, 0.95), high * cloud * (isLand ? 0.10 : 0.07));
  }
  // Wirbelstürme ziehen im Spätsommer der jeweiligen Halbkugel über die warmen Meere
  if (high > 0.0 && uTime > 0.001 && abs(lat) < 42.0) {
    float late = (uSeason + uSpring) * 0.7071;
    if (abs(late) > 0.35) for (int i = 0; i < 5; i++) {
      vec4 way = i == 0 ? vec4(-38.0, 13.0, -72.0, 31.0) : i == 1 ? vec4(152.0, 11.0, 127.0, 29.0) : i == 2 ? vec4(-108.0, 12.0, -128.0, 23.0) : i == 3 ? vec4(82.0, -11.0, 55.0, -26.0) : vec4(172.0, -12.0, 158.0, -27.0);
      float side = i < 3 ? 1.0 : -1.0, there = smoothstep(0.35, 0.85, -side * late), k = fract(uTime / 110.0 + float(i) * 0.37);
      if (there <= 0.0) continue;
      vec2 at = vec2(mix(way.x, way.z, k) + 180.0, 90.0 - mix(way.y, way.w, k * k)) * 2.5, d = p - at;
      d.x -= uSize.x * round(d.x / uSize.x);
      float r = length(d);
      if (r > 17.0) continue;
      float arm = 0.5 + 0.5 * sin(2.0 * side * atan(d.y, d.x) - 4.6 * log(r + 0.6) + uTime * 0.9);
      float body = (1.0 - smoothstep(4.0, 17.0, r)) * mix(1.0, arm, smoothstep(1.5, 6.5, r)) * smoothstep(0.5, 1.5, r) * (0.75 + 0.5 * n1.b);
      col = mix(col, vec3(0.93, 0.95, 0.97), min(0.82, body) * high * there * smoothstep(0.0, 0.12, k) * (1.0 - smoothstep(0.85, 1.0, k)) * (isLand ? 0.35 : 0.85));
    }
  }
  // Der Nullmeridian, das Zeichen des Spiels
  col = mix(col, vec3(0.85, 0.68, 0.22), (isLand ? 0.22 : 0.55) * line(meridian, 0.6));
  outColor = vec4(col, 1.0);
}`;

/** Eigener kleiner Zufall, damit das Gelände in jedem Spiel gleich aussieht und die Simulation unberührt bleibt. */
function rand(seed: number): () => number {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Kachelbares Rauschen: Oktaven aus weich interpolierten Zufallsgittern. */
function fbm(size: number, first: number, octaves: number, seed: number): Float32Array {
  const out = new Float32Array(size * size);
  const r = rand(seed);
  let amp = 1, sum = 0;
  for (let o = 0, cells = first; o < octaves && cells <= size / 2; o++, cells *= 2, amp *= 0.55) {
    const g = Float32Array.from({ length: cells * cells }, r);
    const f = cells / size;
    sum += amp;
    for (let y = 0; y < size; y++) {
      const v = y * f, y0 = Math.floor(v), ty = v - y0, sy = ty * ty * (3 - 2 * ty);
      const a0 = (y0 % cells) * cells, a1 = ((y0 + 1) % cells) * cells;
      for (let x = 0; x < size; x++) {
        const u = x * f, x0 = Math.floor(u), tx = u - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % cells;
        const top = g[a0 + x0] + (g[a0 + x1] - g[a0 + x0]) * sx, bot = g[a1 + x0] + (g[a1 + x1] - g[a1 + x0]) * sx;
        const n = top + (bot - top) * sy;
        out[y * size + x] += amp * n;
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

/** Gitter je Stufe: Schritte (a, b) je Kachel. Teilerfremd, dann ist das gedrehte Gitter genau kachelbar und hat a² + b² eigene Punkte. */
export const TURNED: readonly (readonly [number, number])[] = [[5, 3], [5, 11], [22, 9], [10, 47], [83, 48], [118, 151]];

/** Kammrauschen für das Relief. Jede Stufe liegt in eigener Richtung, sonst zeichnet sich das gerade Gitter im Licht als Webmuster ab. */
export function ridgeNoise(size: number, seed: number): Float32Array {
  const out = new Float32Array(size * size), r = rand(seed);
  let amp = 1, sum = 0;
  for (const [a, b] of TURNED) {
    const M = a * a + b * b, g = Float32Array.from({ length: M }, r);
    let s = 0; while ((a * s - b) % M !== 0) s++; // Punkt (i, j) hat die Nummer i·s + j; sie ist nach einer Kachel wieder dieselbe
    sum += amp;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = (a * x + b * y) / size, v = (a * y - b * x) / size, i = Math.floor(u), j = Math.floor(v), tu = u - i, tv = v - j;
      const su = tu * tu * tu * (tu * (tu * 6 - 15) + 10), sv = tv * tv * tv * (tv * (tv * 6 - 15) + 10);
      // Vier Nachbarpunkte mit einer einzigen Division, das Rauschen entsteht bei jedem Start neu
      let k00 = (i * s + j) % M; if (k00 < 0) k00 += M;
      let k10 = k00 + s; if (k10 >= M) k10 -= M;
      const k01 = k00 + 1 === M ? 0 : k00 + 1, k11 = k10 + 1 === M ? 0 : k10 + 1;
      const top = g[k00] * (1 - su) + g[k10] * su, bot = g[k01] * (1 - su) + g[k11] * su;
      out[y * size + x] += amp * (1 - Math.abs((top * (1 - sv) + bot * sv) * 2 - 1));
    }
    amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

function noiseData(): Uint8Array {
  const N = NOISE, ridge = ridgeNoise(N, 11), soft = fbm(N, 8, 5, 29);
  const d = new Uint8Array(N * N * 4);
  const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    const gx = ridge[y * N + ((x + 1) % N)] - ridge[y * N + ((x - 1 + N) % N)], gy = ridge[((y + 1) % N) * N + x] - ridge[((y - 1 + N) % N) * N + x];
    d[i * 4] = byte(0.5 + gx * 5); d[i * 4 + 1] = byte(0.5 + gy * 5); d[i * 4 + 2] = byte((ridge[i] - 0.25) * 1.6); d[i * 4 + 3] = byte((soft[i] - 0.5) * 1.7 + 0.5);
  }
  return d;
}

/** Weichzeichnen in zwei Läufen, waagerecht über den Kartenrand hinweg. Die Summe wandert mit, ein großer Radius kostet deshalb nicht mehr als ein kleiner. */
export function blur(src: Float32Array, W: number, H: number, r: number): Float32Array {
  const t = new Float32Array(src.length), o = new Float32Array(src.length), k = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    const row = y * W;
    let v = 0; for (let d = -r; d <= r; d++) v += src[row + ((d + W) % W)];
    for (let x = 0; x < W; x++) {
      t[row + x] = v / k;
      v += src[row + (x + r + 1 < W ? x + r + 1 : x + r + 1 - W)] - src[row + (x >= r ? x - r : x - r + W)];
    }
  }
  const sum = new Float64Array(W);
  for (let d = -r; d <= r; d++) { const row = Math.max(0, Math.min(H - 1, d)) * W; for (let x = 0; x < W; x++) sum[x] += t[row + x]; }
  for (let y = 0; y < H; y++) {
    const row = y * W, add = Math.min(H - 1, y + r + 1) * W, off = Math.max(0, y - r) * W;
    for (let x = 0; x < W; x++) { o[row + x] = Math.max(0, sum[x] / k); sum[x] += t[add + x] - t[off + x]; }
  }
  return o;
}

const buffer = (resource: Uint8Array, width: number, height: number, linear: boolean, repeat = false, mips = false) => new BufferImageSource({
  resource, width, height, format: 'rgba8unorm', alphaMode: 'no-premultiply-alpha', scaleMode: linear ? 'linear' : 'nearest',
  addressModeU: repeat ? 'repeat' : 'clamp-to-edge', addressModeV: repeat ? 'repeat' : 'clamp-to-edge', autoGenerateMipmaps: mips, autoGarbageCollect: false,
});

export class TerrainLayer {
  readonly mesh: Container;
  /** Zählt hoch, sobald sich etwas anderes als die Uhrzeit geändert hat. */
  version = 0;
  /** Kachelbares Rauschen, auch für die Wolken (clouds.ts). */
  readonly noise = buffer(noiseData(), NOISE, NOISE, true, true, true);
  private flat: FlatLand | null = null; // ohne WebGL
  private W: number;
  private H: number;
  private cells: Uint8Array;
  private cellSrc: BufferImageSource;
  private palette = new Uint8Array(256 * 4);
  private palSrc: BufferImageSource;
  private war = new Uint8Array(256 * 256 * 4);
  private warSrc: BufferImageSource;
  private shader: Shader;
  private cover: Uint8Array;
  private coverSrc: BufferImageSource;
  private townKey = '';
  private owner = new Uint16Array(0);
  private puddles: [number, number][] = [];

  constructor(s: GameState, cellSize: number, noShader = false) {
    const W = (this.W = s.W), H = (this.H = s.H);
    this.cells = new Uint8Array(W * H * 4);
    this.cellSrc = buffer(this.cells, W, H, false);
    this.palSrc = buffer(this.palette, 256, 1, false);
    this.warSrc = buffer(this.war, 256, 256, false);
    const [land, cover] = landData(s);
    this.cover = cover; this.coverSrc = buffer(cover, W, H, true); this.townKey = townKey(s);
    this.shader = Shader.from({
      gl: { vertex, fragment, name: 'meridian-land' },
      resources: {
        uCells: this.cellSrc, uPalette: this.palSrc, uWar: this.warSrc,
        uLand: buffer(land, W, H, true), uCover: this.coverSrc, uNoise: this.noise,
        look: {
          uSize: { value: new Float32Array([W, H]), type: 'vec2<f32>' }, uTime: { value: 0, type: 'f32' }, uTerrain: { value: 0, type: 'f32' },
          uFronts: { value: 1, type: 'f32' }, uPlayer: { value: -1, type: 'f32' }, uSelected: { value: -1, type: 'f32' }, uSimple: { value: 0, type: 'f32' }, uSeason: { value: 0, type: 'f32' }, uSpring: { value: 0, type: 'f32' }, uNight: { value: 1, type: 'f32' },
        },
      },
    });
    const w = W * cellSize, h = H * cellSize;
    const geometry = new MeshGeometry({ positions: new Float32Array([0, 0, w, 0, w, h, 0, h]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
    if (noShader) this.flat = new FlatLand(W, H, cellSize, land, cover);
    this.mesh = this.flat?.sprite ?? new Mesh({ geometry, shader: this.shader });
  }

  private get look(): Record<string, number> { return (this.shader.resources.look as { uniforms: Record<string, number> }).uniforms; }

  set simple(on: boolean) { this.put('uSimple', on ? 1 : 0); }
  set night(on: boolean) { this.put('uNight', on ? 1 : 0); }
  private put(k: string, v: number): void { if (this.look[k] !== v) { this.look[k] = v; this.version++; } }
  set time(t: number) { this.look.uTime = t; }
  /** 1 = tiefster Winter im Norden (Ende Januar), −1 = tiefster Winter im Süden. */
  set day(d: number) {
    const a = ((d - 25) / 365) * Math.PI * 2;
    this.look.uSeason = Math.cos(a);
    this.look.uSpring = Math.sin(a); // 1 = Frühling im Norden (Ende April), −1 = Herbst (Ende Oktober)
  }

  /** Jahreszeit: 1 im tiefsten Winter des Nordens, −1 im Sommer. */
  get season(): number { return this.look.uSeason; }

  /** Nachtlichter und Vororte nachziehen, wenn Städte entstanden sind, und einmal im Jahr, weil Städte wachsen. */
  towns(s: GameState): void {
    const key = townKey(s);
    if (key === this.townKey) return;
    this.townKey = key;
    const lamps = cityLamps(s);
    for (let i = 0; i < lamps.length; i++) this.cover[i * 4 + 3] = lamps[i] * 255;
    this.coverSrc.update();
    this.version++;
  }

  /** Farben, Auswahl und Kriege; billig, darf bei jeder Änderung laufen. */
  setLook(s: GameState, k: Look): void {
    k.colors.forEach((c, i) => { for (let j = 0; j < 3; j++) this.palette[i * 4 + j] = Math.max(0, Math.min(255, Math.round(c[j]))); this.palette[i * 4 + 3] = 255; });
    this.palSrc.update();
    this.version++;
    const n = s.countries.length;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) this.war[(b * 256 + a) * 4] = s.warMatrix[a * n + b] ? 255 : 0;
    this.warSrc.update();
    Object.assign(this.look, { uTerrain: k.terrain ? 1 : 0, uFronts: k.fronts ? 1 : 0, uPlayer: k.player, uSelected: k.selected });
    this.flat?.relook(this.cells, this.flatLook());
  }

  private flatLook(): FlatLook { return { palette: this.palette, terrain: this.look.uTerrain > 0, player: this.look.uPlayer, selected: this.look.uSelected }; }

  /** Besitz und Schraffuren neu einlesen; nur geänderte Zellen und ihre Umgebung werden aufbereitet. all prüft auch die Schraffuren (Krieg, Aufstand). */
  setCells(s: GameState, all: boolean): void {
    const { W, H, cells } = this, { owner, core, terrain, countries, warMatrix } = s, n = countries.length;
    const changed: number[] = [], fresh = this.owner.length !== owner.length;
    if (fresh) { this.owner = new Uint16Array(owner.length).fill(NONE); this.puddles = puddles(terrain, W, H, 5, Math.round(H * 24 / 180)); /* bis 66° Nord */ }
    for (let i = 0; i < owner.length; i++) {
      const o = owner[i];
      if (!all && !fresh && o === this.owner[i]) continue;
      this.owner[i] = o;
      const k = core[i], land = terrain[i] !== 0;
      let stripe = 0;
      if (land && o !== NONE && k !== NONE && k !== o && k < n) {
        // Im Krieg besetzt: Farbe des alten Besitzers. Angekündigter Aufstand: Farbe des untergegangenen Landes.
        const c = countries[k];
        if (c.alive ? warMatrix[o * n + k] === 1 : c.unrestFrom === o && (c.unrestUntil ?? -1) > s.day) stripe = k + 1;
      }
      const id = !land ? SEA_ID : o === NONE ? LAND_ID : o, p = i * 4;
      if (!fresh && cells[p] === id && cells[p + 1] === stripe) continue;
      cells[p] = id; cells[p + 1] = stripe; cells[p + 3] = 255;
      changed.push(i);
    }
    // Winzige Wasserflächen bekommen die Farbe des Landes daneben, sonst wären sie nur schwarze Flecken aus Küstenlinie
    for (const [i, from] of this.puddles) {
      const p = i * 4, q = from * 4;
      if (cells[p] === cells[q] && cells[p + 1] === cells[q + 1]) continue;
      cells[p] = cells[q]; cells[p + 1] = cells[q + 1]; cells[p + 3] = 255; changed.push(i);
    }
    if (!changed.length) return;
    if (changed.length > 4000) detailAll(cells, W, H);
    else { // geänderte Zellen liegen dicht beieinander: jede Zelle der Umgebung nur einmal prüfen
      const near = new Set<number>();
      for (const i of changed) for (let dy = -3; dy <= 3; dy++) { const y = ((i / W) | 0) + dy; if (y >= 0 && y < H) for (let dx = -3; dx <= 3; dx++) near.add(y * W + (((i % W) + dx + W) % W)); }
      for (const i of near) { const x = i % W, y = (i / W) | 0; this.detail(x, y, x, y); }
    }
    this.cellSrc.update();
    this.version++;
    if (!this.flat) return;
    if (changed.length > 4000) this.flat.paint(cells, this.flatLook());
    else for (const i of changed) { const x = i % W, y = (i / W) | 0; this.flat.paint(cells, this.flatLook(), x - 2, y - 2, x + 2, y + 2); }
    this.flat.done();
  }

  /** Einheitliche Umgebung und Zusatzgewicht für sehr kleine Flecken (Inseln, Kleinstaaten, Reste nach einem Krieg), damit sie nicht verschwinden oder ganz aus Grenzlinie bestehen. */
  private detail(x0: number, y0: number, x1: number, y1: number): void {
    const { W, H, cells } = this;
    for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let xx = x0; xx <= x1; xx++) {
      const x = (xx + W) % W, i = y * W + x, id = cells[i * 4], st = cells[i * 4 + 1];
      let plain = true, same = 0;
      for (let dy = -3; dy <= 3 && (plain || dy < 2); dy++) {
        const yy = Math.max(0, Math.min(H - 1, y + dy));
        for (let dx = -3; dx <= 3; dx++) {
          const j = (yy * W + ((x + dx + W) % W)) * 4, eq = cells[j] === id;
          if (!eq || cells[j + 1] !== st) plain = false;
          if (eq && dx * dx <= 1 && dy * dy <= 1 && (dx || dy)) same++;
        }
      }
      const boost = id === SEA_ID ? 0 : same === 0 ? 3 : same <= 2 ? 2 : same <= 4 ? 1 : 0;
      cells[i * 4 + 2] = (plain ? PLAIN : 0) | (boost << 4);
    }
  }
}

/** Dasselbe wie detail() für die ganze Karte: Gleiche Nachbarn werden je Zeile gezählt statt je Zelle neu gesucht. */
export function detailAll(cells: Uint8Array, W: number, H: number): void {
  const n = W * H, key = new Uint16Array(n), even = new Uint8Array(n); // even: die sieben Zellen der Zeile ringsum sind gleich
  for (let i = 0; i < n; i++) key[i] = cells[i * 4] | (cells[i * 4 + 1] << 8);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = -3, run = 0, old = -1; x < W + 3; x++) {
      const k = key[row + ((x + W) % W)];
      run = k === old ? run + 1 : 1; old = k;
      if (x >= 3 && run >= 7) even[row + x - 3] = 1;
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = key[i];
    let plain = even[i] === 1;
    for (let dy = -3; plain && dy <= 3; dy++) { const j = Math.max(0, Math.min(H - 1, y + dy)) * W + x; plain = even[j] === 1 && key[j] === k; }
    if (plain) { cells[i * 4 + 2] = PLAIN; continue; }
    const id = k & 255;
    let same = 0;
    if (id !== SEA_ID) for (let dy = -1; dy <= 1; dy++) {
      const row = Math.max(0, Math.min(H - 1, y + dy)) * W;
      for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && (key[row + ((x + dx + W) % W)] & 255) === id) same++;
    }
    cells[i * 4 + 2] = (id === SEA_ID ? 0 : same === 0 ? 3 : same <= 2 ? 2 : same <= 4 ? 1 : 0) << 4;
  }
}

const townKey = (s: GameState) => `${s.cities?.length ?? 0}.${Math.floor(s.day / 365)}`;
/** Lichter der Städte bei Nacht (0–1 je Zelle): heller Kern, bei großen Städten ein Schein ringsum. */
export function cityLamps(s: Pick<GameState, 'W' | 'H' | 'cities'>): Float32Array {
  const { W, H } = s, out = new Float32Array(W * H);
  for (const c of s.cities ?? []) {
    const big = Math.min(1, Math.sqrt(c.pop / 9000)), r = big > 0.6 ? 2 : 1, cx = c.cell % W, cy = (c.cell / W) | 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const y = cy + dy;
      if (y < 0 || y >= H) continue;
      const i = y * W + ((cx + dx + W) % W), d = Math.hypot(dx, dy);
      out[i] = Math.min(1, Math.max(out[i], (0.45 + 0.55 * big) * (d ? Math.max(0, 1 - d / (r + 0.6)) * 0.8 : 1)));
    }
  }
  return out;
}

/** Wasserflächen bis zu fünf Zellen, die höchstens über Eck am Meer hängen: Zelle und die Landzelle, deren Farbe sie übernimmt. */
export function puddles(terrain: ArrayLike<number>, W: number, H: number, most = 5, arctic = 0): [number, number][] {
  const done = new Uint8Array(W * H), out: [number, number][] = [], queue = new Int32Array(W * H);
  const near = (c: number) => {
    const x = c % W, list = [c - x + ((x + 1) % W), c - x + ((x + W - 1) % W)];
    if (c >= W) list.push(c - W);
    if (c < W * (H - 1)) list.push(c + W);
    return list;
  };
  for (let i = 0; i < W * H; i++) {
    if (terrain[i] || done[i]) continue;
    // Das Weltmeer läuft hier ganz durch, deshalb ohne eigene Liste je Zelle
    let end = 0;
    const add = (c: number) => { if (!terrain[c] && !done[c]) { done[c] = 1; queue[end++] = c; } };
    add(i);
    for (let k = 0; k < end; k++) {
      const c = queue[k], x = c % W;
      add(x + 1 < W ? c + 1 : c - x); add(x ? c - 1 : c + W - 1);
      if (c >= W) add(c - W);
      if (c < W * (H - 1)) add(c + W);
    }
    if (end > most) continue;
    const all = [...queue.subarray(0, end)];
    const shore = all.flatMap((c) => near(c)).find((n) => terrain[n]);
    if (shore !== undefined) for (const c of all) out.push([c, shore]);
  }
  // Am Eismeer (Zeilen bis arctic) dazu die Enden von Rinnen, die nur eine Zelle breit sind. Weiter südlich liegen dort Häfen mit Schiffen.
  // Meerengen bleiben, sie haben zwei offene Seiten.
  const shut = new Uint8Array(W * H); // Land und schon gefüllte Zellen
  for (let i = 0; i < W * H; i++) if (terrain[i]) shut[i] = 1;
  for (const [c] of out) shut[c] = 1;
  for (let round = 0; round < 4; round++) {
    const found: [number, number][] = [];
    for (let i = W; i < W * Math.min(arctic, H - 1); i++) {
      if (shut[i]) continue;
      const x = i % W;
      if (shut[x + 1 < W ? i + 1 : i - x] + shut[x ? i - 1 : i + W - 1] + shut[i - W] + shut[i + W] < 3) continue; // hier endet keine Rinne
      const sides = near(i), wet = (c: number) => !shut[c];
      const corners = [sides[0] - W, sides[0] + W, sides[1] - W, sides[1] + W], shore = sides.find((n) => terrain[n]);
      if (shore !== undefined && sides.concat(corners).filter(wet).length <= 2) found.push([i, shore]);
    }
    for (const [c, from] of found) { shut[c] = 1; out.push([c, from]); }
  }
  return out;
}

/** Trockengebiete als Ellipsen: Länge, Breite, Halbachsen in Grad (Arabien, Iran, Australien, Kalahari, Sonora, Taklamakan, Gobi, Atacama, Horn von Afrika, Karakum). */
export const ARID = [[46, 23.5, 12, 9], [57, 32, 7, 5], [130, -25, 15, 8], [21, -24, 6, 6], [-112, 32.5, 6, 5], [84, 39.5, 9, 4], [106, 43, 11, 4], [-69.5, -23, 2.5, 6], [46, 7, 6, 6], [59, 40, 7, 4]];
/** Niedrige Bergrücken nur für das Auge, nach den Regeln Flachland: von, bis (Länge, Breite) und halbe Breite in Grad.
 *  Japan, Korea, Taiwan, Philippinen; Britannien, Zentralmassiv, deutsche Mittelgebirge; Griechenland, Korsika, Sardinien, Türkei, Island; Oman, Jemen, Kamerun, Ostafrika, Madagaskar; Sumatra bis Sulawesi, Tasmanien, Sri Lanka, Hispaniola; Hochland von Tibet, neuseeländische Nordinsel, Ostbrasilien, Kuba. */
const RIDGES: readonly (readonly number[])[] = [
  [131, 32.2, 131.4, 33.3, 0.7], [132.2, 34.8, 135.2, 35.1, 0.6], [136, 35.8, 138.4, 36, 1.1], [138.4, 36.2, 140.2, 37.8, 0.9], [140.2, 37.8, 140.9, 40.6, 0.8], [142.6, 42.5, 143, 44.2, 1], [132.8, 33.6, 134.3, 33.9, 0.5],
  [128.9, 38.4, 127.4, 41.2, 1.1], [128.9, 38.2, 127.8, 35.6, 0.8], [120.8, 22.7, 121.4, 24.7, 0.6], [120.9, 15.8, 121, 18.3, 0.8], [124.7, 7.4, 125.3, 8.8, 0.8], [-5.3, 56.4, -4.2, 58, 0.9], [-3.8, 51.9, -3.8, 53.1, 0.5],
  [-2.2, 53.6, -2.4, 55.2, 0.5], [2.8, 44.3, 3.4, 46, 1], [10.4, 51.8, 11.3, 51.6, 0.4], [12.4, 50.3, 14.4, 50.8, 0.5], [12.6, 49.5, 13.9, 48.8, 0.6], [21, 40.3, 22.3, 37.4, 0.8], [9.1, 42.6, 9, 41.8, 0.4],
  [9.3, 40.6, 9, 39.3, 0.5], [30.4, 37.1, 36.2, 37.8, 1], [32, 41, 41.2, 40.8, 0.9], [36.5, 38.5, 42.5, 39, 1.1], [-20.5, 64.7, -15.6, 64.8, 1], [56.4, 24.4, 58.6, 23, 0.6], [44.2, 13.9, 43.3, 17.2, 0.8],
  [43.3, 17.2, 40, 21.3, 0.7], [9.4, 5, 11.3, 7.4, 0.9], [36, -1, 36.4, 1.5, 0.8], [37.4, -3.1, 37.4, -0.2, 0.7], [46.6, -22.6, 48.2, -15.4, 1.2], [97, 4.2, 101, -1, 0.8], [101, -1, 104.3, -5.2, 0.7],
  [107, -7.1, 113.6, -7.9, 0.5], [112.8, 0.6, 115.4, 3.4, 1.2], [115.4, 3.4, 116.6, 6, 0.8], [119.8, -3.4, 120.3, -1.4, 0.8], [145.9, -41.7, 146.8, -42.9, 0.8], [80.7, 6.7, 80.8, 7.3, 0.5], [-72, 18.8, -70.5, 19, 0.5],
  [80, 34.5, 91, 34.2, 1.4], [84, 32, 97, 32, 1.3], [175.4, -40.8, 177.9, -38.1, 0.6], [-43.8, -20.4, -41.6, -12.6, 0.9], [-49.5, -16.5, -47, -13.5, 0.9], [-77.2, 20, -75.3, 20.2, 0.3],
];
/** Hebt das Relief entlang der Rücken an, höchstens bis unter die Grenze der Schneegipfel. */
export function addRidges(mount: Float32Array, terrain: ArrayLike<number>, W: number, H: number): void {
  const k = W / 360;
  for (const [x0, y0, x1, y1, r] of RIDGES) {
    const ax = (x0 + 180) * k, ay = (90 - y0) * k, bx = (x1 + 180) * k - ax, by = (90 - y1) * k - ay, w = (r + 0.35) * k, ll = bx * bx + by * by;
    for (let y = Math.max(0, Math.floor(Math.min(ay, ay + by) - w)); y <= Math.min(H - 1, Math.max(ay, ay + by) + w); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, ax + bx) - w)); x <= Math.min(W - 1, Math.max(ax, ax + bx) + w); x++) {
      const i = y * W + x, q = Math.max(0, Math.min(1, ((x + 0.5 - ax) * bx + (y + 0.5 - ay) * by) / ll)), d = Math.hypot(x + 0.5 - ax - q * bx, y + 0.5 - ay - q * by) / w;
      if (d >= 1 || !terrain[i]) continue;
      const v = 1 - d * d;
      mount[i] = Math.max(mount[i], 0.46 * v * (0.8 + 0.2 * Math.sin(x * 1.7 + y * 2.3)));
    }
  }
}
/** Feste Geländedaten: weiche Masken für Gebirge, Wüste, Wald, Tundra und der Abstand des Meeres zur Küste. */
function landData(s: GameState): [Uint8Array, Uint8Array] {
  const { W, H, terrain } = s, n = W * H, relief = s.relief;
  const mask = (v: number, r: number) => {
    const m = new Float32Array(n);
    if (relief) for (let i = 0; i < n; i++) if (terrain[i] && relief[i] === v) m[i] = 1;
    return blur(m, W, H, r);
  };
  const ground = new Float32Array(n);
  for (let i = 0; i < n; i++) if (terrain[i]) ground[i] = 1;
  const mount = mask(1, 1), dry = mask(2, 2), wood = mask(3, 2), soil = blur(ground, W, H, 5);
  addRidges(mount, terrain, W, H);
  const cold = mask(4, 5).map((v, i) => Math.min(1, v / Math.max(0.05, soil[i]))); // nur gegen Land gemittelt, sonst wären arktische Küsten grün
  // Trockene Gegenden nur für das Aussehen: Umland der Wüsten und Steppen, die nach den Regeln Flachland sind
  const arid = blur(dry, W, H, 7).map((v) => Math.min(1, v * 1.7));
  for (const [lon, lat, rx, ry] of ARID) {
    const cx = (lon + 180) * W / 360, cy = (90 - lat) * W / 360, a = (rx * W) / 360, b = (ry * W) / 360;
    for (let y = Math.max(0, Math.floor(cy - b)); y < Math.min(H, cy + b); y++) for (let x = Math.max(0, Math.floor(cx - a)); x < Math.min(W, cx + a); x++) {
      const d = Math.hypot((x - cx) / a, (y - cy) / b), i = y * W + x;
      if (terrain[i]) arid[i] = Math.max(arid[i], Math.min(1, Math.max(0, (1 - d) * 2.6)) * (1 - wood[i]));
    }
  }
  // Abstand zur Küste: zwei Läufe mit Diagonalen (Chamfer)
  const dist = new Float32Array(n);
  for (let i = 0; i < n; i++) dist[i] = terrain[i] ? 0 : 1e6;
  const relax = (i: number, x: number, y: number, dy: number) => {
    let v = dist[i];
    if (!v) return; // Land
    if (y + dy >= 0 && y + dy < H) for (let dx = -1; dx <= 1; dx++) v = Math.min(v, dist[(y + dy) * W + ((x + dx + W) % W)] + (dx ? 1.414 : 1));
    v = Math.min(v, dist[y * W + ((x + W + dy) % W)] + 1);
    dist[i] = v;
  };
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) relax(y * W + x, x, y, -1);
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) relax(y * W + x, x, y, 1);
  }
  // Eisschild Grönlands: nur Farbe, der Küstenstreifen bleibt frei
  const icecap = (i: number) => {
    const lon = ((i % W) * 360) / W - 180, lat = 90 - (Math.floor(i / W) * 360) / W;
    return terrain[i] && lon > -74 && lon < -10 && lat > 59 && lat < 84 ? Math.min(1, Math.max(0, (1 - Math.hypot((lon + 41) / (13 + (lat - 60) * 0.5), (lat - 72) / 12)) * 3)) : 0;
  };
  const land = new Uint8Array(n * 4), cover = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    land[i * 4] = mount[i] * 255; land[i * 4 + 1] = Math.min(1, dist[i] / 48) * 255; land[i * 4 + 2] = dry[i] * 255; land[i * 4 + 3] = wood[i] * 255;
    cover[i * 4] = cold[i] * 255; cover[i * 4 + 1] = arid[i] * 255; cover[i * 4 + 2] = icecap(i) * 255;
  }
  // Bewässerte Ufer großer Flüsse in Wüsten: nur Farbe, die Regeln bleiben
  const lush = new Float32Array(n);
  for (const { rank, pts } of riverLines(1)) {
    if (rank > 5) continue;
    for (let k = 0; k < pts.length; k += 2) { const i = Math.floor(pts[k + 1]) * W + (Math.floor(pts[k]) % W); if (terrain[i]) lush[i] = 1; }
  }
  const wet = blur(lush, W, H, 1);
  for (let i = 0; i < n; i++) if (Math.abs(90 - (Math.floor(i / W) * 360) / W) < 55) cover[i * 4 + 2] = Math.min(1, wet[i] * 2.2) * Math.min(1, Math.max(dry[i], arid[i]) * 2) * 255;
  const lamps = cityLamps(s);
  for (let i = 0; i < n; i++) cover[i * 4 + 3] = lamps[i] * 255;
  return [land, cover];
}
