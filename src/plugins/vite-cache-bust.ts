/**
 * Vite plugin: Clear stale HMR cache on dev server startup.
 *
 * Deletes node_modules/.vite (the dep-optimization cache) every time the
 * dev server boots so that stale module-graph entries (e.g. phantom
 * `formatCurrency` re-exports) never survive across restarts.
 */
import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';

export function viteCacheBust(): Plugin {
  return {
    name: 'vite-cache-bust',
    // Runs once when the dev server starts — before any modules are loaded.
    buildStart() {
      const cacheDir = path.resolve(process.cwd(), 'node_modules', '.vite');
      if (fs.existsSync(cacheDir)) {
        fs.rmSync(cacheDir, { recursive: true, force: true });
        console.log('[vite-cache-bust] Cleared stale HMR cache at node_modules/.vite');
      }
    },
  };
}
