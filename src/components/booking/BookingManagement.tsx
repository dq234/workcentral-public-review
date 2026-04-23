
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Users, FileText } from 'lucide-react';
import { UnifiedBookingForm } from './UnifiedBookingForm';

interface Booking {
  id: string;
  serviceType: 'meeting-room' | 'coworking';
  date: string;
  startTime: string;
  endTime?: string;
  location: string;
  attendees: number;
  purpose: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  bookingReference: string;
  contactName: string;
  contactEmail: string;
  createdAt: string;
}

const BookingManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('list');
  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: '1',
      serviceType: 'meeting-room',
      date: '2024-06-15',
      startTime: '10:00',
      endTime: '12:00',
      location: 'Lagos Island',
      attendees: 8,
      purpose: 'Project Review Meeting',
      status: 'confirmed',
      bookingReference: 'MR-001',
      contactName: 'John Doe',
      contactEmail: 'john@example.com',
      createdAt: '2024-06-10T09:00:00Z'
    },
    {
      id: '2',
      serviceType: 'coworking',
      date: '2024-06-16',
      startTime: '09:00',
      location: 'Victoria Island Co-work',
      attendees: 3,
      purpose: 'Development work',
      status: 'pending',
      bookingReference: 'CW-002',
      contactName: 'Jane Smith',
      contactEmail: 'jane@example.com',
      createdAt: '2024-06-11T14:30:00Z'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleNewBooking = (bookingData: any) => {
    const newBooking: Booking = {
      id: (bookings.length + 1).toString(),
      ...bookingData,
      createdAt: new Date().toISOString()
    };
    setBookings(prev => [newBooking, ...prev]);
    setActiveTab('list');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Booking Management</h2>
          <p className="text-muted-foreground">Manage your meeting room and coworking space bookings</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">My Bookings</TabsTrigger>
          <TabsTrigger value="new-meeting">Book Meeting Room</TabsTrigger>
          <TabsTrigger value="new-coworking">Book Coworking</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="grid gap-4">
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        <h3 className="text-lg font-semibold">
                          {booking.serviceType === 'meeting-room' ? 'Meeting Room' : 'Coworking Space'}
                        </h3>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Ref: {booking.bookingReference}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(booking.date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {booking.startTime}
                            {booking.endTime && ` - ${booking.endTime}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{booking.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{booking.attendees} people</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{booking.purpose}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {booking.status === 'pending' && (
                        <Button variant="outline" size="sm">
                          Modify
                        </Button>
                      )}
                      {booking.status !== 'cancelled' && (
                        <Button variant="outline" size="sm">
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {bookings.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                  <p className="text-muted-foreground mb-4">Start by booking a meeting room or coworking space</p>
                  <div className="flex gap-2 justify-center">
                    <Button onClick={() => setActiveTab('new-meeting')}>
                      Book Meeting Room
                    </Button>
                    <Button variant="outline" onClick={() => setActiveTab('new-coworking')}>
                      Book Coworking
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="new-meeting">
          <UnifiedBookingForm
            onBookingCreate={(bookingId) => {
              console.log('Booking created:', bookingId);
              setActiveTab('list');
            }}
          />
        </TabsContent>

        <TabsContent value="new-coworking">
          <UnifiedBookingForm
            onBookingCreate={(bookingId) => {
              console.log('Office booking created:', bookingId);
              setActiveTab('list');
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BookingManagement;
