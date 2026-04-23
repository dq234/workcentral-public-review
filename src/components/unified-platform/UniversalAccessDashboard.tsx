import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Briefcase, 
  Eye, 
  Clock, 
  LogOut, 
  MapPin,
  Users,
  TrendingUp,
  Activity
} from 'lucide-react';
import { useUnifiedPlatform } from '@/hooks/useUnifiedPlatform';
import { useWorkspaceLocations } from '@/hooks/useWorkspaceLocations';
import { AccessSession, UniversalAccessDashboardStats } from '@/types/unified-platform';
import { formatDistanceToNow } from 'date-fns';

interface UniversalAccessDashboardProps {
  selectedLocationId?: string;
}

export const UniversalAccessDashboard: React.FC<UniversalAccessDashboardProps> = ({
  selectedLocationId
}) => {
  const { getActiveSessions, getDashboardStats, checkOutPerson, loading } = useUnifiedPlatform();
  const { locations } = useWorkspaceLocations();
  
  const [activeSessions, setActiveSessions] = useState<AccessSession[]>([]);
  const [stats, setStats] = useState<UniversalAccessDashboardStats | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const selectedLocation = selectedLocationId 
    ? locations.find(loc => loc.id === selectedLocationId)
    : null;

  useEffect(() => {
    const fetchData = async () => {
      const [sessionsData, statsData] = await Promise.all([
        getActiveSessions(selectedLocationId),
        getDashboardStats(selectedLocationId)
      ]);
      
      setActiveSessions(sessionsData);
      setStats(statsData);
    };

    fetchData();
  }, [selectedLocationId, refreshKey]);

  const handleCheckOut = async (sessionId: string) => {
    const success = await checkOutPerson(sessionId);
    if (success) {
      setRefreshKey(prev => prev + 1);
    }
  };

  const getSessionTypeIcon = (sessionType: string) => {
    switch (sessionType) {
      case 'visitor_access': return <User className="h-4 w-4" />;
      case 'client_access': return <Briefcase className="h-4 w-4" />;
      case 'prospect_tour': return <Eye className="h-4 w-4" />;
      case 'service_usage': return <Activity className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };

  const getSessionTypeBadge = (sessionType: string) => {
    switch (sessionType) {
      case 'visitor_access': return 'bg-blue-100 text-blue-800';
      case 'client_access': return 'bg-green-100 text-green-800';
      case 'prospect_tour': return 'bg-purple-100 text-purple-800';
      case 'service_usage': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSessionTypeLabel = (sessionType: string) => {
    switch (sessionType) {
      case 'visitor_access': return 'Visitor';
      case 'client_access': return 'Client';
      case 'prospect_tour': return 'Prospect';
      case 'service_usage': return 'Service';
      default: return sessionType;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Universal Access Dashboard</h1>
          {selectedLocation && (
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <MapPin className="h-4 w-4" />
              {selectedLocation.name} - {selectedLocation.address}
            </p>
          )}
        </div>
        <Button 
          variant="outline" 
          onClick={() => setRefreshKey(prev => prev + 1)}
          disabled={loading}
        >
          Refresh Data
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Visitors</CardTitle>
              <User className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.activeVisitors}</div>
              <p className="text-xs text-muted-foreground">Currently on-site</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
              <Briefcase className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.activeClients}</div>
              <p className="text-xs text-muted-foreground">Using services</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Prospects</CardTitle>
              <Eye className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.todayProspects}</div>
              <p className="text-xs text-muted-foreground">Tours & demos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Access</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.totalAccessSessions}</div>
              <p className="text-xs text-muted-foreground">Today's sessions</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Active Sessions ({activeSessions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeSessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No active sessions at the moment</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {getSessionTypeIcon(session.session_type)}
                      <Badge className={getSessionTypeBadge(session.session_type)}>
                        {getSessionTypeLabel(session.session_type)}
                      </Badge>
                    </div>
                    
                    <div>
                      <div className="font-medium">
                        {session.person_profile?.first_name} {session.person_profile?.last_name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {session.person_profile?.company && (
                          <span>{session.person_profile.company} • </span>
                        )}
                        {session.purpose_of_visit && (
                          <span>{session.purpose_of_visit} • </span>
                        )}
                        {session.host_name && (
                          <span>Host: {session.host_name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(session.check_in_time), { addSuffix: true })}
                      </div>
                      {session.location_area && (
                        <div className="text-xs text-muted-foreground">
                          Area: {session.location_area}
                        </div>
                      )}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCheckOut(session.id)}
                      disabled={loading}
                    >
                      <LogOut className="h-3 w-3 mr-1" />
                      Check Out
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Sessions */}
      {stats?.recentSessions && stats.recentSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentSessions.slice(0, 5).map((session) => (
                <div key={session.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div className="flex items-center gap-3">
                    {getSessionTypeIcon(session.session_type)}
                    <div>
                      <div className="font-medium text-sm">
                        {session.person_profile?.first_name} {session.person_profile?.last_name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {session.purpose_of_visit || session.session_type.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <Badge 
                      variant={session.status === 'active' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {session.status}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(session.check_in_time), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};