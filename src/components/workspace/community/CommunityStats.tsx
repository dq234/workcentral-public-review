
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Users, Calendar, TrendingUp } from 'lucide-react';
import { MemberProfile } from '@/services/workspace/community/memberService';
import { CoworkingEvent } from '@/services/workspace/community/eventsService';

interface CommunityStatsProps {
  memberProfile: MemberProfile | null;
  upcomingEvents: CoworkingEvent[];
}

const CommunityStats = ({ memberProfile, upcomingEvents }: CommunityStatsProps) => {
  const memberSinceMonths = memberProfile ? 
    Math.floor((Date.now() - new Date(memberProfile.member_since).getTime()) / (1000 * 60 * 60 * 24 * 30)) : 0;

  const averageHoursPerVisit = memberProfile && memberProfile.total_visits > 0 ? 
    Math.round((memberProfile.total_hours_used / memberProfile.total_visits) * 10) / 10 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Community Stats
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Member Stats */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <Users className="h-4 w-4" />
            Your Activity
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{memberProfile?.total_visits || 0}</p>
              <p className="text-sm text-muted-foreground">Total Visits</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{memberProfile?.total_hours_used || 0}h</p>
              <p className="text-sm text-muted-foreground">Hours Used</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{averageHoursPerVisit}h</p>
              <p className="text-sm text-muted-foreground">Avg per Visit</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{memberSinceMonths}</p>
              <p className="text-sm text-muted-foreground">Months Member</p>
            </div>
          </div>
        </div>

        {/* Upcoming Events Preview */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming Events
          </h4>
          
          {upcomingEvents.length === 0 ? (
            <p className="text-muted-foreground text-sm">No upcoming events</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="p-3 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h5 className="font-medium text-sm">{event.title}</h5>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.start_time).toLocaleDateString()} at{' '}
                        {new Date(event.start_time).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">
                      {event.event_type}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Member Status */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Membership Status
          </h4>
          
          <div className="flex gap-2 flex-wrap">
            <Badge variant="default" className="capitalize">
              {memberProfile?.membership_type || 'Basic'} Member
            </Badge>
            {memberProfile?.is_available_for_networking && (
              <Badge variant="secondary">Networking</Badge>
            )}
            <Badge variant="outline">
              {memberProfile?.credits_balance || 0} Credits
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunityStats;
