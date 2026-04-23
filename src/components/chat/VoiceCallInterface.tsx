
import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Phone, 
  PhoneOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  ScreenShare,
  ScreenShareOff,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceCall } from '@/hooks/useVoiceCall';
import { useScreenSharing } from '@/hooks/useScreenSharing';
import ScreenSharingInterface from './ScreenSharingInterface';

interface VoiceCallInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId?: string;
  className?: string;
}

export const VoiceCallInterface: React.FC<VoiceCallInterfaceProps> = ({
  isOpen,
  onClose,
  sessionId,
  className = ''
}) => {
  const localAudioRef = useRef<HTMLAudioElement>(null);
  const remoteAudioRef = useRef<HTMLAudioElement>(null);
  const [showScreenSharing, setShowScreenSharing] = useState(false);

  const {
    callState,
    isConnected,
    isMuted,
    speakerEnabled,
    duration,
    localStream,
    remoteStream,
    connectionQuality,
    startCall,
    endCall,
    toggleMute,
    toggleSpeaker
  } = useVoiceCall(sessionId);

  const {
    isSharing,
    isReceiving,
    stream: screenStream,
    remoteStream: remoteScreenStream,
    toggleScreenSharing
  } = useScreenSharing(sessionId);

  // Set up audio streams
  useEffect(() => {
    if (localAudioRef.current && localStream) {
      localAudioRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      remoteAudioRef.current.play();
    }
  }, [remoteStream]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionColor = () => {
    switch (connectionQuality) {
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-yellow-500';
      case 'poor': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const handleScreenShareToggle = () => {
    if (!isSharing && !isReceiving) {
      setShowScreenSharing(true);
    }
    toggleScreenSharing();
  };

  const handleEndCall = () => {
    endCall();
  };

  if (!isOpen) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`fixed bottom-20 right-6 z-40 ${className}`}
        >
          <Card className="w-80 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-gray-700 shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getConnectionColor()} animate-pulse`} />
                  Voice Call
                </div>
                <Badge 
                  variant={isConnected ? "default" : "secondary"}
                  className={isConnected ? "bg-green-500 text-white" : ""}
                >
                  {callState}
                </Badge>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Call Duration */}
              {isConnected && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <div className="text-2xl font-mono text-white">
                    {formatDuration(duration)}
                  </div>
                  <div className="text-sm text-gray-400">
                    Connection: {connectionQuality}
                  </div>
                </motion.div>
              )}

              {/* Screen Sharing Status */}
              {(isSharing || isReceiving) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-2 p-2 bg-blue-500/20 rounded-lg"
                >
                  <ScreenShare className="h-4 w-4 text-blue-400" />
                  <span className="text-sm text-blue-400">
                    {isSharing ? 'Sharing Screen' : 'Receiving Screen'}
                  </span>
                </motion.div>
              )}
              
              {/* Call Controls */}
              <div className="grid grid-cols-2 gap-3">
                {callState === 'idle' ? (
                  <Button
                    onClick={startCall}
                    className="col-span-2 bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Start Call
                  </Button>
                ) : (
                  <>
                    {/* Mute Control */}
                    <Button
                      variant={isMuted ? "destructive" : "secondary"}
                      onClick={toggleMute}
                      className="flex items-center gap-2"
                    >
                      {isMuted ? (
                        <MicOff className="h-4 w-4" />
                      ) : (
                        <Mic className="h-4 w-4" />
                      )}
                    </Button>
                    
                    {/* Speaker Control */}
                    <Button
                      variant={speakerEnabled ? "default" : "secondary"}
                      onClick={toggleSpeaker}
                      className="flex items-center gap-2"
                    >
                      {speakerEnabled ? (
                        <Volume2 className="h-4 w-4" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                    </Button>
                    
                    {/* Screen Share Control */}
                    <Button
                      variant={isSharing ? "destructive" : "outline"}
                      onClick={handleScreenShareToggle}
                      className="flex items-center gap-2"
                    >
                      {isSharing ? (
                        <ScreenShareOff className="h-4 w-4" />
                      ) : (
                        <ScreenShare className="h-4 w-4" />
                      )}
                    </Button>
                    
                    {/* End Call */}
                    <Button
                      variant="destructive"
                      onClick={handleEndCall}
                      className="flex items-center gap-2"
                    >
                      <PhoneOff className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
              
              <Button
                variant="ghost"
                onClick={onClose}
                className="w-full text-gray-400 hover:text-white"
              >
                Close Interface
              </Button>
            </CardContent>
          </Card>
          
          {/* Hidden Audio Elements */}
          <audio ref={localAudioRef} muted />
          <audio ref={remoteAudioRef} />
        </motion.div>
      </AnimatePresence>

      {/* Screen Sharing Interface */}
      {(showScreenSharing || isSharing || isReceiving) && (
        <ScreenSharingInterface
          isSharing={isSharing}
          isReceiving={isReceiving}
          stream={screenStream}
          remoteStream={remoteScreenStream}
          onToggleSharing={toggleScreenSharing}
          onClose={() => setShowScreenSharing(false)}
        />
      )}
    </>
  );
};

export default VoiceCallInterface;
