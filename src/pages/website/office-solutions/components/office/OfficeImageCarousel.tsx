
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface OfficeImageCarouselProps {
  officeId: string;
  images: string[];
  status?: string;
}

const OfficeImageCarousel = ({ officeId, images, status }: OfficeImageCarouselProps) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});
  
  const fallbackImages = [
    'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
  ];

  useEffect(() => {
    const preloadImages = images.map((src, index) => {
      const img = new Image();
      img.src = src;
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => {
          setImageErrors(prev => ({ ...prev, [index]: true }));
          resolve();
        };
      });
    });
    
    Promise.all(preloadImages).then(() => setImagesLoaded(true));
  }, [images]);

  const hasMultipleImages = images.length > 1;
  const hasAllImageErrors = images.length > 0 && 
    Object.keys(imageErrors).length === images.length &&
    Object.values(imageErrors).every(Boolean);

  const getValidImageSrc = (index: number): string => {
    if (imageErrors[index]) {
      const hash = officeId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return fallbackImages[hash % fallbackImages.length];
    }
    return images[index];
  };

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    let nextIndex = (activeImageIndex + 1) % images.length;
    let attemptCount = 0;
    
    while (imageErrors[nextIndex] && attemptCount < images.length) {
      nextIndex = (nextIndex + 1) % images.length;
      attemptCount++;
    }
    
    setActiveImageIndex(nextIndex);
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    let prevIndex = (activeImageIndex - 1 + images.length) % images.length;
    let attemptCount = 0;
    
    while (imageErrors[prevIndex] && attemptCount < images.length) {
      prevIndex = (prevIndex - 1 + images.length) % images.length;
      attemptCount++;
    }
    
    setActiveImageIndex(prevIndex);
  };

  const handleImageError = (index: number) => {
    setImageErrors(prev => ({ ...prev, [index]: true }));
    if (activeImageIndex === index && images.length > 1) {
      nextImage();
    }
  };

  return (
    <div className="h-64 overflow-hidden relative group">
      {images && images.length > 0 ? (
        <div className="w-full h-full relative">
          {Array.from({ length: Math.max(images.length, 1) }).map((_, index) => (
            <div 
              key={`${officeId}-img-${index}`}
              className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                index === activeImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <img 
                src={getValidImageSrc(index)}
                alt={`Office View ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: 'center' }}
                loading="lazy"
                onError={() => handleImageError(index)}
              />
            </div>
          ))}
          
          {hasAllImageErrors && (
            <div className="absolute inset-0 z-20">
              <img 
                src={getValidImageSrc(0)}
                alt="Fallback Office View"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}
          
          {status && (
            <div className="absolute top-3 right-3 bg-primary text-primary-foreground px-2.5 py-1 rounded-full text-sm font-medium z-20 shadow-md">
              {status}
            </div>
          )}
          
          {hasMultipleImages && !hasAllImageErrors && (
            <>
              <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-xs flex items-center gap-1 z-20 shadow-sm">
                {activeImageIndex + 1} / {images.length}
              </div>
              
              <button 
                onClick={prevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md"
                aria-label="Previous image"
              >
                <ChevronLeft size={20} />
              </button>
              
              <button 
                onClick={nextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md"
                aria-label="Next image"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default OfficeImageCarousel;
