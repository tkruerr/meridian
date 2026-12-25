// Verteilt Partien auf mehrere Prozesse. Bündelt die Simulation vorher mit Rolldown (kommt mit Vite).
import { fork } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { rolldown } from 'rolldown';

const root = path.resolve(import.meta.dirname, '..'), cache = path.join(root, 'tools/cache');
export async function bundle(entry, name) {
  const b = await rolldown({ input: path.join(root, entry), platform: 'node' });
  const file = path.join(cache, name);
  await b.write({ file, format: 'esm' });
  return file;
}
export async function pool(size = Number(process.env.JOBS ?? os.availableParallelism())) {
  const file = await bundle('tools/arena-worker.ts', `arena-worker-${process.pid}.mjs`);
  const kids = Array.from({ length: size }, () => fork(file, { cwd: root }));
  const run = (jobs) => new Promise((res, rej) => {
    const out = Array(jobs.length); let next = 0, done = 0;
    if (!jobs.length) return res(out);
    const feed = (k) => { if (next < jobs.length) { const i = next++; k.send({ i, ...jobs[i] }); } };
    for (const k of kids) {
      k.removeAllListeners('message'); k.removeAllListeners('exit');
      k.on('exit', (c) => rej(new Error(`Arbeiter beendet: ${c}`)));
      k.on('message', ({ i, r }) => { out[i] = r; if (++done === jobs.length) res(out); else feed(k); });
      feed(k);
    }
  });
  return { run, close: () => kids.forEach((k) => { k.removeAllListeners('exit'); k.kill(); }) };
}
