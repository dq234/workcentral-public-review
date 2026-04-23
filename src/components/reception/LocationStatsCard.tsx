
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, UserCheck, UserX, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { LocationStats } from './types';
import { LocationStatsSkeleton } from '@/components/kiosk/SkeletonLoaders';

interface LocationStatsCardProps {
  locationId: string;
  locationName: string;
}

export const LocationStatsCard: React.FC<LocationStatsCardProps> = ({ 
  locationId, 
  locationName 
}) => {
  const [stats, setStats] = useState<LocationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const lastFetchedLocationId = useRef<string | null>(null);

  // Direct supabase call to avoid hook dependency issues
  const fetchStats = useCallback(async (locId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_location_visitor_stats', {
        p_location_id: locId,
        p_date_from: undefined,
        p_date_to: undefined
      });
      
      if (error) {
        console.error('Failed to fetch location stats:', error);
        setStats({
          total_visitors: 0,
          checked_in: 0,
          checked_out: 0,
          by_visitor_type: {}
        });
        return;
      }
      
      // Type assertion and validation for the data from database function
      const statsData: LocationStats = {
        total_visitors: (data as any)?.total_visitors || 0,
        checked_in: (data as any)?.checked_in || 0,
        checked_out: (data as any)?.checked_out || 0,
        by_visitor_type: (data as any)?.by_visitor_type || {}
      };
      
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch location stats:', error);
      // Set default empty stats on error
      setStats({
        total_visitors: 0,
        checked_in: 0,
        checked_out: 0,
        by_visitor_type: {}
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only fetch if locationId exists and has changed
    if (locationId && locationId !== lastFetchedLocationId.current) {
      lastFetchedLocationId.current = locationId;
      fetchStats(locationId);
    } else if (!locationId) {
      // Reset if no location
      setStats(null);
      setLoading(false);
    }
  }, [locationId, fetchStats]);

  if (loading) {
    return <LocationStatsSkeleton />;
  }

  if (!stats) {
    return null;
  }

  const visitorTypes = Object.entries(stats.by_visitor_type || {});

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5" />
          <span>Today's Activity - {locationName}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-blue-600">
              <Users className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.total_visitors}</span>
            </div>
            <div className="text-sm text-muted-foreground">Total</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-green-600">
              <UserCheck className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.checked_in}</span>
            </div>
            <div className="text-sm text-muted-foreground">Checked In</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-muted-foreground">
              <UserX className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.checked_out}</span>
            </div>
            <div className="text-sm text-muted-foreground">Checked Out</div>
          </div>
        </div>

        {visitorTypes.length > 0 && (
          <div>
            <div className="text-sm font-medium text-muted-foreground mb-2">Visitor Types:</div>
            <div className="flex flex-wrap gap-2">
              {visitorTypes.map(([type, count]) => (
                <Badge key={type} variant="secondary" className="text-xs">
                  {type}: {count}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
