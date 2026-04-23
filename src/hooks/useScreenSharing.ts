
import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { useChatAnalytics } from './useChatAnalytics';

interface ScreenSharingState {
  isSharing: boolean;
  isReceiving: boolean;
  stream: MediaStream | null;
  remoteStream: MediaStream | null;
  error: string | null;
}

export const useScreenSharing = (sessionId?: string) => {
  const [state, setState] = useState<ScreenSharingState>({
    isSharing: false,
    isReceiving: false,
    stream: null,
    remoteStream: null,
    error: null
  });

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const { trackChatEvent } = useChatAnalytics();

  const startScreenSharing = useCallback(async () => {
    try {
      console.log('Starting screen sharing...');
      
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      setState(prev => ({
        ...prev,
        isSharing: true,
        stream,
        error: null
      }));

      // Track when user stops sharing via browser controls
      stream.getVideoTracks()[0].onended = () => {
        stopScreenSharing();
      };

      // Track screen sharing start
      await trackChatEvent('screen_sharing_started', {
        sessionId,
        hasAudio: stream.getAudioTracks().length > 0,
        videoSettings: stream.getVideoTracks()[0]?.getSettings()
      });

      toast.success('Screen sharing started', {
        description: 'Your screen is now being shared'
      });

      console.log('Screen sharing started successfully');
      return stream;

    } catch (error) {
      console.error('Error starting screen sharing:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Failed to start screen sharing';
      
      setState(prev => ({
        ...prev,
        error: errorMessage
      }));

      // Track screen sharing error
      await trackChatEvent('screen_sharing_error', {
        sessionId,
        error: errorMessage,
        errorType: 'start_failed'
      });

      toast.error('Screen Sharing Failed', {
        description: errorMessage
      });

      throw error;
    }
  }, [sessionId, trackChatEvent]);

  const stopScreenSharing = useCallback(async () => {
    try {
      console.log('Stopping screen sharing...');

      if (state.stream) {
        state.stream.getTracks().forEach(track => {
          track.stop();
        });
      }

      setState(prev => ({
        ...prev,
        isSharing: false,
        stream: null,
        error: null
      }));

      // Track screen sharing end
      await trackChatEvent('screen_sharing_ended', {
        sessionId,
        endReason: 'user_stopped'
      });

      toast.info('Screen sharing stopped');
      console.log('Screen sharing stopped successfully');

    } catch (error) {
      console.error('Error stopping screen sharing:', error);
      
      await trackChatEvent('screen_sharing_error', {
        sessionId,
        error: error instanceof Error ? error.message : 'Failed to stop screen sharing',
        errorType: 'stop_failed'
      });
    }
  }, [state.stream, sessionId, trackChatEvent]);

  const toggleScreenSharing = useCallback(async () => {
    if (state.isSharing) {
      await stopScreenSharing();
    } else {
      await startScreenSharing();
    }
  }, [state.isSharing, startScreenSharing, stopScreenSharing]);

  const setRemoteStream = useCallback((stream: MediaStream | null) => {
    setState(prev => ({
      ...prev,
      remoteStream: stream,
      isReceiving: !!stream
    }));

    if (stream) {
      trackChatEvent('screen_sharing_received', {
        sessionId,
        hasAudio: stream.getAudioTracks().length > 0
      });
    }
  }, [sessionId, trackChatEvent]);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
  }, [state.stream]);

  return {
    isSharing: state.isSharing,
    isReceiving: state.isReceiving,
    stream: state.stream,
    remoteStream: state.remoteStream,
    error: state.error,
    startScreenSharing,
    stopScreenSharing,
    toggleScreenSharing,
    setRemoteStream,
    cleanup
  };
};
