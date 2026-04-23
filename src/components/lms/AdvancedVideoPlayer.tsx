import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Settings,
  BookmarkPlus,
  MessageSquare,
  RotateCcw,
  RotateCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOptimizedPerformance } from '@/hooks/useOptimizedPerformance';

interface VideoBookmark {
  id: string;
  timestamp: number;
  title: string;
  note?: string;
  createdAt: Date;
}

interface VideoAnnotation {
  id: string;
  timestamp: number;
  content: string;
  type: 'note' | 'question' | 'highlight';
  user: string;
}

interface AdvancedVideoPlayerProps {
  src: string;
  title?: string;
  lessonId: string;
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
  className?: string;
  enableBookmarks?: boolean;
  enableAnnotations?: boolean;
  enableSpeedControl?: boolean;
  autoSave?: boolean;
}

export const AdvancedVideoPlayer: React.FC<AdvancedVideoPlayerProps> = ({
  src,
  title,
  lessonId,
  onProgress,
  onComplete,
  className,
  enableBookmarks = true,
  enableAnnotations = true,
  enableSpeedControl = true,
  autoSave = true
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [bookmarks, setBookmarks] = useState<VideoBookmark[]>([]);
  const [annotations, setAnnotations] = useState<VideoAnnotation[]>([]);
  const [showBookmarkDialog, setShowBookmarkDialog] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(false);

  const { memoizedCache } = useOptimizedPerformance('AdvancedVideoPlayer');

  // Load saved progress
  useEffect(() => {
    const savedProgress = memoizedCache(
      `video-progress-${lessonId}`,
      () => null,
      0
    );
    
    if (savedProgress && videoRef.current) {
      videoRef.current.currentTime = savedProgress;
    }
  }, [lessonId, memoizedCache]);

  // Auto-save progress
  useEffect(() => {
    if (autoSave && currentTime > 0) {
      const saveProgress = () => {
        localStorage.setItem(`video-progress-${lessonId}`, currentTime.toString());
      };
      
      const timeoutId = setTimeout(saveProgress, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [currentTime, lessonId, autoSave]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      setCurrentTime(current);
      onProgress?.(current / duration);

      // Check if video is complete (98% threshold)
      if (current / duration >= 0.98) {
        onComplete?.();
      }
    }
  };

  const handleSeek = (value: number[]) => {
    if (videoRef.current) {
      const time = (value[0] / 100) * duration;
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0] / 100;
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const changePlaybackRate = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const skipTime = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const addBookmark = (title: string, note?: string) => {
    const bookmark: VideoBookmark = {
      id: `bookmark-${Date.now()}`,
      timestamp: currentTime,
      title,
      note,
      createdAt: new Date()
    };
    
    setBookmarks(prev => [...prev, bookmark]);
    setShowBookmarkDialog(false);
  };

  const jumpToBookmark = (timestamp: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <Card className={cn("relative bg-black overflow-hidden", className)}>
      <div 
        className="relative group"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        <video
          ref={videoRef}
          src={src}
          className="w-full h-auto"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onClick={togglePlay}
        />

        {/* Video Controls Overlay */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity",
          showControls ? "opacity-100" : "opacity-0"
        )}>
          {/* Progress Bar */}
          <div className="mb-4">
            <Slider
              value={[duration ? (currentTime / duration) * 100 : 0]}
              onValueChange={handleSeek}
              max={100}
              step={0.1}
              className="w-full"
            />
            
            {/* Bookmarks on progress bar */}
            {enableBookmarks && bookmarks.map(bookmark => (
              <div
                key={bookmark.id}
                className="absolute top-0 w-2 h-2 bg-accent rounded-full cursor-pointer transform -translate-x-1"
                style={{ left: `${(bookmark.timestamp / duration) * 100}%` }}
                onClick={() => jumpToBookmark(bookmark.timestamp)}
                title={bookmark.title}
              />
            ))}
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={togglePlay}
                className="text-white hover:bg-white/20"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => skipTime(-10)}
                className="text-white hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="ml-1 text-xs">10</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => skipTime(10)}
                className="text-white hover:bg-white/20"
              >
                <RotateCw className="h-4 w-4" />
                <span className="ml-1 text-xs">10</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMute}
                  className="text-white hover:bg-white/20"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                
                <Slider
                  value={[isMuted ? 0 : volume * 100]}
                  onValueChange={handleVolumeChange}
                  max={100}
                  className="w-20"
                />
              </div>

              <span className="text-white text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {enableBookmarks && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBookmarkDialog(true)}
                  className="text-white hover:bg-white/20"
                >
                  <BookmarkPlus className="h-4 w-4" />
                </Button>
              )}

              {enableAnnotations && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAnnotations(!showAnnotations)}
                  className="text-white hover:bg-white/20"
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              )}

              {enableSpeedControl && (
                <select
                  value={playbackRate}
                  onChange={(e) => changePlaybackRate(Number(e.target.value))}
                  className="bg-transparent text-white text-sm border border-white/20 rounded px-2 py-1"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                  <option value={2}>2x</option>
                </select>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
                className="text-white hover:bg-white/20"
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Annotations Panel */}
        {showAnnotations && (
          <div className="absolute top-4 right-4 w-80 bg-background/95 backdrop-blur-sm border rounded-lg p-4 max-h-96 overflow-y-auto">
            <h3 className="font-semibold mb-3">Video Notes</h3>
            {annotations.length === 0 ? (
              <p className="text-muted-foreground text-sm">No annotations yet</p>
            ) : (
              <div className="space-y-2">
                {annotations.map(annotation => (
                  <div key={annotation.id} className="p-2 border rounded text-sm">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs text-muted-foreground">
                        {formatTime(annotation.timestamp)}
                      </span>
                      <span className={cn(
                        "text-xs px-1 rounded",
                        annotation.type === 'note' && "bg-blue-100 text-blue-800",
                        annotation.type === 'question' && "bg-yellow-100 text-yellow-800",
                        annotation.type === 'highlight' && "bg-green-100 text-green-800"
                      )}>
                        {annotation.type}
                      </span>
                    </div>
                    <p>{annotation.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bookmarks Sidebar */}
      {bookmarks.length > 0 && (
        <div className="border-t p-4">
          <h4 className="font-medium mb-2">Bookmarks</h4>
          <div className="space-y-2">
            {bookmarks.map(bookmark => (
              <div
                key={bookmark.id}
                className="flex items-center justify-between p-2 bg-muted rounded cursor-pointer hover:bg-muted/80"
                onClick={() => jumpToBookmark(bookmark.timestamp)}
              >
                <div>
                  <p className="font-medium text-sm">{bookmark.title}</p>
                  <p className="text-xs text-muted-foreground">{formatTime(bookmark.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};