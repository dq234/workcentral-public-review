/**
 * DEV-ONLY Navigation Integrity Checker
 * Detects dead links and duplicate hrefs in navigation config.
 * 
 * NEVER runs in production (guarded by import.meta.env.DEV).
 */

import type { NavGroup, NavItem } from '@/components/navigation/UnifiedSidebar';

interface IntegrityCheckResult {
  deadLinks: string[];
  duplicates: string[];
}

interface IntegrityCheckParams {
  nav: NavGroup[];
  routePaths: string[];
  scopePrefix?: string;
}

/**
 * Extract all hrefs from navigation config (recursive).
 */
function extractAllHrefs(nav: NavGroup[]): string[] {
  const hrefs: string[] = [];
  
  function walkItems(items: NavItem[]) {
    for (const item of items) {
      if (item.href) {
        hrefs.push(item.href);
      }
      if (item.children && Array.isArray(item.children)) {
        walkItems(item.children);
      }
    }
  }
  
  for (const group of nav) {
    if (group.items && Array.isArray(group.items)) {
      walkItems(group.items);
    }
  }
  
  return hrefs;
}

/**
 * Find duplicate hrefs in a list.
 */
function findDuplicates(hrefs: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  
  for (const href of hrefs) {
    if (seen.has(href)) {
      duplicates.add(href);
    }
    seen.add(href);
  }
  
  return Array.from(duplicates);
}

/**
 * Find dead links (hrefs not in routePaths).
 */
function findDeadLinks(hrefs: string[], routePaths: string[], scopePrefix: string): string[] {
  const deadLinks: string[] = [];
  
  // Normalize route paths for comparison
  const normalizedRoutes = new Set(
    routePaths.map(path => path.replace(/\/+$/, '')) // Remove trailing slashes
  );
  
  for (const href of hrefs) {
    // Only check hrefs within the scope prefix
    if (!href.startsWith(scopePrefix)) {
      continue;
    }
    
    const normalizedHref = href.replace(/\/+$/, '');
    
    // Check exact match first
    if (normalizedRoutes.has(normalizedHref)) {
      continue;
    }
    
    // Check if it's a wildcard match (e.g., /internal/recruitment/* covers /internal/recruitment/jobs)
    const isWildcardMatch = routePaths.some(route => {
      if (route.endsWith('/*')) {
        const baseRoute = route.slice(0, -2);
        return normalizedHref.startsWith(baseRoute);
      }
      return false;
    });
    
    if (isWildcardMatch) {
      continue;
    }
    
    // Check if it's a dynamic route match (e.g., /internal/insights/:id)
    const isDynamicMatch = routePaths.some(route => {
      if (route.includes(':')) {
        const routeParts = route.split('/');
        const hrefParts = normalizedHref.split('/');
        
        if (routeParts.length !== hrefParts.length) {
          return false;
        }
        
        return routeParts.every((part, i) => {
          return part.startsWith(':') || part === hrefParts[i];
        });
      }
      return false;
    });
    
    if (isDynamicMatch) {
      continue;
    }
    
    deadLinks.push(href);
  }
  
  return deadLinks;
}

/**
 * Run navigation integrity check.
 * Only runs in DEV mode - safe to call in production (will be no-op).
 */
export function runNavigationIntegrityCheck(params: IntegrityCheckParams): IntegrityCheckResult {
  const { nav, routePaths, scopePrefix = '/internal' } = params;
  
  // Safety: Never run in production
  if (!import.meta.env.DEV) {
    return { deadLinks: [], duplicates: [] };
  }
  
  const allHrefs = extractAllHrefs(nav);
  const duplicates = findDuplicates(allHrefs);
  const deadLinks = findDeadLinks(allHrefs, routePaths, scopePrefix);
  
  // Console report
  console.groupCollapsed(
    `%c[NAV CHECK] Internal Navigation Integrity`,
    'color: #6366f1; font-weight: bold;'
  );
  
  if (deadLinks.length === 0 && duplicates.length === 0) {
    console.log('%c✅ All navigation links are valid!', 'color: #22c55e;');
  } else {
    if (deadLinks.length > 0) {
      console.group(`%c❌ Dead Links (${deadLinks.length})`, 'color: #ef4444;');
      deadLinks.forEach(link => console.log(`  → ${link}`));
      console.groupEnd();
    }
    
    if (duplicates.length > 0) {
      console.group(`%c⚠️ Duplicate HREFs (${duplicates.length})`, 'color: #f59e0b;');
      duplicates.forEach(link => console.log(`  → ${link}`));
      console.groupEnd();
    }
  }
  
  console.log(`Total navigation links checked: ${allHrefs.length}`);
  console.log(`Route paths registered: ${routePaths.length}`);
  console.groupEnd();
  
  return { deadLinks, duplicates };
}
