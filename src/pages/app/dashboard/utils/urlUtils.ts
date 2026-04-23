
/**
 * Extracts the initial tab from the URL query parameters
 * 
 * @param search - URL search parameters string
 * @returns The tab value from the URL or 'overview' as default
 */
export const getInitialTabFromUrl = (search: string): string => {
  const params = new URLSearchParams(search);
  return params.get('tab') || 'overview';
};

/**
 * Updates the URL with the new tab without causing a page reload
 * 
 * @param pathname - Current path
 * @param search - Current search parameters
 * @param tab - New tab value to set
 */
export const updateTabInUrl = (pathname: string, search: string, tab: string): void => {
  const params = new URLSearchParams(search);
  params.set('tab', tab);
  
  // Update URL without page reload
  const newUrl = `${pathname}?${params.toString()}`;
  window.history.pushState({ path: newUrl }, '', newUrl);
};
