import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  PhoneOff, 
  Settings, 
  Users, 
  Share, 
  MessageSquare,
  MoreVertical,
  Calendar,
  Clock,
  Link,
  Copy,
  Monitor
} from 'lucide-react';
import { toast } from 'sonner';

interface Meeting {
  id: string;
  title: string;
  startTime: string;
  duration: number;
  participants: Participant[];
  status: 'scheduled' | 'ongoing' | 'ended';
  recordingEnabled: boolean;
  meetingUrl: string;
}

interface Participant {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isHost: boolean;
  isOnline: boolean;
  audioEnabled: boolean;
  videoEnabled: boolean;
  isScreenSharing: boolean;
}

const VideoConferencing: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  
  const [meetings, setMeetings] = useState<Meeting[]>([
    {
      id: '1',
      title: 'Weekly Team Standup',
      startTime: '2024-01-22T10:00:00Z',
      duration: 30,
      status: 'scheduled',
      recordingEnabled: true,
      meetingUrl: 'https://meet.workcentral.com/room/abc123',
      participants: [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@company.com',
          isHost: true,
          isOnline: true,
          audioEnabled: true,
          videoEnabled: true,
          isScreenSharing: false
        },
        {
          id: '2',
          name: 'Jane Smith',
          email: 'jane@company.com',
          isHost: false,
          isOnline: true,
          audioEnabled: true,
          videoEnabled: false,
          isScreenSharing: false
        }
      ]
    },
    {
      id: '2',
      title: 'Client Presentation',
      startTime: '2024-01-22T14:00:00Z',
      duration: 60,
      status: 'ongoing',
      recordingEnabled: true,
      meetingUrl: 'https://meet.workcentral.com/room/xyz789',
      participants: [
        {
          id: '3',
          name: 'Alice Johnson',
          email: 'alice@company.com',
          isHost: true,
          isOnline: true,
          audioEnabled: true,
          videoEnabled: true,
          isScreenSharing: true
        }
      ]
    }
  ]);

  const [activeTab, setActiveTab] = useState<'meetings' | 'join' | 'schedule'>('meetings');

  useEffect(() => {
    // Initialize video when component mounts
    if (videoRef.current) {
      // This would normally connect to a WebRTC service
      // For demo, we'll use a placeholder
    }
  }, []);

  const startMeeting = (meeting: Meeting) => {
    setIsInMeeting(true);
    setMeetings(prev => prev.map(m => 
      m.id === meeting.id ? { ...m, status: 'ongoing' as const } : m
    ));
    toast.success(`Joined ${meeting.title}`);
  };

  const endMeeting = () => {
    setIsInMeeting(false);
    setIsVideoEnabled(true);
    setIsAudioEnabled(true);
    setIsScreenSharing(false);
    setShowChat(false);
    toast.success('Meeting ended');
  };

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
    toast.success(isVideoEnabled ? 'Video disabled' : 'Video enabled');
  };

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled);
    toast.success(isAudioEnabled ? 'Microphone muted' : 'Microphone unmuted');
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    toast.success(isScreenSharing ? 'Screen sharing stopped' : 'Screen sharing started');
  };

  const copyMeetingLink = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('Meeting link copied to clipboard');
  };

  const generateMeetingLink = () => {
    const roomId = Math.random().toString(36).substring(2, 8);
    return `https://meet.workcentral.com/room/${roomId}`;
  };

  if (isInMeeting) {
    return (
      <div className="fixed inset-0 bg-gray-900 z-50">
        <div className="flex flex-col h-full">
          {/* Video Grid */}
          <div className="flex-1 relative bg-gray-800">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 h-full">
              {/* Main video */}
              <div className="col-span-2 md:col-span-2 lg:col-span-3 bg-gray-700 rounded-lg relative overflow-hidden">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  poster="/placeholder.svg"
                />
                {!isVideoEnabled && (
                  <div className="absolute inset-0 bg-gray-600 flex items-center justify-center">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                  </div>
                )}
                <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                  You
                </div>
              </div>
              
              {/* Participant videos */}
              {meetings.find(m => m.status === 'ongoing')?.participants.map((participant) => (
                <div key={participant.id} className="bg-gray-700 rounded-lg relative overflow-hidden aspect-video">
                  {participant.videoEnabled ? (
                    <div className="w-full h-full bg-gray-600" />
                  ) : (
                    <div className="w-full h-full bg-gray-600 flex items-center justify-center">
                      <Avatar>
                        <AvatarImage src={participant.avatar} />
                        <AvatarFallback>
                          {participant.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                    {participant.name}
                  </div>
                  {!participant.audioEnabled && (
                    <div className="absolute top-2 right-2">
                      <MicOff className="h-4 w-4 text-red-400" />
                    </div>
                  )}
                  {participant.isScreenSharing && (
                    <div className="absolute top-2 left-2">
                      <Monitor className="h-4 w-4 text-green-400" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* Controls */}
          <div className="bg-gray-900 p-4">
            <div className="flex items-center justify-center space-x-4">
              <Button
                size="lg"
                variant={isAudioEnabled ? "secondary" : "destructive"}
                onClick={toggleAudio}
                className="rounded-full w-12 h-12"
              >
                {isAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </Button>
              
              <Button
                size="lg"
                variant={isVideoEnabled ? "secondary" : "destructive"}
                onClick={toggleVideo}
                className="rounded-full w-12 h-12"
              >
                {isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </Button>
              
              <Button
                size="lg"
                variant={isScreenSharing ? "default" : "secondary"}
                onClick={toggleScreenShare}
                className="rounded-full w-12 h-12"
              >
                <Share className="h-5 w-5" />
              </Button>
              
              <Button
                size="lg"
                variant="secondary"
                onClick={() => setShowChat(!showChat)}
                className="rounded-full w-12 h-12"
              >
                <MessageSquare className="h-5 w-5" />
              </Button>
              
              <Button
                size="lg"
                variant="destructive"
                onClick={endMeeting}
                className="rounded-full w-12 h-12"
              >
                <PhoneOff className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Chat Sidebar */}
        {showChat && (
          <div className="fixed right-0 top-0 bottom-0 w-80 bg-white border-l shadow-lg z-10">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Meeting Chat</h3>
            </div>
            <div className="flex-1 p-4">
              <p className="text-sm text-muted-foreground">Chat functionality being developed...</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Video Conferencing</h1>
          <p className="text-muted-foreground">
            Host and join video meetings with your team
          </p>
        </div>
        <Button onClick={() => setActiveTab('schedule')}>
          <Calendar className="h-4 w-4 mr-2" />
          Schedule Meeting
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {meetings.filter(m => m.status === 'ongoing').length}
              </div>
              <div className="text-sm text-muted-foreground">Active Meetings</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {meetings.filter(m => m.status === 'scheduled').length}
              </div>
              <div className="text-sm text-muted-foreground">Scheduled</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {meetings.reduce((sum, m) => sum + m.participants.length, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Participants</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {meetings.filter(m => m.recordingEnabled).length}
              </div>
              <div className="text-sm text-muted-foreground">Recordings</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex space-x-4 border-b">
        <Button
          variant={activeTab === 'meetings' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('meetings')}
        >
          My Meetings
        </Button>
        <Button
          variant={activeTab === 'join' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('join')}
        >
          Join Meeting
        </Button>
        <Button
          variant={activeTab === 'schedule' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('schedule')}
        >
          Schedule Meeting
        </Button>
      </div>

      {activeTab === 'meetings' && (
        <div className="space-y-4">
          {meetings.map((meeting) => (
            <Card key={meeting.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Video className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{meeting.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{new Date(meeting.startTime).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{meeting.participants.length} participants</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge
                      variant={
                        meeting.status === 'ongoing' 
                          ? 'default' 
                          : meeting.status === 'scheduled' 
                          ? 'secondary' 
                          : 'outline'
                      }
                    >
                      {meeting.status}
                    </Badge>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyMeetingLink(meeting.meetingUrl)}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy Link
                    </Button>
                    
                    <Button
                      size="sm"
                      onClick={() => startMeeting(meeting)}
                      disabled={meeting.status === 'ended'}
                    >
                      {meeting.status === 'ongoing' ? 'Rejoin' : 'Start'}
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4 flex space-x-2">
                  {meeting.participants.map((participant) => (
                    <div key={participant.id} className="flex items-center space-x-1">
                      <Avatar className="w-6 h-6">
                        <AvatarImage src={participant.avatar} />
                        <AvatarFallback className="text-xs">
                          {participant.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      {participant.isHost && (
                        <Badge variant="outline" className="text-xs">Host</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'join' && (
        <Card>
          <CardHeader>
            <CardTitle>Join a Meeting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Meeting ID or URL</Label>
              <Input placeholder="Enter meeting ID or paste meeting URL" />
            </div>
            <div className="space-y-2">
              <Label>Your Name</Label>
              <Input placeholder="Enter your name" />
            </div>
            <div className="flex justify-end">
              <Button>Join Meeting</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'schedule' && (
        <Card>
          <CardHeader>
            <CardTitle>Schedule New Meeting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Meeting Title</Label>
                <Input placeholder="Weekly team standup" />
              </div>
              <div className="space-y-2">
                <Label>Duration (minutes)</Label>
                <Input type="number" placeholder="30" />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="datetime-local" />
              </div>
              <div className="space-y-2">
                <Label>Meeting URL</Label>
                <div className="flex space-x-2">
                  <Input value={generateMeetingLink()} readOnly />
                  <Button variant="outline" onClick={() => copyMeetingLink(generateMeetingLink())}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Participants (email addresses)</Label>
              <Input placeholder="john@company.com, jane@company.com" />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline">Save as Draft</Button>
              <Button>Schedule Meeting</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VideoConferencing;