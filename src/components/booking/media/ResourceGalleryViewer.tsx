import React, { useState, useCallback } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { 
  normalizeGallery, 
  getHeroImage, 
  getMediaCounts,
  MediaItem 
} from '@/types/media';
import { VideoPlayer } from './VideoPlayer';
import { VirtualTour360Viewer } from './VirtualTour360Viewer';
import { 
  Camera, 
  Play, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight,
  X,
  Maximize2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ResourceGalleryViewerProps {
  gallery: any; // Accepts both legacy (string[]) and new (ResourceGallery) formats
  resourceName: string;
  className?: string;
  heroHeight?: string;
  showThumbnails?: boolean;
  maxThumbnails?: number;
}

export const ResourceGalleryViewer: React.FC<ResourceGalleryViewerProps> = ({
  gallery,
  resourceName,
  className = '',
  heroHeight = 'h-48',
  showThumbnails = true,
  maxThumbnails = 4,
}) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  
  const normalizedGallery = normalizeGallery(gallery);
  const { items, hero_index = 0 } = normalizedGallery;
  const counts = getMediaCounts(gallery);
  
  const heroItem = items[hero_index] || items[0];
  const heroUrl = getHeroImage(gallery);
  
  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }, []);
  
  const getMediaTypeIcon = (type: MediaItem['type']) => {
    switch (type) {
      case 'video': return <Play className="h-3 w-3" />;
      case 'tour_360': return <RotateCcw className="h-3 w-3" />;
      default: return <Camera className="h-3 w-3" />;
    }
  };
  
  // No media available
  if (items.length === 0) {
    return (
      <div className={cn(`relative ${heroHeight} bg-muted rounded-lg flex items-center justify-center`, className)}>
        <div className="text-center text-muted-foreground">
          <Camera className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No images available</p>
        </div>
      </div>
    );
  }
  
  // Prepare slides for lightbox - use 'as any' to extend with custom properties
  const slides = items.map((item) => ({
    src: item.type === 'image' ? item.url : (item.thumbnail || '/placeholder.svg'),
    alt: item.caption || resourceName,
    // Custom data for rendering video/360 in lightbox
    mediaType: item.type,
    originalUrl: item.url,
  })) as any[];
  
  return (
    <>
      <div className={cn('relative', className)}>
        {/* Hero Image/Media */}
        <div 
          className={cn(
            `relative ${heroHeight} overflow-hidden rounded-lg cursor-pointer group`,
            'bg-muted'
          )}
          onClick={() => openLightbox(hero_index)}
        >
          {heroItem?.type === 'image' && (
            <img
              src={heroUrl || '/placeholder.svg'}
              alt={resourceName}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder.svg';
              }}
            />
          )}
          
          {heroItem?.type === 'video' && (
            <div className="relative w-full h-full">
              <img
                src={heroItem.thumbnail || '/placeholder.svg'}
                alt={resourceName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
                  <Play className="h-8 w-8 text-primary fill-primary ml-1" />
                </div>
              </div>
            </div>
          )}
          
          {heroItem?.type === 'tour_360' && (
            <div className="relative w-full h-full">
              <img
                src={heroItem.thumbnail || '/placeholder.svg'}
                alt={resourceName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
                  <RotateCcw className="h-8 w-8 text-primary" />
                </div>
              </div>
            </div>
          )}
          
          {/* Expand button */}
          <Button
            size="icon"
            variant="secondary"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              openLightbox(hero_index);
            }}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          
          {/* Media type badges */}
          <div className="absolute bottom-2 left-2 flex gap-1">
            {counts.images > 0 && (
              <Badge variant="secondary" className="bg-black/70 text-white text-xs">
                <Camera className="h-3 w-3 mr-1" />
                {counts.images}
              </Badge>
            )}
            {counts.videos > 0 && (
              <Badge variant="secondary" className="bg-black/70 text-white text-xs">
                <Play className="h-3 w-3 mr-1" />
                {counts.videos}
              </Badge>
            )}
            {counts.tours > 0 && (
              <Badge variant="secondary" className="bg-black/70 text-white text-xs">
                <RotateCcw className="h-3 w-3 mr-1" />
                360°
              </Badge>
            )}
          </div>
        </div>
        
        {/* Thumbnail Strip */}
        {showThumbnails && items.length > 1 && (
          <div className="flex gap-1 mt-2">
            {items.slice(0, maxThumbnails).map((item, index) => (
              <div
                key={index}
                className={cn(
                  'relative w-16 h-12 rounded overflow-hidden cursor-pointer border-2 transition-all',
                  index === hero_index ? 'border-primary' : 'border-transparent hover:border-primary/50'
                )}
                onClick={() => openLightbox(index)}
              >
                <img
                  src={item.type === 'image' ? item.url : (item.thumbnail || '/placeholder.svg')}
                  alt={`${resourceName} ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder.svg';
                  }}
                />
                {item.type !== 'image' && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    {getMediaTypeIcon(item.type)}
                  </div>
                )}
              </div>
            ))}
            {items.length > maxThumbnails && (
              <div 
                className="w-16 h-12 rounded bg-muted flex items-center justify-center text-xs font-medium cursor-pointer hover:bg-muted/80"
                onClick={() => openLightbox(maxThumbnails)}
              >
                +{items.length - maxThumbnails}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Lightbox */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={slides}
        render={{
          slide: ({ slide }) => {
            const customSlide = slide as unknown as { mediaType: string; originalUrl: string };
            
            if (customSlide.mediaType === 'video') {
              return (
                <div className="w-full h-full flex items-center justify-center p-4">
                  <VideoPlayer url={customSlide.originalUrl} autoplay className="max-w-4xl w-full" />
                </div>
              );
            }
            
            if (customSlide.mediaType === 'tour_360') {
              return (
                <div className="w-full h-full flex items-center justify-center p-4">
                  <VirtualTour360Viewer url={customSlide.originalUrl} title={resourceName} className="max-w-5xl w-full" />
                </div>
              );
            }
            
            // Default image rendering
            return undefined;
          },
        }}
      />
    </>
  );
};
