/**
 * Canonical Base URL Resolver (SSOT)
 *
 * Resolves the production-facing base URL for share/copy links.
 * This ensures all shared URLs use the canonical domain (workcentral.io)
 * regardless of the environment the app is running in (Lovable preview, staging, etc.).
 *
 * Resolution order:
 * 1. VITE_PUBLIC_BASE_URL (primary override)
 * 2. VITE_SITE_URL (secondary override)
 * 3. Production fallback: https://workcentral.io
 * 4. Dev fallback: window.location.origin
 */
export const getCanonicalBaseUrl = (): string => {
  // 1. Primary env override
  const publicBase = import.meta.env.VITE_PUBLIC_BASE_URL;
  if (publicBase && typeof publicBase === 'string' && publicBase.startsWith('http')) {
    return publicBase.replace(/\/+$/, '');
  }

  // 2. Secondary env override
  const siteUrl = import.meta.env.VITE_SITE_URL;
  if (siteUrl && typeof siteUrl === 'string' && siteUrl.startsWith('http')) {
    return siteUrl.replace(/\/+$/, '');
  }

  // 3. Production hardcoded fallback
  if (import.meta.env.PROD) {
    return 'https://workcentral.io';
  }

  // 4. Dev fallback — use current origin
  return typeof window !== 'undefined' ? window.location.origin : 'https://workcentral.io';
};

/**
 * Build a canonical absolute URL from a relative path.
 * Used exclusively for share/copy links — NOT for in-app navigation.
 *
 * @param path - Relative path (e.g., "/book?room=abc" or "/spaces/meeting")
 * @returns Absolute URL with canonical domain
 */
export const buildCanonicalUrl = (path: string): string => {
  const base = getCanonicalBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
};

/**
 * Convenience: build a canonical booking URL
 */
export const buildBookUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/book') ? path : `/book${path.startsWith('/') ? '' : '/'}${path}`;
  return buildCanonicalUrl(normalizedPath);
};

/**
 * Convenience: build a canonical spaces/catalogue URL
 */
export const buildSpaceUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/spaces') ? path : `/spaces${path.startsWith('/') ? '' : '/'}${path}`;
  return buildCanonicalUrl(normalizedPath);
};
