import React from 'react';
import { detectVideoPlatform, getYouTubeId, getVimeoId } from '@/types/media';

interface VideoPlayerProps {
  url: string;
  className?: string;
  autoplay?: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  url, 
  className = '',
  autoplay = false 
}) => {
  const platform = detectVideoPlatform(url);
  
  const containerClass = `relative w-full aspect-video rounded-lg overflow-hidden bg-black ${className}`;
  
  if (platform === 'youtube') {
    const videoId = getYouTubeId(url);
    if (!videoId) return null;
    
    return (
      <div className={containerClass}>
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?rel=0${autoplay ? '&autoplay=1' : ''}`}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    );
  }
  
  if (platform === 'vimeo') {
    const videoId = getVimeoId(url);
    if (!videoId) return null;
    
    return (
      <div className={containerClass}>
        <iframe
          src={`https://player.vimeo.com/video/${videoId}?title=0&byline=0&portrait=0${autoplay ? '&autoplay=1' : ''}`}
          title="Vimeo video player"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    );
  }
  
  if (platform === 'direct') {
    return (
      <div className={containerClass}>
        <video
          src={url}
          controls
          autoPlay={autoplay}
          className="absolute inset-0 w-full h-full object-contain"
        >
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }
  
  // Fallback for unknown video URLs - try as direct
  return (
    <div className={containerClass}>
      <video
        src={url}
        controls
        autoPlay={autoplay}
        className="absolute inset-0 w-full h-full object-contain"
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
};
