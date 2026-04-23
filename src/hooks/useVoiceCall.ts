
import { useState, useRef, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useChatAnalytics } from './useChatAnalytics';

export interface VoiceCallOptions {
  sessionId?: string;
  onCallStateChange?: (state: 'idle' | 'connecting' | 'connected' | 'ended') => void;
  onError?: (error: string) => void;
}

export const useVoiceCall = (sessionId?: string) => {
  const [callState, setCallState] = useState<'idle' | 'connecting' | 'connected' | 'ended'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [isRemoteAudioEnabled, setIsRemoteAudioEnabled] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'poor'>('good');

  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const callStartTimeRef = useRef<number | null>(null);

  const { trackVoiceCallStart, trackVoiceCallEnd, trackVoiceCallQuality } = useChatAnalytics();

  const updateCallState = useCallback((newState: typeof callState) => {
    setCallState(newState);
  }, []);

  const initializePeerConnection = useCallback(async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      localStreamRef.current = stream;

      // Create peer connection
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });

      // Add local stream tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        remoteStreamRef.current = event.streams[0];
        setIsRemoteAudioEnabled(true);
      };

      // Handle ICE connection state changes
      pc.oniceconnectionstatechange = () => {
        console.log('ICE connection state:', pc.iceConnectionState);
        if (pc.iceConnectionState === 'connected') {
          updateCallState('connected');
          startDurationTimer();
          setConnectionQuality('excellent');
          
          // Track call quality
          if (sessionId) {
            trackVoiceCallQuality(sessionId, {
              connectionQuality: 'excellent',
              audioLevel: 0.8
            });
          }
        } else if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
          endCall('connection_failed');
        }
      };

      peerConnectionRef.current = pc;
      return pc;
    } catch (error) {
      console.error('Error initializing peer connection:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to access microphone';
      toast.error('Voice call error', {
        description: errorMessage
      });
      throw error;
    }
  }, [updateCallState, sessionId, trackVoiceCallQuality]);

  const startDurationTimer = useCallback(() => {
    callStartTimeRef.current = Date.now();
    durationIntervalRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  }, []);

  const stopDurationTimer = useCallback(() => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  }, []);

  const startCall = useCallback(async () => {
    try {
      updateCallState('connecting');
      
      // Track call start
      if (sessionId) {
        await trackVoiceCallStart(sessionId);
      }

      const pc = await initializePeerConnection();

      // Create offer
      const offer = await pc.createOffer({
        offerToReceiveAudio: true
      });
      await pc.setLocalDescription(offer);

      // In a real implementation, you would send this offer to the remote peer
      // For demo purposes, we'll simulate a successful connection
      setTimeout(() => {
        updateCallState('connected');
        toast.success('Voice call connected', {
          description: 'You are now connected to the support agent'
        });
      }, 2000);

    } catch (error) {
      console.error('Error starting call:', error);
      updateCallState('idle');
      const errorMessage = error instanceof Error ? error.message : 'Failed to start call';
      toast.error('Failed to start call', {
        description: errorMessage
      });
    }
  }, [initializePeerConnection, updateCallState, sessionId, trackVoiceCallStart]);

  const endCall = useCallback((reason: string = 'user_ended') => {
    // Calculate actual call duration
    const actualDuration = callStartTimeRef.current 
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : callDuration;

    // Track call end
    if (sessionId && actualDuration > 0) {
      trackVoiceCallEnd(sessionId, actualDuration, reason);
    }

    // Stop duration timer
    stopDurationTimer();
    setCallDuration(0);
    callStartTimeRef.current = null;

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      localStreamRef.current = null;
    }

    // Clear remote stream
    remoteStreamRef.current = null;

    updateCallState('ended');
    setTimeout(() => updateCallState('idle'), 1000);

    toast.info('Voice call ended', {
      description: `Call duration: ${Math.floor(actualDuration / 60)}:${String(actualDuration % 60).padStart(2, '0')}`
    });
  }, [updateCallState, stopDurationTimer, callDuration, sessionId, trackVoiceCallEnd]);

  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
        toast.info(audioTrack.enabled ? 'Microphone unmuted' : 'Microphone muted');
      }
    }
  }, []);

  const toggleSpeaker = useCallback(() => {
    setSpeakerEnabled(prev => !prev);
    toast.info(speakerEnabled ? 'Speaker disabled' : 'Speaker enabled');
  }, [speakerEnabled]);

  const toggleRemoteAudio = useCallback(() => {
    if (remoteStreamRef.current) {
      const audioTrack = remoteStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsRemoteAudioEnabled(audioTrack.enabled);
        toast.info(audioTrack.enabled ? 'Remote audio enabled' : 'Remote audio disabled');
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (callState !== 'idle') {
        endCall('component_unmounted');
      }
    };
  }, [callState, endCall]);

  const formatDuration = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
  }, []);

  return {
    callState,
    isConnected: callState === 'connected',
    isMuted,
    speakerEnabled,
    isRemoteAudioEnabled,
    duration: callDuration,
    connectionQuality,
    formatDuration,
    startCall,
    endCall,
    toggleMute,
    toggleSpeaker,
    toggleRemoteAudio,
    localStream: localStreamRef.current,
    remoteStream: remoteStreamRef.current
  };
};
