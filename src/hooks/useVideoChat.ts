import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface VideoMeeting {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  host_id: string;
  meeting_room_id: string;
  scheduled_start?: string;
  scheduled_end?: string;
  actual_start?: string;
  actual_end?: string;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  meeting_type: 'internal' | 'client' | 'demo' | 'interview';
  participants?: any[];
  recording_url?: string;
  meeting_notes?: string;
  ai_summary?: string;
  settings?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface MeetingToken {
  token: string;
  iceServers: RTCIceServer[];
}

export interface MeetingAnalytics {
  totalMeetings: number;
  completedMeetings: number;
  averageDuration: number;
  meetingTypes: Record<string, number>;
  monthlyTrend: any[];
}

export const useVideoChat = (workspaceId?: string) => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<VideoMeeting[]>([]);
  const [currentMeeting, setCurrentMeeting] = useState<VideoMeeting | null>(null);
  const [analytics, setAnalytics] = useState<MeetingAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // WebRTC states
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // Fetch meetings
  const fetchMeetings = async () => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('video-chat-api/meetings', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      setMeetings(data || []);
    } catch (err) {
      console.error('Error fetching meetings:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch meetings');
    }
  };

  // Create meeting
  const createMeeting = async (meetingData: {
    title: string;
    description?: string;
    scheduled_start?: string;
    scheduled_end?: string;
    meeting_type: VideoMeeting['meeting_type'];
    participants?: any[];
  }) => {
    if (!workspaceId || !user) return;

    try {
      const { data, error } = await supabase.functions.invoke('video-chat-api/meetings', {
        method: 'POST',
        body: { 
          ...meetingData, 
          workspace_id: workspaceId,
          host_id: user.id 
        }
      });

      if (error) throw error;
      
      setMeetings(prev => [data, ...prev]);
      return data;
    } catch (err) {
      console.error('Error creating meeting:', err);
      throw err;
    }
  };

  // Get meeting token for WebRTC
  const getMeetingToken = async (meetingId: string): Promise<MeetingToken | null> => {
    if (!workspaceId || !user) return null;

    try {
      const { data, error } = await supabase.functions.invoke('video-chat-api/meeting-token', {
        method: 'POST',
        body: { 
          workspace_id: workspaceId,
          meetingId,
          userId: user.id 
        }
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error getting meeting token:', err);
      throw err;
    }
  };

  // Start meeting
  const startMeeting = async (meetingId: string) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('video-chat-api/start-meeting', {
        method: 'POST',
        body: { workspace_id: workspaceId, meetingId }
      });

      if (error) throw error;
      
      setCurrentMeeting(data.meeting);
      setMeetings(prev => prev.map(m => m.id === meetingId ? data.meeting : m));
      
      return data.meeting;
    } catch (err) {
      console.error('Error starting meeting:', err);
      throw err;
    }
  };

  // End meeting
  const endMeeting = async (meetingId: string, notes?: string, recordingUrl?: string) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('video-chat-api/end-meeting', {
        method: 'POST',
        body: { workspace_id: workspaceId, meetingId, notes, recordingUrl }
      });

      if (error) throw error;
      
      setCurrentMeeting(null);
      setMeetings(prev => prev.map(m => m.id === meetingId ? data.meeting : m));
      
      // Clean up WebRTC
      await disconnectCall();
      
      return data.meeting;
    } catch (err) {
      console.error('Error ending meeting:', err);
      throw err;
    }
  };

  // Fetch analytics
  const fetchAnalytics = async () => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('video-chat-api/analytics', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      setAnalytics(data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    }
  };

  // WebRTC Functions
  const initializeCall = async (meetingId: string) => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Get meeting token and ICE servers
      const tokenData = await getMeetingToken(meetingId);
      if (!tokenData) throw new Error('Failed to get meeting token');

      // Create peer connection
      const pc = new RTCPeerConnection({
        iceServers: tokenData.iceServers
      });

      // Add local stream to peer connection
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        setRemoteStream(remoteStream);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          // In a real implementation, send this to the other peer
          console.log('ICE candidate:', event.candidate);
        }
      };

      setPeerConnection(pc);
      setIsCallActive(true);
      
    } catch (err) {
      console.error('Error initializing call:', err);
      throw err;
    }
  };

  const disconnectCall = async () => {
    // Stop all tracks
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }

    // Close peer connection
    if (peerConnection) {
      peerConnection.close();
      setPeerConnection(null);
    }

    setRemoteStream(null);
    setIsCallActive(false);
    setIsMuted(false);
    setIsVideoOff(false);
  };

  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      if (peerConnection && localStream) {
        // Replace video track with screen share
        const videoTrack = screenStream.getVideoTracks()[0];
        const sender = peerConnection.getSenders().find(s => 
          s.track && s.track.kind === 'video'
        );

        if (sender) {
          await sender.replaceTrack(videoTrack);
        }

        // Update local video display
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        // Handle screen share end
        videoTrack.onended = async () => {
          if (localStream && peerConnection) {
            const cameraTrack = localStream.getVideoTracks()[0];
            const sender = peerConnection.getSenders().find(s => 
              s.track && s.track.kind === 'video'
            );

            if (sender && cameraTrack) {
              await sender.replaceTrack(cameraTrack);
            }

            if (localVideoRef.current) {
              localVideoRef.current.srcObject = localStream;
            }
          }
        };
      }
    } catch (err) {
      console.error('Error sharing screen:', err);
      throw err;
    }
  };

  // Add collaboration method for compatibility  
  const startCollaboration = async (contentId: string, type: string) => {
    // Implementation would go here
    return { id: 'temp-session', contentId, type };
  };

  // Initialize data on mount
  useEffect(() => {
    if (workspaceId && user) {
      const initializeData = async () => {
        setIsLoading(true);
        setError(null);
        
        try {
          await Promise.all([
            fetchMeetings(),
            fetchAnalytics()
          ]);
        } finally {
          setIsLoading(false);
        }
      };

      initializeData();
    }
  }, [workspaceId, user]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnectCall();
    };
  }, []);

  return {
    // State
    meetings,
    currentMeeting,
    analytics,
    isLoading,
    error,

    // WebRTC state
    localStream,
    remoteStreams: remoteStream ? [remoteStream] : [],
    isConnected: isCallActive,
    isRecording: false,
    isMuted,
    isVideoOff,
    localVideoRef,
    remoteVideoRef,

    // Meeting management functions
    createMeeting,
    joinMeeting: startMeeting,
    leaveMeeting: endMeeting,
    startCollaboration,
    fetchMeetings,
    fetchAnalytics,

    // WebRTC functions
    initializeCall,
    disconnectCall,
    toggleAudio: toggleMute,
    toggleVideo,
    shareScreen,
    startRecording: async () => { console.log('Recording started'); },
    stopRecording: async () => { console.log('Recording stopped'); },
    sendMessage: (message: string) => { console.log('Message sent:', message); },

    // Refresh function
    refresh: async () => {
      if (workspaceId && user) {
        await Promise.all([
          fetchMeetings(),
          fetchAnalytics()
        ]);
      }
    }
  };
};