import React from 'react';
import { detect360Platform } from '@/types/media';
import { RotateCcw } from 'lucide-react';

interface VirtualTour360ViewerProps {
  url: string;
  className?: string;
  title?: string;
}

export const VirtualTour360Viewer: React.FC<VirtualTour360ViewerProps> = ({ 
  url, 
  className = '',
  title = 'Virtual Tour'
}) => {
  const platform = detect360Platform(url);
  
  const containerClass = `relative w-full aspect-video rounded-lg overflow-hidden bg-muted ${className}`;
  
  // For embed URLs (Matterport, Kuula, Google Street View, etc.)
  if (platform === 'matterport' || platform === 'kuula' || platform === 'google' || platform === 'iframe') {
    // Clean the URL - extract src if it's an iframe embed code
    let embedUrl = url;
    const srcMatch = url.match(/src=["']([^"']+)["']/);
    if (srcMatch) {
      embedUrl = srcMatch[1];
    }
    
    return (
      <div className={containerClass}>
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
        
        {/* 360° indicator badge */}
        <div className="absolute top-3 left-3 bg-black/70 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
          <RotateCcw className="h-3 w-3" />
          <span>360° Tour</span>
        </div>
      </div>
    );
  }
  
  // Fallback: try to render as iframe anyway
  return (
    <div className={containerClass}>
      <iframe
        src={url}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
        allowFullScreen
        className="absolute inset-0 w-full h-full border-0"
      />
      
      <div className="absolute top-3 left-3 bg-black/70 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
        <RotateCcw className="h-3 w-3" />
        <span>360° Tour</span>
      </div>
    </div>
  );
};
