
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, ZoomIn, Images, Play, Globe } from 'lucide-react';
import { normalizeGallery, MediaItem } from '@/types/media';

interface RoomGalleryPreviewProps {
  images: string[];
  roomName: string;
  onViewGallery?: () => void;
  className?: string;
  gallery?: { items: MediaItem[]; hero_index?: number };
}

function isVideoUrl(url: string): boolean {
  return /\.(mov|mp4|webm|ogg)$/i.test(url);
}

const RoomGalleryPreview: React.FC<RoomGalleryPreviewProps> = ({
  images,
  roomName,
  onViewGallery,
  className = '',
  gallery,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Build unified list — images only for the preview carousel (videos/tours shown in full gallery)
  const mediaItems: MediaItem[] = gallery
    ? normalizeGallery(gallery).items
    : (images || []).map((url, i) => ({
        type: isVideoUrl(url) ? 'video' as const : 'image' as const,
        url,
        order: i,
      }));

  const previewItems = mediaItems.filter(m => m.type === 'image');
  const videoCount = mediaItems.filter(m => m.type === 'video').length;
  const tourCount = mediaItems.filter(m => m.type === 'tour_360').length;

  if (previewItems.length === 0 && videoCount === 0 && tourCount === 0) {
    return (
      <div className={`aspect-video bg-muted rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center text-muted-foreground">
          <Images className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No images available</p>
        </div>
      </div>
    );
  }

  const displayItems = previewItems.length > 0 ? previewItems : mediaItems.slice(0, 1);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % displayItems.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + displayItems.length) % displayItems.length);
  };

  const handleViewGallery = (e: React.MouseEvent) => {
    e.stopPropagation();
    onViewGallery?.();
  };

  const currentItem = displayItems[currentImageIndex];

  return (
    <div className={`relative aspect-video rounded-lg overflow-hidden group ${className}`}>
      {currentItem?.type === 'video' || isVideoUrl(currentItem?.url || '') ? (
        <div className="w-full h-full bg-black flex items-center justify-center">
          <Play className="h-12 w-12 text-white opacity-80" />
        </div>
      ) : (
        <img
          src={currentItem?.url || ''}
          alt={`${roomName} - Image ${currentImageIndex + 1}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      )}

      {/* Media Count Badge */}
      <Badge 
        variant="secondary" 
        className="absolute top-2 left-2 bg-black/70 text-white border-none text-xs"
      >
        <Images className="h-3 w-3 mr-1" />
        {previewItems.length} photo{previewItems.length !== 1 ? 's' : ''}
        {videoCount > 0 && (
          <>
            <span className="mx-1">·</span>
            <Play className="h-3 w-3 mr-0.5 inline" />
            {videoCount} video{videoCount !== 1 ? 's' : ''}
          </>
        )}
        {tourCount > 0 && (
          <>
            <span className="mx-1">·</span>
            <Globe className="h-3 w-3 mr-0.5 inline" />
            {tourCount} tour{tourCount !== 1 ? 's' : ''}
          </>
        )}
      </Badge>

      {/* Navigation Arrows */}
      {displayItems.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white text-gray-800 shadow-md"
            onClick={prevImage}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white text-gray-800 shadow-md"
            onClick={nextImage}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      )}

      {/* View Gallery Button */}
      {onViewGallery && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute bottom-2 right-2 bg-white/90 hover:bg-white text-gray-800 shadow-md font-medium"
          onClick={handleViewGallery}
        >
          <ZoomIn className="h-4 w-4 mr-1" />
          View Gallery
        </Button>
      )}

      {/* Indicator Dots */}
      {displayItems.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {displayItems.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentImageIndex 
                  ? 'bg-white scale-110' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomGalleryPreview;
