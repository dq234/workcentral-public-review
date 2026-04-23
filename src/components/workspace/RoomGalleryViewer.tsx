
import React, { useState, useRef, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, X, Info, Users, MapPin, Play, Globe } from 'lucide-react';
import { normalizeGallery, MediaItem, detect360Platform } from '@/types/media';

interface RoomGalleryViewerProps {
  isOpen: boolean;
  onClose: () => void;
  room: {
    id: string;
    room_name: string;
    location_name: string;
    capacity: number;
    images: string[];
    features: string[];
    amenities: string[];
    room_type: string;
    description?: string;
    gallery?: { items: MediaItem[]; hero_index?: number };
  };
}

function isVideoUrl(url: string): boolean {
  return /\.(mov|mp4|webm|ogg)$/i.test(url);
}

const RoomGalleryViewer: React.FC<RoomGalleryViewerProps> = ({ 
  isOpen, 
  onClose, 
  room 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape' | 'unknown'>('unknown');
  const videoRef = useRef<HTMLVideoElement>(null);

  // Build unified media items from gallery or legacy images
  const mediaItems: MediaItem[] = room.gallery
    ? normalizeGallery(room.gallery).items
    : (room.images || []).map((url, i) => ({
        type: isVideoUrl(url) ? 'video' as const : 'image' as const,
        url,
        order: i,
      }));

  const handleImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setOrientation(img.naturalHeight > img.naturalWidth ? 'portrait' : 'landscape');
  }, []);

  if (mediaItems.length === 0) return null;

  const current = mediaItems[currentIndex];
  const isVideo = current.type === 'video' || isVideoUrl(current.url);
  const isTour = current.type === 'tour_360';

  const navigate = (dir: 1 | -1) => {
    if (videoRef.current) videoRef.current.pause();
    setOrientation('unknown');
    setCurrentIndex((prev) => (prev + dir + mediaItems.length) % mediaItems.length);
  };

  const imageCount = mediaItems.filter(m => m.type === 'image').length;
  const videoCount = mediaItems.filter(m => m.type === 'video').length;
  const tourCount = mediaItems.filter(m => m.type === 'tour_360').length;

  const getTourEmbedUrl = (item: MediaItem): string => {
    const platform = detect360Platform(item.url);
    switch (platform) {
      case 'matterport':
        return item.url.includes('/show') ? item.url : item.url;
      case 'kuula':
      case 'google':
      case 'iframe':
      default:
        return item.url;
    }
  };

  const mediaLabel = [
    imageCount > 0 ? `${imageCount} photo${imageCount !== 1 ? 's' : ''}` : null,
    videoCount > 0 ? `${videoCount} video${videoCount !== 1 ? 's' : ''}` : null,
    tourCount > 0 ? `${tourCount} tour${tourCount !== 1 ? 's' : ''}` : null,
  ].filter(Boolean).join(' · ');

  // Orientation-aware classes for images
  const imageClasses = orientation === 'portrait'
    ? 'max-h-full w-auto object-contain select-none shadow-2xl'
    : orientation === 'landscape'
      ? 'max-w-full h-auto object-contain select-none shadow-2xl'
      : 'max-w-full max-h-full object-contain select-none shadow-2xl';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 bg-black overflow-hidden">
        {/* Full-height media stage — all UI is absolute overlays */}
        <div className="relative w-full h-full">

          {/* Header overlay */}
          <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent p-4 sm:p-6">
            <DialogHeader>
              <div className="flex items-start justify-between text-white">
                <div>
                  <DialogTitle className="text-lg sm:text-xl font-semibold">{room.room_name}</DialogTitle>
                  <div className="flex items-center gap-2 mt-1 text-sm opacity-90">
                    <MapPin className="h-4 w-4" />
                    <span>{room.location_name}</span>
                    <Users className="h-4 w-4 ml-2" />
                    <span>Capacity: {room.capacity}</span>
                    <Badge variant="secondary" className="ml-2">
                      {room.room_type === 'meeting' ? 'Meeting Room' : 'Training Room'}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowInfo(!showInfo)}
                    className="text-white hover:bg-white/20"
                  >
                    <Info className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* Media safe zone — inset for header + thumbnails, full height otherwise */}
          <div className="absolute inset-0 flex items-center justify-center pt-16 pb-20 px-16">
            {isTour ? (
              <iframe
                src={getTourEmbedUrl(current)}
                title={`${room.room_name} — 360° Virtual Tour`}
                className="w-full h-full border-0 rounded"
                allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
                allowFullScreen
              />
            ) : isVideo ? (
              <video
                ref={videoRef}
                src={current.url}
                controls
                playsInline
                className="max-w-full max-h-full object-contain"
                poster={current.thumbnail}
              />
            ) : (
              <img
                src={current.url}
                alt={`${room.room_name} - ${currentIndex + 1}`}
                className={imageClasses}
                draggable={false}
                onLoad={handleImageLoad}
              />
            )}
          </div>

          {/* Navigation Arrows */}
          {mediaItems.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-40 w-12 h-12 bg-white/90 hover:bg-white text-gray-900 shadow-lg"
                onClick={() => navigate(-1)}
              >
                <ChevronLeft className="h-8 w-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-40 w-12 h-12 bg-white/90 hover:bg-white text-gray-900 shadow-lg"
                onClick={() => navigate(1)}
              >
                <ChevronRight className="h-8 w-8" />
              </Button>
            </>
          )}

          {/* Counter */}
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 bg-white/90 text-gray-900 px-4 py-1.5 rounded-full text-sm font-medium shadow-md">
            {currentIndex + 1} / {mediaItems.length}
            {mediaLabel && (
              <span className="ml-2 text-xs text-gray-600">({mediaLabel})</span>
            )}
          </div>

          {/* Thumbnail Strip */}
          {mediaItems.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="flex justify-center gap-2 overflow-x-auto">
                {mediaItems.map((item, index) => {
                  const itemIsVideo = item.type === 'video' || isVideoUrl(item.url);
                  const itemIsTour = item.type === 'tour_360';
                  return (
                    <button
                      key={index}
                      onClick={() => {
                        if (videoRef.current) videoRef.current.pause();
                        setOrientation('unknown');
                        setCurrentIndex(index);
                      }}
                      className={`relative flex-shrink-0 w-16 h-12 rounded-md overflow-hidden border-2 transition-all ${
                        index === currentIndex
                          ? 'border-white scale-110'
                          : 'border-white/30 hover:border-white/60'
                      }`}
                    >
                      {itemIsTour ? (
                        <div className="w-full h-full bg-blue-900 flex items-center justify-center">
                          <Globe className="h-4 w-4 text-white" />
                        </div>
                      ) : itemIsVideo ? (
                        <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                          <Play className="h-4 w-4 text-white fill-white" />
                        </div>
                      ) : (
                        <img
                          src={item.url}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Info Panel */}
          {showInfo && (
            <div className="absolute top-0 right-0 w-80 h-full z-50 bg-black/90 text-white p-6 overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Room Details</h3>
                  {room.description && (
                    <p className="text-sm opacity-90 mb-4">{room.description}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-medium mb-2">Features</h4>
                  <div className="space-y-1">
                    {room.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Amenities</h4>
                  <div className="space-y-1">
                    {room.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RoomGalleryViewer;
