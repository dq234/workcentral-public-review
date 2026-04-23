import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building, MapPin, Package, FileText, Calendar, Bell } from 'lucide-react';

export const OfficeSpacePanel: React.FC = () => {
  // Mock office space data
  const officeData = {
    hasOfficeSpace: true,
    officialAddress: '23 Ademola Street, Victoria Island, Lagos',
    mailUpdates: [
      { type: 'Package', from: 'DHL Express', received: '2 hours ago', status: 'Ready for pickup' },
      { type: 'Letter', from: 'Lagos State Government', received: '1 day ago', status: 'Delivered' }
    ],
    documents: [
      { name: 'Utility Bill - February 2024', type: 'PDF', size: '234 KB', date: 'Feb 15, 2024' },
      { name: 'Property Certificate', type: 'PDF', size: '512 KB', date: 'Jan 20, 2024' }
    ],
    upcomingBookings: [
      { room: 'Conference Room A', date: 'Tomorrow', time: '2:00 PM - 4:00 PM', attendees: 8 }
    ]
  };

  if (!officeData.hasOfficeSpace) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5 text-primary" />
            Office Space Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No office space subscription found</p>
            <Button>Explore Office Plans</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5 text-primary" />
          Your Office Space
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Official Address */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold mb-1">Official Business Address</h3>
              <p className="text-sm text-muted-foreground">{officeData.officialAddress}</p>
            </div>
          </div>
        </div>

        {/* Mail & Package Updates */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium flex items-center gap-2">
              <Package className="h-4 w-4" />
              Mail & Packages
            </h4>
            {officeData.mailUpdates.length > 0 && (
              <Badge variant="secondary">
                <Bell className="h-3 w-3 mr-1" />
                {officeData.mailUpdates.length} new
              </Badge>
            )}
          </div>
          <div className="space-y-2">
            {officeData.mailUpdates.map((mail, index) => (
              <div key={index} className="p-3 rounded-lg border bg-card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">{mail.type} from {mail.from}</p>
                    <p className="text-xs text-muted-foreground">{mail.received}</p>
                  </div>
                  <Badge variant={mail.status === 'Ready for pickup' ? 'destructive' : 'default'}>
                    {mail.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Utility Documents */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Utility Documents
          </h4>
          <div className="space-y-2">
            {officeData.documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <p className="font-medium text-sm">{doc.name}</p>
                  <p className="text-xs text-muted-foreground">{doc.type} • {doc.size} • {doc.date}</p>
                </div>
                <Button size="sm" variant="outline">
                  Download
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Room Bookings */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming Bookings
          </h4>
          {officeData.upcomingBookings.length > 0 ? (
            <div className="space-y-2">
              {officeData.upcomingBookings.map((booking, index) => (
                <div key={index} className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{booking.room}</p>
                      <p className="text-xs text-muted-foreground">
                        {booking.date} • {booking.time} • {booking.attendees} attendees
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No upcoming bookings</p>
          )}
          <Button className="w-full" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Book Meeting Room
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};