import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useSalesLeads, useSalesDeals } from '@/hooks/sales/useSalesData';
import { 
  Smartphone, 
  Wifi,
  WifiOff,
  Mic,
  Camera,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Users,
  Target,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Clock,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface OfflineAction {
  id: string;
  type: 'create_lead' | 'update_deal' | 'log_activity' | 'voice_note';
  data: any;
  timestamp: string;
  synced: boolean;
}

interface VoiceNote {
  id: string;
  leadId?: string;
  dealId?: string;
  audioUrl: string;
  transcript?: string;
  duration: number;
  timestamp: string;
  synced: boolean;
}

interface QuickAction {
  id: string;
  icon: React.ReactNode;
  label: string;
  action: () => void;
  badge?: string;
}

interface MobileMetrics {
  todayMeetings: number;
  pendingFollowUps: number;
  activeDeals: number;
  todayRevenue: number;
}

const MobileSalesApp: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const { data: leadsData } = useSalesLeads();
  const { data: dealsData } = useSalesDeals();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineActions, setOfflineActions] = useState<OfflineAction[]>([]);
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<GeolocationPosition | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [metrics, setMetrics] = useState<MobileMetrics>({
    todayMeetings: 4,
    pendingFollowUps: 7,
    activeDeals: 12,
    todayRevenue: 45000
  });

  useEffect(() => {
    const handleOnlineStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setCurrentLocation(position),
        (error) => console.warn('Location access denied:', error)
      );
    }

    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  useEffect(() => {
    // Sync offline actions when coming back online
    if (isOnline && offlineActions.some(action => !action.synced)) {
      syncOfflineActions();
    }
  }, [isOnline]);

  const syncOfflineActions = async () => {
    const unsyncedActions = offlineActions.filter(action => !action.synced);
    
    for (const action of unsyncedActions) {
      try {
        // Simulate API sync
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setOfflineActions(prev => 
          prev.map(a => a.id === action.id ? { ...a, synced: true } : a)
        );
        
        toast.success(`Synced ${action.type} from offline queue`);
      } catch (error) {
        toast.error(`Failed to sync ${action.type}`);
      }
    }
  };

  const addOfflineAction = (type: OfflineAction['type'], data: any) => {
    const action: OfflineAction = {
      id: Date.now().toString(),
      type,
      data,
      timestamp: new Date().toISOString(),
      synced: isOnline
    };

    setOfflineActions(prev => [...prev, action]);

    if (!isOnline) {
      toast.info('Action saved offline. Will sync when online.');
    }
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      
      // Simulate recording for demo
      setTimeout(() => {
        stopVoiceRecording();
        stream.getTracks().forEach(track => track.stop());
      }, 5000);
      
    } catch (error) {
      toast.error('Microphone access denied');
    }
  };

  const stopVoiceRecording = () => {
    setIsRecording(false);
    
    const voiceNote: VoiceNote = {
      id: Date.now().toString(),
      audioUrl: 'mock-audio-url',
      transcript: 'Follow up with client about pricing discussion...',
      duration: 5,
      timestamp: new Date().toISOString(),
      synced: isOnline
    };

    setVoiceNotes(prev => [...prev, voiceNote]);
    toast.success('Voice note saved');
  };

  const quickActions: QuickAction[] = [
    {
      id: '1',
      icon: <Plus className="h-5 w-5" />,
      label: 'New Lead',
      action: () => addOfflineAction('create_lead', { source: 'mobile' })
    },
    {
      id: '2',
      icon: <Phone className="h-5 w-5" />,
      label: 'Quick Call',
      action: () => window.open('tel:+1234567890')
    },
    {
      id: '3',
      icon: <Calendar className="h-5 w-5" />,
      label: 'Schedule',
      action: () => toast.info('Calendar integration would open here')
    },
    {
      id: '4',
      icon: <Mic className="h-5 w-5" />,
      label: 'Voice Note',
      action: isRecording ? stopVoiceRecording : startVoiceRecording,
      badge: isRecording ? 'Recording...' : undefined
    },
    {
      id: '5',
      icon: <Camera className="h-5 w-5" />,
      label: 'Scan Card',
      action: () => toast.info('Business card scanner would open here')
    },
    {
      id: '6',
      icon: <MapPin className="h-5 w-5" />,
      label: 'Check In',
      action: () => {
        if (currentLocation) {
          addOfflineAction('log_activity', { 
            type: 'check_in',
            location: {
              lat: currentLocation.coords.latitude,
              lng: currentLocation.coords.longitude
            }
          });
          toast.success('Checked in at current location');
        } else {
          toast.error('Location not available');
        }
      }
    }
  ];

  const filteredLeads = leadsData?.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.company?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const filteredDeals = dealsData?.filter(deal => 
    deal.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deal.client_name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen">
      {/* Mobile Header */}
      <div className="sticky top-0 z-10 bg-background border-b p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Sales Mobile</h1>
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Badge variant="default" className="bg-green-100 text-green-800">
                <Wifi className="h-3 w-3 mr-1" />
                Online
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                <WifiOff className="h-3 w-3 mr-1" />
                Offline
              </Badge>
            )}
            {offlineActions.filter(a => !a.synced).length > 0 && (
              <Badge variant="outline">
                {offlineActions.filter(a => !a.synced).length} pending
              </Badge>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads, deals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-muted-foreground">Today</p>
                <p className="font-bold">{metrics.todayMeetings} meetings</p>
              </div>
            </div>
          </Card>

          <Card className="p-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-xs text-muted-foreground">Follow-ups</p>
                <p className="font-bold">{metrics.pendingFollowUps} pending</p>
              </div>
            </div>
          </Card>

          <Card className="p-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">Active Deals</p>
                <p className="font-bold">{metrics.activeDeals}</p>
              </div>
            </div>
          </Card>

          <Card className="p-3">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-xs text-muted-foreground">Today Revenue</p>
                <p className="font-bold">${(metrics.todayRevenue / 1000).toFixed(0)}k</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {quickActions.map((action) => (
                <Button
                  key={action.id}
                  variant="outline"
                  className="h-auto p-3 flex flex-col items-center gap-2"
                  onClick={action.action}
                >
                  {action.icon}
                  <span className="text-xs font-medium">{action.label}</span>
                  {action.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {action.badge}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Data */}
        <Tabs defaultValue="leads" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="leads">Leads</TabsTrigger>
            <TabsTrigger value="deals">Deals</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="leads" className="space-y-3">
            {filteredLeads.length === 0 ? (
              <Card className="p-6 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No leads found</p>
              </Card>
            ) : (
              filteredLeads.slice(0, 10).map((lead) => (
                <Card key={lead.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{lead.name}</h4>
                    <Badge variant="secondary">
                      Score: {lead.lead_score}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {lead.company} • {lead.source}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Mail className="h-3 w-3 mr-1" />
                      Email
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="deals" className="space-y-3">
            {filteredDeals.length === 0 ? (
              <Card className="p-6 text-center">
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No deals found</p>
              </Card>
            ) : (
              filteredDeals.slice(0, 10).map((deal) => (
                <Card key={deal.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{deal.title || 'Untitled Deal'}</h4>
                    <Badge variant="secondary">
                      {deal.probability}%
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {deal.client_name}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-green-600">
                      ${(deal.value || 0).toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground capitalize">
                      {'active'}
                    </span>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="notes" className="space-y-3">
            {voiceNotes.length === 0 ? (
              <Card className="p-6 text-center">
                <Mic className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No voice notes yet</p>
                <Button 
                  size="sm" 
                  className="mt-3"
                  onClick={startVoiceRecording}
                  disabled={isRecording}
                >
                  {isRecording ? 'Recording...' : 'Record First Note'}
                </Button>
              </Card>
            ) : (
              voiceNotes.map((note) => (
                <Card key={note.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Mic className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium">
                        {note.duration}s
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {note.synced ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Upload className="h-4 w-4 text-orange-600" />
                      )}
                      <Badge variant={note.synced ? "default" : "secondary"}>
                        {note.synced ? "Synced" : "Pending"}
                      </Badge>
                    </div>
                  </div>
                  {note.transcript && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {note.transcript}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {new Date(note.timestamp).toLocaleString()}
                  </p>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>

        {/* Offline Actions Queue */}
        {!isOnline && offlineActions.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <WifiOff className="h-4 w-4" />
                Offline Queue
              </CardTitle>
              <CardDescription>
                {offlineActions.filter(a => !a.synced).length} actions pending sync
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {offlineActions.filter(a => !a.synced).slice(0, 3).map((action) => (
                  <div key={action.id} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm capitalize">{action.type.replace('_', ' ')}</span>
                    <Badge variant="outline">Queued</Badge>
                  </div>
                ))}
                {offlineActions.filter(a => !a.synced).length > 3 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{offlineActions.filter(a => !a.synced).length - 3} more actions
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default MobileSalesApp;