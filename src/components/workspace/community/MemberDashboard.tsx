
import React from 'react';
import { useMemberCommunity } from '@/hooks/useMemberCommunity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { User, CreditCard, Calendar, QrCode, BarChart3, MapPin } from 'lucide-react';
import MemberProfileCard from './MemberProfileCard';
import MemberCreditsCard from './MemberCreditsCard';
import EventsCalendar from './EventsCalendar';
import QRCheckIn from './QRCheckIn';
import CommunityStats from './CommunityStats';

const MemberDashboard = () => {
  const { 
    memberProfile, 
    credits, 
    activeCheckIn, 
    upcomingEvents,
    userRegistrations,
    isLoading,
    creditsBalance,
    totalHoursUsed,
    totalVisits,
    membershipType,
    isCheckedIn,
    upcomingEventCount
  } = useMemberCommunity();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Member Community Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your membership, track usage, and engage with the community
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={isCheckedIn ? "default" : "secondary"}>
            {isCheckedIn ? "Checked In" : "Available"}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {membershipType} Member
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Credits</span>
            </div>
            <p className="text-2xl font-bold">{creditsBalance}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Hours Used</span>
            </div>
            <p className="text-2xl font-bold">{totalHoursUsed}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Total Visits</span>
            </div>
            <p className="text-2xl font-bold">{totalVisits}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Upcoming Events</span>
            </div>
            <p className="text-2xl font-bold">{upcomingEventCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="credits">Credits</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="checkin">Check-In</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MemberProfileCard memberProfile={memberProfile} />
            <QRCheckIn />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MemberCreditsCard credits={credits.slice(0, 5)} />
            <CommunityStats 
              memberProfile={memberProfile}
              upcomingEvents={upcomingEvents.slice(0, 3)}
            />
          </div>
        </TabsContent>

        <TabsContent value="profile">
          <MemberProfileCard memberProfile={memberProfile} />
        </TabsContent>

        <TabsContent value="credits">
          <MemberCreditsCard credits={credits} />
        </TabsContent>

        <TabsContent value="events">
          <EventsCalendar 
            events={upcomingEvents}
            userRegistrations={userRegistrations}
          />
        </TabsContent>

        <TabsContent value="checkin">
          <QRCheckIn />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MemberDashboard;
