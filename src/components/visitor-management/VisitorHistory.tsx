import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  History, Search, Clock, MapPin, User, Building2, 
  Calendar, Phone, Mail, Filter, Download, Eye
} from 'lucide-react';
import { useEnhancedVisitorSystem } from '@/hooks/useEnhancedVisitorSystem';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface VisitorWithVisits {
  id: string;
  phone_number?: string;
  email?: string;
  first_name: string;
  last_name: string;
  company?: string;
  qr_code: string;
  visit_count: number;
  last_visit_at?: string;
  recent_visits?: {
    id: string;
    location_id: string;
    host_name?: string;
    purpose_of_visit: string;
    visitor_type: string;
    check_in_time: string;
    check_out_time?: string;
    status: string;
    badge_number?: string;
  }[];
}

export const VisitorHistory = () => {
  const [searchInput, setSearchInput] = useState('');
  const [visitors, setVisitors] = useState<VisitorWithVisits[]>([]);
  const [selectedVisitor, setSelectedVisitor] = useState<VisitorWithVisits | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'search' | 'details'>('search');

  const { getVisitorHistory } = useEnhancedVisitorSystem();

  // Search visitors with visit history
  const searchVisitors = async () => {
    if (!searchInput.trim()) return;

    setIsLoading(true);
    try {
      // Search for visitors
      const { data: visitorData, error: visitorError } = await supabase
        .from('visitor_profiles')
        .select('*')
        .or(`first_name.ilike.%${searchInput}%,last_name.ilike.%${searchInput}%,email.ilike.%${searchInput}%,phone_number.ilike.%${searchInput}%,company.ilike.%${searchInput}%`)
        .order('last_visit_at', { ascending: false, nullsFirst: false })
        .limit(20);

      if (visitorError) {
        console.error('Error searching visitors:', visitorError);
        return;
      }

      // Get recent visits for each visitor
      const visitorsWithVisits = await Promise.all(
        (visitorData || []).map(async (visitor) => {
          const { data: visits } = await supabase
            .from('visitor_visits')
            .select('*')
            .eq('visitor_profile_id', visitor.id)
            .order('check_in_time', { ascending: false })
            .limit(5);

          return {
            ...visitor,
            recent_visits: visits || []
          };
        })
      );

      setVisitors(visitorsWithVisits);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // View detailed history for a visitor
  const viewVisitorDetails = async (visitor: VisitorWithVisits) => {
    setSelectedVisitor(visitor);
    setViewMode('details');

    try {
      // Get full visit history
      const visits = await getVisitorHistory(visitor.id, 50);
      setSelectedVisitor(prev => prev ? { ...prev, recent_visits: visits } : null);
    } catch (error) {
      console.error('Error fetching visitor details:', error);
    }
  };

  // Handle search on Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      searchVisitors();
    }
  };

  // Get status badge variant
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'checked_in': return 'default';
      case 'checked_out': return 'secondary';
      case 'overstayed': return 'destructive';
      default: return 'outline';
    }
  };

  // Format duration
  const formatDuration = (checkIn: string, checkOut?: string) => {
    const start = new Date(checkIn);
    const end = checkOut ? new Date(checkOut) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  if (viewMode === 'details' && selectedVisitor) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <Button 
          variant="outline" 
          onClick={() => { setViewMode('search'); setSelectedVisitor(null); }}
        >
          ← Back to Search
        </Button>

        {/* Visitor Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {selectedVisitor.first_name} {selectedVisitor.last_name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Email</Label>
                <div className="text-sm">{selectedVisitor.email || 'N/A'}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Phone</Label>
                <div className="text-sm">{selectedVisitor.phone_number || 'N/A'}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Company</Label>
                <div className="text-sm">{selectedVisitor.company || 'N/A'}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Total Visits</Label>
                <div className="text-sm font-medium">{selectedVisitor.visit_count}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">QR Code</Label>
                <div className="text-sm font-mono">{selectedVisitor.qr_code}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Last Visit</Label>
                <div className="text-sm">
                  {selectedVisitor.last_visit_at 
                    ? format(new Date(selectedVisitor.last_visit_at), 'MMM dd, yyyy')
                    : 'Never'
                  }
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Visit History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Visit History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedVisitor.recent_visits?.map((visit) => (
                <div key={visit.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusVariant(visit.status)}>
                        {visit.status.replace('_', ' ')}
                      </Badge>
                      {visit.badge_number && (
                        <Badge variant="outline">Badge: {visit.badge_number}</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(visit.check_in_time), 'MMM dd, yyyy HH:mm')}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Purpose</Label>
                      <div>{visit.purpose_of_visit}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Host</Label>
                      <div>{visit.host_name || 'N/A'}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Type</Label>
                      <div className="capitalize">{visit.visitor_type}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Duration</Label>
                      <div>{formatDuration(visit.check_in_time, visit.check_out_time)}</div>
                    </div>
                  </div>

                  {visit.check_out_time && (
                    <div className="text-xs text-muted-foreground">
                      Checked out: {format(new Date(visit.check_out_time), 'MMM dd, yyyy HH:mm')}
                    </div>
                  )}
                </div>
              ))}

              {(!selectedVisitor.recent_visits || selectedVisitor.recent_visits.length === 0) && (
                <div className="text-center py-8 text-muted-foreground">
                  No visit history found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Visitor History & Analytics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="search">Search Visitors</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="search"
                placeholder="Search by name, email, phone, or company..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <Button onClick={searchVisitors} disabled={isLoading || !searchInput.trim()}>
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>

          {/* Search Results */}
          {visitors.length > 0 && (
            <div className="space-y-4">
              <Separator />
              <Label>Search Results ({visitors.length})</Label>
              
              <div className="space-y-3">
                {visitors.map((visitor) => (
                  <div
                    key={visitor.id}
                    className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-medium">
                            {visitor.first_name} {visitor.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-3">
                            {visitor.email && (
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {visitor.email}
                              </span>
                            )}
                            {visitor.phone_number && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {visitor.phone_number}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {visitor.visit_count} visits
                        </Badge>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => viewVisitorDetails(visitor)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View History
                        </Button>
                      </div>
                    </div>

                    {visitor.company && (
                      <div className="text-sm text-muted-foreground mb-2">
                        <Building2 className="h-3 w-3 inline mr-1" />
                        {visitor.company}
                      </div>
                    )}

                    {visitor.last_visit_at && (
                      <div className="text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 inline mr-1" />
                        Last visit: {format(new Date(visitor.last_visit_at), 'MMM dd, yyyy HH:mm')}
                      </div>
                    )}

                    {/* Recent Visits Preview */}
                    {visitor.recent_visits && visitor.recent_visits.length > 0 && (
                      <div className="mt-2 pt-2 border-t">
                        <Label className="text-xs text-muted-foreground">Recent Visits:</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {visitor.recent_visits.slice(0, 3).map((visit) => (
                            <Badge key={visit.id} variant="outline" className="text-xs">
                              {visit.purpose_of_visit} - {format(new Date(visit.check_in_time), 'MMM dd')}
                            </Badge>
                          ))}
                          {visitor.recent_visits.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{visitor.recent_visits.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {searchInput && visitors.length === 0 && !isLoading && (
            <div className="text-center py-8 text-muted-foreground">
              No visitors found matching your search
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};