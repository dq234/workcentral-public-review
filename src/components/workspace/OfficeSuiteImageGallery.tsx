import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface OfficeSuiteImage {
  id: string;
  office_suite_id?: string;
  workspace_location_id?: string;
  image_url: string;
  storage_path: string;
  title?: string;
  description?: string;
  alt_text?: string;
  image_type: string;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  uploaded_by?: string;
  file_size_bytes?: number;
  mime_type?: string;
  created_at: string;
  updated_at: string;
}

interface OfficeSuiteImageGalleryProps {
  officeSuiteId?: string;
  workspaceLocationId?: string;
  showTitle?: boolean;
  className?: string;
  maxImages?: number;
  imageTypes?: string[];
}

export const OfficeSuiteImageGallery: React.FC<OfficeSuiteImageGalleryProps> = ({
  officeSuiteId,
  workspaceLocationId,
  showTitle = true,
  className = '',
  maxImages,
  imageTypes = ['gallery', 'hero', 'amenity']
}) => {
  const [images, setImages] = useState<OfficeSuiteImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    loadImages();
  }, [officeSuiteId, workspaceLocationId]);

  const loadImages = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('office_suite_images')
        .select('*')
        .eq('is_active', true)
        .in('image_type', imageTypes)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (officeSuiteId) {
        query = query.eq('office_suite_id', officeSuiteId);
      }
      
      if (workspaceLocationId) {
        query = query.eq('workspace_location_id', workspaceLocationId);
      }

      if (maxImages) {
        query = query.limit(maxImages);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading images:', error);
        return;
      }

      setImages((data as OfficeSuiteImage[]) || []);
    } catch (error) {
      console.error('Error loading images:', error);
    } finally {
      setLoading(false);
    }
  };

  const openLightbox = (index: number) => {
    setSelectedImageIndex(index);
    setLightboxOpen(true);
  };

  const navigateImage = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
    } else {
      setSelectedImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-video bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center p-8 text-center">
          <div>
            <p className="text-muted-foreground">No images available yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Images will be added soon
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const featuredImages = images.filter(img => img.is_featured);
  const galleryImages = images.filter(img => !img.is_featured);

  return (
    <div className={className}>
      {showTitle && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Gallery</h3>
          <p className="text-sm text-muted-foreground">
            {images.length} image{images.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      {/* Featured Images */}
      {featuredImages.length > 0 && (
        <div className="mb-6">
          {showTitle && (
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Featured</h4>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {featuredImages.map((image, index) => (
              <div
                key={image.id}
                className="relative group cursor-pointer rounded-lg overflow-hidden"
                onClick={() => openLightbox(images.findIndex(img => img.id === image.id))}
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || image.title || 'Office suite image'}
                  className="w-full aspect-video object-cover transition-transform group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                  <ZoomIn className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {image.is_featured && (
                  <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground">
                    Featured
                  </Badge>
                )}
                {image.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                    <p className="text-white text-sm font-medium">{image.title}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      {galleryImages.length > 0 && (
        <div>
          {showTitle && featuredImages.length > 0 && (
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Gallery</h4>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {galleryImages.map((image, index) => (
              <div
                key={image.id}
                className="relative group cursor-pointer rounded-lg overflow-hidden"
                onClick={() => openLightbox(images.findIndex(img => img.id === image.id))}
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || image.title || 'Office suite image'}
                  className="w-full aspect-video object-cover transition-transform group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                  <ZoomIn className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {image.image_type !== 'gallery' && (
                  <Badge 
                    variant="secondary" 
                    className="absolute top-2 left-2 text-xs"
                  >
                    {image.image_type}
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl w-full p-0 bg-black border-0">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
              onClick={() => setLightboxOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>

            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
                  onClick={() => navigateImage('prev')}
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
                  onClick={() => navigateImage('next')}
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}

            <img
              src={images[selectedImageIndex]?.image_url}
              alt={images[selectedImageIndex]?.alt_text || images[selectedImageIndex]?.title || 'Office suite image'}
              className="w-full max-h-[80vh] object-contain"
            />

            {images[selectedImageIndex]?.title && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <h3 className="text-white text-lg font-semibold">
                  {images[selectedImageIndex].title}
                </h3>
                {images[selectedImageIndex].description && (
                  <p className="text-white/80 text-sm mt-1">
                    {images[selectedImageIndex].description}
                  </p>
                )}
              </div>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 bg-black/50 rounded-full px-3 py-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === selectedImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                    onClick={() => setSelectedImageIndex(index)}
                  />
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};