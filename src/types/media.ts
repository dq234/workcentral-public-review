// Media types for resource galleries (booking system)

export type MediaType = 'image' | 'video' | 'tour_360';

export interface MediaItem {
  type: MediaType;
  url: string;
  thumbnail?: string;
  caption?: string;
  order: number;
}

export interface ResourceGallery {
  items: MediaItem[];
  hero_index?: number;
}

// Helper to normalize legacy gallery format (simple string array) to new format
export function normalizeGallery(gallery: any): ResourceGallery {
  // Already in new format
  if (gallery && typeof gallery === 'object' && 'items' in gallery) {
    return gallery as ResourceGallery;
  }
  
  // Legacy format: array of strings (image URLs)
  if (Array.isArray(gallery)) {
    return {
      items: gallery.map((url, index) => ({
        type: 'image' as MediaType,
        url: typeof url === 'string' ? url : '',
        order: index,
      })).filter(item => item.url),
      hero_index: 0,
    };
  }
  
  // Empty or invalid
  return { items: [], hero_index: 0 };
}

// Get the hero image URL from a gallery
export function getHeroImage(gallery: any): string | null {
  const normalized = normalizeGallery(gallery);
  if (normalized.items.length === 0) return null;
  
  const heroIndex = normalized.hero_index ?? 0;
  const heroItem = normalized.items[heroIndex] || normalized.items[0];
  
  return heroItem?.type === 'image' ? heroItem.url : heroItem?.thumbnail || null;
}

// Get media counts by type
export function getMediaCounts(gallery: any): { images: number; videos: number; tours: number } {
  const normalized = normalizeGallery(gallery);
  return {
    images: normalized.items.filter(i => i.type === 'image').length,
    videos: normalized.items.filter(i => i.type === 'video').length,
    tours: normalized.items.filter(i => i.type === 'tour_360').length,
  };
}

// Detect video platform from URL
export function detectVideoPlatform(url: string): 'youtube' | 'vimeo' | 'direct' | null {
  if (!url) return null;
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('vimeo.com')) return 'vimeo';
  if (url.match(/\.(mp4|webm|ogg)$/i)) return 'direct';
  return null;
}

// Extract YouTube video ID
export function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

// Extract Vimeo video ID
export function getVimeoId(url: string): string | null {
  const match = url.match(/vimeo\.com\/(\d+)/);
  return match ? match[1] : null;
}

// Detect 360 tour platform from URL
export function detect360Platform(url: string): 'matterport' | 'kuula' | 'google' | 'iframe' | null {
  if (!url) return null;
  if (url.includes('matterport.com') || url.includes('my.matterport')) return 'matterport';
  if (url.includes('kuula.co')) return 'kuula';
  if (url.includes('google.com/maps') && url.includes('streetview')) return 'google';
  if (url.includes('iframe') || url.includes('embed')) return 'iframe';
  return null;
}
