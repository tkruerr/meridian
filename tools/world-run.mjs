import { bundle } from './arena-pool.mjs';
await import(await bundle('tools/world-run.ts', `world-run-${process.pid}.mjs`));
