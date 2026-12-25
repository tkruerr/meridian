import { bundle } from './arena-pool.mjs';
await import(await bundle('tools/style-run.ts', `style-run-${process.pid}.mjs`));
