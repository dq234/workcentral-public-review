
import React, { useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ScreenShare, 
  ScreenShareOff, 
  Maximize2, 
  Minimize2, 
  Volume2, 
  VolumeX,
  Users,
  Monitor
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScreenSharingInterfaceProps {
  isSharing: boolean;
  isReceiving: boolean;
  stream: MediaStream | null;
  remoteStream: MediaStream | null;
  onToggleSharing: () => void;
  onClose?: () => void;
  className?: string;
}

export const ScreenSharingInterface: React.FC<ScreenSharingInterfaceProps> = ({
  isSharing,
  isReceiving,
  stream,
  remoteStream,
  onToggleSharing,
  onClose,
  className = ''
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = React.useState(true);

  // Set up local screen stream
  useEffect(() => {
    if (localVideoRef.current && stream && isSharing) {
      localVideoRef.current.srcObject = stream;
      localVideoRef.current.play();
    }
  }, [stream, isSharing]);

  // Set up remote screen stream
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream && isReceiving) {
      remoteVideoRef.current.srcObject = remoteStream;
      remoteVideoRef.current.play();
    }
  }, [remoteStream, isReceiving]);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleAudio = () => {
    if (remoteStream) {
      remoteStream.getAudioTracks().forEach(track => {
        track.enabled = !isAudioEnabled;
      });
      setIsAudioEnabled(!isAudioEnabled);
    }
  };

  if (!isSharing && !isReceiving) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`fixed inset-4 z-50 ${isFullscreen ? 'inset-0' : ''} ${className}`}
      >
        <Card className="h-full bg-black/95 backdrop-blur-sm border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between p-3 bg-gradient-to-r from-gray-800 to-gray-900">
            <CardTitle className="flex items-center gap-2 text-white">
              <Monitor className="h-5 w-5" />
              Screen Sharing
              {isSharing && (
                <Badge variant="destructive" className="animate-pulse">
                  SHARING
                </Badge>
              )}
              {isReceiving && (
                <Badge variant="secondary" className="bg-green-500 text-white">
                  RECEIVING
                </Badge>
              )}
            </CardTitle>
            
            <div className="flex items-center gap-2">
              {/* Audio Control */}
              {isReceiving && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleAudio}
                  className="text-white hover:bg-gray-700"
                >
                  {isAudioEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </Button>
              )}
              
              {/* Fullscreen Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
                className="text-white hover:bg-gray-700"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
              
              {/* Share Control */}
              <Button
                variant={isSharing ? "destructive" : "default"}
                size="sm"
                onClick={onToggleSharing}
                className="flex items-center gap-2"
              >
                {isSharing ? (
                  <>
                    <ScreenShareOff className="h-4 w-4" />
                    Stop Sharing
                  </>
                ) : (
                  <>
                    <ScreenShare className="h-4 w-4" />
                    Share Screen
                  </>
                )}
              </Button>
              
              {/* Close Button */}
              {onClose && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-white hover:bg-gray-700"
                >
                  ×
                </Button>
              )}
            </div>
          </CardHeader>
          
          <CardContent className="p-4 h-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              {/* Local Screen (What you're sharing) */}
              {isSharing && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative bg-gray-900 rounded-lg overflow-hidden"
                >
                  <div className="absolute top-2 left-2 z-10">
                    <Badge className="bg-red-500 text-white">
                      <Users className="h-3 w-3 mr-1" />
                      Your Screen
                    </Badge>
                  </div>
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    className="w-full h-full object-contain"
                  />
                </motion.div>
              )}
              
              {/* Remote Screen (What others are sharing) */}
              {isReceiving && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative bg-gray-900 rounded-lg overflow-hidden"
                >
                  <div className="absolute top-2 left-2 z-10">
                    <Badge className="bg-green-500 text-white">
                      <Monitor className="h-3 w-3 mr-1" />
                      Remote Screen
                    </Badge>
                  </div>
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                  
                  {/* Audio Indicator */}
                  <div className="absolute bottom-2 right-2">
                    <Badge variant={isAudioEnabled ? "default" : "secondary"}>
                      {isAudioEnabled ? (
                        <Volume2 className="h-3 w-3" />
                      ) : (
                        <VolumeX className="h-3 w-3" />
                      )}
                    </Badge>
                  </div>
                </motion.div>
              )}
              
              {/* Empty State */}
              {!isSharing && !isReceiving && (
                <div className="col-span-full flex items-center justify-center h-full">
                  <div className="text-center text-gray-400">
                    <Monitor className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No Active Screen Sharing</h3>
                    <p className="text-sm">Click "Share Screen" to start sharing your screen</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};

export default ScreenSharingInterface;
