// Regenwolken als eigene Schicht über Land, Flüssen und Straßen, aber unter Städten, Namen und Truppen.
// Jede Wolke ist ein Rechteck mit eigenem Shader: oben hell, unten grau, der Schatten liegt etwas tiefer auf dem Boden.

import { type BufferImageSource, Container, Mesh, MeshGeometry, Shader } from 'pixi.js';
import { vertex } from './terrain';
import { SKIES } from './weather';

/** Ort in Zellen, Dichte 0 bis 1, Art (0 Regen, 1 Schnee, 2 Gewitter, 3 Blitz), Nacht 0 bis 1. */
export interface Cloud { x: number; y: number; force: number; art: number; night: number }

const RX = 8, RY = 7.5; // halbe Größe des Rechtecks in Zellen
const fragment = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUV; out vec4 outColor;
uniform sampler2D uNoise;
uniform vec4 uSky; uniform float uTime, uDark;
void main(){
  vec2 d = vUV, p = uSky.xy + d;
  vec2 roll = vec2(uTime * 0.004, 0.0), big = p / 23.0 - roll, fine = p / 7.0 - roll * 2.0;
  float puff = (texture(uNoise, big).a - 0.5) * 1.1 + (texture(uNoise, fine).b - 0.5) * 0.8;
  float low = (texture(uNoise, big - vec2(0.02, 0.13)).a - 0.5) * 1.1;
  float body = smoothstep(0.10, 0.70, 1.0 - length(d * vec2(0.20, 0.40)) + puff * 0.62);
  body = (1.0 - (1.0 - body) * (1.0 - body)) * uSky.z * 0.93; // innen dicht, sonst scheint die Küste wie ausgeschnitten durch
  float under = smoothstep(0.05, 0.75, 1.0 - length((d - vec2(0.5, 3.1)) * vec2(0.21, 0.42)) + low * 0.6) * uSky.z * 0.30;
  vec3 grey = uSky.w > 1.5 ? vec3(0.44, 0.50, 0.57) : vec3(0.62, 0.68, 0.74);
  vec3 tone = mix(grey, vec3(0.95, 0.965, 0.98), clamp(0.55 - d.y * 0.42 + puff * 0.9, 0.0, 1.0)) * mix(vec3(1.0), vec3(0.50, 0.56, 0.70), uDark);
  if (uSky.w > 2.5) tone = mix(tone, vec3(1.0, 0.97, 0.86), 0.7);
  // Schatten ist Schwarz mit Deckkraft, die Wolke liegt darüber; Ausgabe mit vormultipliziertem Alpha
  outColor = vec4(tone * body, body + under * (1.0 - body));
}`;

export class CloudLayer {
  readonly view = new Container();
  private parts: { mesh: Mesh<MeshGeometry, Shader>; look: { uSky: Float32Array; uTime: number; uDark: number } }[] = [];

  constructor(noise: BufferImageSource, private cell: number) {
    const x = RX * cell, y = RY * cell;
    const geometry = new MeshGeometry({ positions: new Float32Array([-x, -y, x, -y, x, y, -x, y]), uvs: new Float32Array([-RX, -RY, RX, -RY, RX, RY, -RX, RY]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
    for (let i = 0; i < SKIES; i++) {
      const shader = Shader.from({
        gl: { vertex, fragment, name: 'meridian-cloud' },
        resources: { uNoise: noise, look: { uSky: { value: new Float32Array(4), type: 'vec4<f32>' }, uTime: { value: 0, type: 'f32' }, uDark: { value: 0, type: 'f32' } } },
      });
      const mesh = new Mesh({ geometry, shader });
      mesh.visible = false;
      this.view.addChild(mesh);
      this.parts.push({ mesh, look: (shader.resources.look as { uniforms: { uSky: Float32Array; uTime: number; uDark: number } }).uniforms });
    }
  }

  show(list: readonly Cloud[], time: number): void {
    this.parts.forEach(({ mesh, look }, i) => {
      const q = list[i];
      mesh.visible = !!q && q.force > 0;
      if (!mesh.visible) return;
      mesh.position.set(q.x * this.cell, q.y * this.cell);
      look.uSky.set([q.x, q.y, q.force, q.art]);
      look.uTime = time; look.uDark = q.night;
    });
  }
}
