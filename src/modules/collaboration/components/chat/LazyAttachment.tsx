import { useState, useEffect, useRef } from 'react';
import { File, Image, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLiteMode } from '../../hooks/useLiteMode';

interface LazyAttachmentProps {
  fileName: string;
  mimeType?: string | null;
  fileSize?: number;
  storageUrl?: string;
  onClick?: () => void;
}

export function LazyAttachment({
  fileName,
  mimeType,
  fileSize,
  storageUrl,
  onClick,
}: LazyAttachmentProps) {
  const { settings, shouldShowPreview } = useLiteMode();
  const [isVisible, setIsVisible] = useState(!settings.enabled || !settings.lazyLoadAttachments);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isImage = mimeType?.startsWith('image/');
  const showPreview = shouldShowPreview(mimeType);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!settings.enabled || !settings.lazyLoadAttachments) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [settings.enabled, settings.lazyLoadAttachments]);

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Image preview
  if (isImage && showPreview && storageUrl) {
    return (
      <div
        ref={containerRef}
        className={cn(
          'relative rounded-lg overflow-hidden border bg-muted max-w-[200px] cursor-pointer',
          !isLoaded && 'min-h-[80px]'
        )}
        onClick={onClick}
      >
        {!isVisible || !isLoaded ? (
          <div className="absolute inset-0 flex items-center justify-center">
            {isVisible ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : (
              <Image className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
        ) : null}
        
        {isVisible && !hasError && (
          <img
            src={storageUrl}
            alt={fileName}
            className={cn(
              'max-w-full h-auto transition-opacity',
              isLoaded ? 'opacity-100' : 'opacity-0'
            )}
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            loading="lazy"
          />
        )}

        {hasError && (
          <div className="p-2 text-xs text-muted-foreground text-center">
            Failed to load
          </div>
        )}
      </div>
    );
  }

  // File attachment (non-image or lite mode)
  return (
    <div
      ref={containerRef}
      className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-muted/50 text-sm cursor-pointer hover:bg-muted transition-colors max-w-[250px]"
      onClick={onClick}
    >
      <File className="h-4 w-4 text-muted-foreground shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-foreground">{fileName}</p>
        {fileSize && (
          <p className="text-xs text-muted-foreground">{formatFileSize(fileSize)}</p>
        )}
      </div>
    </div>
  );
}
