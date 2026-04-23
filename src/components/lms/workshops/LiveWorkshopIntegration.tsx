
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Video, 
  Users, 
  Calendar, 
  Settings,
  Play,
  Square,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Monitor,
  Phone
} from 'lucide-react';

interface LiveSession {
  id: string;
  title: string;
  platform: 'zoom' | 'jitsi' | 'twilio';
  status: 'scheduled' | 'live' | 'ended';
  participants: number;
  max_participants: number;
  meeting_url?: string;
  room_id?: string;
  started_at?: string;
  ended_at?: string;
}

interface PlatformConfig {
  zoom: {
    api_key?: string;
    api_secret?: string;
    account_id?: string;
  };
  jitsi: {
    domain?: string;
    room_prefix?: string;
  };
  twilio: {
    account_sid?: string;
    auth_token?: string;
    api_key?: string;
    api_secret?: string;
  };
}

export const LiveWorkshopIntegration: React.FC = () => {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [config, setConfig] = useState<PlatformConfig>({
    zoom: {},
    jitsi: { domain: 'meet.jit.si', room_prefix: 'workcentral-' },
    twilio: {}
  });
  const [selectedPlatform, setSelectedPlatform] = useState<'zoom' | 'jitsi' | 'twilio'>('jitsi');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLiveSessions();
    loadPlatformConfigs();
  }, []);

  const fetchLiveSessions = async () => {
    // No live sessions available yet
    setSessions([]);
  };

  const loadPlatformConfigs = () => {
    // In a real app, load from secure storage/database
    const savedConfig = localStorage.getItem('lms-platform-config');
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (error) {
        console.error('Error loading platform config:', error);
      }
    }
  };

  const savePlatformConfig = () => {
    try {
      localStorage.setItem('lms-platform-config', JSON.stringify(config));
      toast.success('Platform configuration saved');
    } catch (error) {
      console.error('Error saving platform config:', error);
      toast.error('Failed to save configuration');
    }
  };

  const createMeeting = async (platform: string, title: string) => {
    setLoading(true);
    try {
      let meetingData: Partial<LiveSession>;

      switch (platform) {
        case 'zoom':
          // In a real app, call Zoom API
          meetingData = {
            platform: 'zoom',
            meeting_url: `https://zoom.us/j/${Math.random().toString().slice(2, 11)}`,
            status: 'scheduled'
          };
          break;
          
        case 'jitsi':
          const roomId = `${config.jitsi.room_prefix}${Date.now()}`;
          meetingData = {
            platform: 'jitsi',
            room_id: roomId,
            meeting_url: `https://${config.jitsi.domain}/${roomId}`,
            status: 'scheduled'
          };
          break;
          
        case 'twilio':
          // In a real app, call Twilio Video API
          meetingData = {
            platform: 'twilio',
            room_id: `room_${Date.now()}`,
            status: 'scheduled'
          };
          break;
          
        default:
          throw new Error('Unsupported platform');
      }

      const newSession: LiveSession = {
        id: Date.now().toString(),
        title,
        participants: 0,
        max_participants: 100,
        ...meetingData
      } as LiveSession;

      setSessions(prev => [...prev, newSession]);
      toast.success(`${platform} meeting created successfully`);
    } catch (error) {
      console.error('Error creating meeting:', error);
      toast.error('Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  const startSession = async (sessionId: string) => {
    try {
      setSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, status: 'live', started_at: new Date().toISOString() }
          : session
      ));
      toast.success('Session started');
    } catch (error) {
      console.error('Error starting session:', error);
      toast.error('Failed to start session');
    }
  };

  const endSession = async (sessionId: string) => {
    try {
      setSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, status: 'ended', ended_at: new Date().toISOString() }
          : session
      ));
      toast.success('Session ended');
    } catch (error) {
      console.error('Error ending session:', error);
      toast.error('Failed to end session');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-500';
      case 'scheduled': return 'bg-blue-500';
      case 'ended': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'zoom': return <Video className="h-4 w-4" />;
      case 'jitsi': return <Monitor className="h-4 w-4" />;
      case 'twilio': return <Phone className="h-4 w-4" />;
      default: return <Video className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Video className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Live Workshop Integration</h2>
      </div>

      {/* Platform Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Platform Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Select Platform</Label>
            <Select value={selectedPlatform} onValueChange={(value: any) => setSelectedPlatform(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="jitsi">Jitsi Meet (Free)</SelectItem>
                <SelectItem value="zoom">Zoom</SelectItem>
                <SelectItem value="twilio">Twilio Video</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedPlatform === 'zoom' && (
            <div className="space-y-3">
              <div>
                <Label>Zoom API Key</Label>
                <Input
                  type="password"
                  value={config.zoom.api_key || ''}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    zoom: { ...prev.zoom, api_key: e.target.value }
                  }))}
                  placeholder="Your Zoom API Key"
                />
              </div>
              <div>
                <Label>Zoom API Secret</Label>
                <Input
                  type="password"
                  value={config.zoom.api_secret || ''}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    zoom: { ...prev.zoom, api_secret: e.target.value }
                  }))}
                  placeholder="Your Zoom API Secret"
                />
              </div>
            </div>
          )}

          {selectedPlatform === 'jitsi' && (
            <div className="space-y-3">
              <div>
                <Label>Jitsi Domain</Label>
                <Input
                  value={config.jitsi.domain || ''}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    jitsi: { ...prev.jitsi, domain: e.target.value }
                  }))}
                  placeholder="meet.jit.si"
                />
              </div>
              <div>
                <Label>Room Prefix</Label>
                <Input
                  value={config.jitsi.room_prefix || ''}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    jitsi: { ...prev.jitsi, room_prefix: e.target.value }
                  }))}
                  placeholder="workcentral-"
                />
              </div>
            </div>
          )}

          {selectedPlatform === 'twilio' && (
            <div className="space-y-3">
              <div>
                <Label>Account SID</Label>
                <Input
                  type="password"
                  value={config.twilio.account_sid || ''}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    twilio: { ...prev.twilio, account_sid: e.target.value }
                  }))}
                  placeholder="Your Twilio Account SID"
                />
              </div>
              <div>
                <Label>Auth Token</Label>
                <Input
                  type="password"
                  value={config.twilio.auth_token || ''}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    twilio: { ...prev.twilio, auth_token: e.target.value }
                  }))}
                  placeholder="Your Twilio Auth Token"
                />
              </div>
            </div>
          )}

          <Button onClick={savePlatformConfig}>
            Save Configuration
          </Button>

          <Button 
            onClick={() => createMeeting(selectedPlatform, `Test Meeting - ${new Date().toLocaleString()}`)}
            disabled={loading}
          >
            {loading ? 'Creating...' : `Create Test ${selectedPlatform} Meeting`}
          </Button>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Live Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No active sessions. Create a meeting to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {sessions.map(session => (
                <div key={session.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getPlatformIcon(session.platform)}
                        <h3 className="font-medium">{session.title}</h3>
                        <Badge className={getStatusColor(session.status)}>
                          {session.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Platform: {session.platform.charAt(0).toUpperCase() + session.platform.slice(1)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Participants: {session.participants}/{session.max_participants}
                      </p>
                      {session.meeting_url && (
                        <p className="text-sm text-blue-600 break-all">
                          {session.meeting_url}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {session.status === 'scheduled' && (
                        <Button
                          size="sm"
                          onClick={() => startSession(session.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Start
                        </Button>
                      )}
                      {session.status === 'live' && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => endSession(session.id)}
                        >
                          <Square className="h-4 w-4 mr-1" />
                          End
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
