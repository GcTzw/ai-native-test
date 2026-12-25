import { readFileSync } from 'node:fs';

// Astro's build and Wrangler's deploy use the same production binding.
const wrangler = JSON.parse(readFileSync(new URL('./wrangler.jsonc', import.meta.url), 'utf8'));
const database = wrangler.d1_databases.find((binding: { binding: string }) => binding.binding === 'DB');

export default {
  worker: {
    name: wrangler.name,
    entrypoint: './src/worker.ts',
    compatibilityDate: wrangler.compatibility_date,
    compatibilityFlags: wrangler.compatibility_flags,
    assets: { runWorkerFirst: wrangler.assets.run_worker_first },
    env: { DB: { type: 'd1', name: database.database_name, id: database.database_id } }
  }
};
