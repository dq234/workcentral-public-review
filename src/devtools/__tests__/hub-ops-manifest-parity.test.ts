/**
 * F6: Route manifest enforcement — Hub Operations
 * 
 * Asserts 1:1 parity between:
 * - HUB_OPS_ROUTES (route constants)
 * - HUB_OPS_MANIFEST (manifest entries)
 * - HUB_OPS_RELATIVE (relative router paths)
 */
import { describe, it, expect } from 'vitest';
import { HUB_OPS_ROUTES, HUB_OPS_RELATIVE, HUB_OPS_MANIFEST, HUB_OPS_BASE } from '@/config/navigation/hub-operations-routes';

describe('Hub Operations — Route Manifest Parity (F6)', () => {
  it('every HUB_OPS_ROUTES path appears in HUB_OPS_MANIFEST', () => {
    const routePaths = Object.values(HUB_OPS_ROUTES);
    const manifestPaths = HUB_OPS_MANIFEST.map(entry => entry.path);

    for (const routePath of routePaths) {
      expect(manifestPaths).toContain(routePath);
    }
  });

  it('every HUB_OPS_MANIFEST path appears in HUB_OPS_ROUTES', () => {
    const routePaths = new Set(Object.values(HUB_OPS_ROUTES));
    for (const entry of HUB_OPS_MANIFEST) {
      expect(routePaths.has(entry.path as any)).toBe(true);
    }
  });

  it('HUB_OPS_RELATIVE matches non-dashboard HUB_OPS_ROUTES', () => {
    const relativeKeys = Object.keys(HUB_OPS_RELATIVE) as (keyof typeof HUB_OPS_RELATIVE)[];
    for (const key of relativeKeys) {
      const expectedFull = `${HUB_OPS_BASE}/${HUB_OPS_RELATIVE[key]}`;
      const routeValue = (HUB_OPS_ROUTES as Record<string, string>)[key];
      expect(routeValue).toBe(expectedFull);
    }
  });

  it('manifest paths are all unique', () => {
    const paths = HUB_OPS_MANIFEST.map(e => e.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('manifest route keys are all unique', () => {
    const keys = HUB_OPS_MANIFEST.map(e => e.routeKey);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
