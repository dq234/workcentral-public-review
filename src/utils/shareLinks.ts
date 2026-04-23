/**
 * Utility functions for building shareable booking links
 * 
 * IMPORTANT: All share/copy URLs use the canonical domain (workcentral.io)
 * via getCanonicalBaseUrl(). In-app navigation remains relative.
 */

import { getCanonicalBaseUrl } from '@/utils/url/canonicalBaseUrl';

// Slugify a string for URL-safe usage
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
};

interface ResourceForSharing {
  id: string;
  name: string;
  location_id?: string | null;
  public_slug?: string | null;
  location_slug?: string | null;
}

interface LocationForSharing {
  id?: string;
  name?: string;
  slug?: string;
}

/**
 * Build a shareable link for a resource.
 * Always uses canonical domain — never window.location.origin.
 */
export const buildShareLink = (
  resource: ResourceForSharing,
  location?: LocationForSharing
): string => {
  const origin = getCanonicalBaseUrl();
  
  // Try to use slug-based URL first
  const locationSlug = resource.location_slug || 
                       resource.location_id || 
                       location?.slug || 
                       slugify(location?.name || '');
  
  const resourceSlug = resource.public_slug || slugify(resource.name);
  
  // Only use slug URL if we have both slugs
  if (locationSlug && resourceSlug) {
    return `${origin}/book/${locationSlug}/${resourceSlug}`;
  }
  
  // Fallback to UUID-based URL
  return `${origin}/book?room=${resource.id}`;
};

/**
 * Build a WhatsApp share URL with pre-filled message
 */
export const buildWhatsAppShareUrl = (
  resourceName: string,
  locationName: string,
  shareUrl: string
): string => {
  const message = `Hi! Here's the booking link for ${resourceName} at ${locationName}: ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
};

/**
 * Build a share message for a resource
 */
export const buildShareMessage = (
  resourceName: string,
  locationName: string,
  shareUrl: string
): string => {
  return `Hi! Here's the booking link for ${resourceName} at ${locationName}: ${shareUrl}`;
};

/**
 * Copy text to clipboard with fallback for older browsers
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
};

/**
 * Open WhatsApp share in a new window
 */
export const shareViaWhatsApp = (
  resourceName: string,
  locationName: string,
  shareUrl: string
): void => {
  const whatsAppUrl = buildWhatsAppShareUrl(resourceName, locationName, shareUrl);
  window.open(whatsAppUrl, '_blank', 'noopener,noreferrer');
};
