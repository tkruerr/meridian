import { bundle } from './arena-pool.mjs';
await import(await bundle('tools/auto-run.ts', `auto-run-${process.pid}.mjs`));
