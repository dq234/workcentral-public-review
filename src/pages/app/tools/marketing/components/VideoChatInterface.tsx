import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar } from '@/components/ui/avatar';
import { PhoneCall, PhoneOff, Mic, MicOff, Video, VideoOff, ScreenShare, User } from 'lucide-react';
import { toast } from 'sonner';

interface VideoChatInterfaceProps {
  contactId?: string;
  contactName?: string;
  onClose: () => void;
}

const VideoChatInterface: React.FC<VideoChatInterfaceProps> = ({ 
  contactId, 
  contactName = 'Customer', 
  onClose 
}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const timerRef = useRef<number | null>(null);
  
  // Initialize audio/video
  useEffect(() => {
    const initializeMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        localStreamRef.current = stream;
        
        // In a real app, we would set up WebRTC peer connection here
        console.log('Media initialized successfully');
      } catch (error) {
        console.error('Error accessing media devices:', error);
        toast.error('Failed to access camera or microphone');
      }
    };
    
    initializeMedia();
    
    return () => {
      // Clean up
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
      
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);
  
  const startCall = () => {
    setIsConnected(true);
    
    // In a real implementation, this is where you would:
    // 1. Create RTCPeerConnection
    // 2. Add local tracks to the connection
    // 3. Create and send an offer to the remote peer
    // 4. Set up signaling with your backend
    
    // Start call timer
    timerRef.current = window.setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    
    toast.success(`Starting call with ${contactName}`);
  };
  
  const endCall = () => {
    setIsConnected(false);
    
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
    }
    
    // Reset call duration
    setCallDuration(0);
    
    // In a real implementation, close the peer connection
    
    toast.info(`Call with ${contactName} ended`);
  };
  
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };
  
  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoEnabled(!isVideoEnabled);
    }
  };
  
  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      // Stop screen sharing and revert to camera
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        localStreamRef.current = stream;
        setIsScreenSharing(false);
      } catch (error) {
        console.error('Error reverting to camera:', error);
      }
    } else {
      // Start screen sharing
      try {
        // @ts-ignore - TypeScript might not recognize getDisplayMedia
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ 
          video: true 
        });
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        
        // Keep audio from original stream
        if (localStreamRef.current) {
          const audioTrack = localStreamRef.current.getAudioTracks()[0];
          if (audioTrack) {
            screenStream.addTrack(audioTrack);
          }
          
          localStreamRef.current.getTracks().forEach(track => {
            if (track.kind === 'video') {
              track.stop();
            }
          });
        }
        
        localStreamRef.current = screenStream;
        setIsScreenSharing(true);
      } catch (error) {
        console.error('Error sharing screen:', error);
        toast.error('Failed to share screen');
      }
    }
  };
  
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <Card className="w-full max-w-4xl">
      <CardHeader className="bg-primary/5">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {contactName}
            {isConnected && (
              <span className="text-xs font-normal text-muted-foreground ml-2">
                {formatDuration(callDuration)}
              </span>
            )}
          </CardTitle>
          {isConnected ? (
            <Button variant="destructive" size="sm" onClick={endCall}>
              <PhoneOff className="h-4 w-4 mr-2" />
              End Call
            </Button>
          ) : (
            <Button variant="default" size="sm" onClick={startCall}>
              <PhoneCall className="h-4 w-4 mr-2" />
              Start Call
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
          <div className="relative aspect-video bg-black rounded-md overflow-hidden">
            <video 
              ref={localVideoRef} 
              autoPlay 
              muted 
              playsInline 
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-white text-xs">
              You {isScreenSharing && '(Screen)'}
            </div>
          </div>
          
          <div className="relative aspect-video bg-black/90 rounded-md flex items-center justify-center overflow-hidden">
            {!isConnected ? (
              <div className="text-white flex flex-col items-center gap-2">
                <Avatar className="h-16 w-16">
                  <User className="h-8 w-8" />
                </Avatar>
                <p>Waiting to connect...</p>
              </div>
            ) : (
              <>
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-white text-xs">
                  {contactName}
                </div>
              </>
            )}
          </div>
        </div>
        
        <div className="flex justify-center gap-3 p-4 border-t">
          <Button 
            variant={isMuted ? "outline" : "default"} 
            size="icon" 
            onClick={toggleMute}
            className="rounded-full h-10 w-10"
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>
          
          <Button 
            variant={isVideoEnabled ? "default" : "outline"} 
            size="icon" 
            onClick={toggleVideo}
            className="rounded-full h-10 w-10"
          >
            {isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
          </Button>
          
          <Button 
            variant={isScreenSharing ? "default" : "outline"} 
            size="icon" 
            onClick={toggleScreenShare}
            className="rounded-full h-10 w-10"
          >
            <ScreenShare className="h-5 w-5" />
          </Button>
          
          <Button 
            variant="destructive" 
            size="icon" 
            onClick={onClose}
            className="rounded-full h-10 w-10"
          >
            <PhoneOff className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default VideoChatInterface;
