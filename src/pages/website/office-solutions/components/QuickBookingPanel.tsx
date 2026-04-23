
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Users, MapPin, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickBookingPanel: React.FC = () => {
  const navigate = useNavigate();
  const [quickBooking, setQuickBooking] = useState({
    type: '',
    location: '',
    date: '',
    time: '',
    duration: '',
    people: ''
  });

  const popularRooms = [
    { id: 'consulting-room', name: 'The Consulting Room', rate: '₦15,000/hour', capacity: '8 people', available: true },
    { id: 'raising-star', name: 'Rising Star Room', rate: '₦15,000/hour', capacity: '8-10 people', available: true },
    { id: 'boardroom-1', name: 'Executive Boardroom', rate: '₦40,000/hour', capacity: '12 people', available: false },
  ];

  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const handleQuickBook = (roomId: string) => {
    navigate(`/office-solutions/rooms/${roomId}`);
  };

  const handleExpressBooking = () => {
    const params = new URLSearchParams();
    Object.entries(quickBooking).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    navigate(`/office-solutions?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Express Booking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Express Booking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Select value={quickBooking.type} onValueChange={(value) => 
              setQuickBooking(prev => ({ ...prev, type: value }))
            }>
              <SelectTrigger>
                <SelectValue placeholder="Room Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="meeting">Meeting Room</SelectItem>
                <SelectItem value="training">Training Room</SelectItem>
                <SelectItem value="office">Private Office</SelectItem>
                <SelectItem value="coworking">Coworking</SelectItem>
              </SelectContent>
            </Select>

            <Select value={quickBooking.location} onValueChange={(value) => 
              setQuickBooking(prev => ({ ...prev, location: value }))
            }>
              <SelectTrigger>
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lagos-island">Lagos Island</SelectItem>
                <SelectItem value="victoria-island">Victoria Island</SelectItem>
                <SelectItem value="lekki">Lekki</SelectItem>
                <SelectItem value="ikeja">Ikeja</SelectItem>
              </SelectContent>
            </Select>

            <input
              type="date"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={quickBooking.date}
              onChange={(e) => setQuickBooking(prev => ({ ...prev, date: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
            />

            <Select value={quickBooking.time} onValueChange={(value) => 
              setQuickBooking(prev => ({ ...prev, time: value }))
            }>
              <SelectTrigger>
                <SelectValue placeholder="Time" />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map(time => (
                  <SelectItem key={time} value={time}>{time}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={handleExpressBooking}
            className="w-full"
            disabled={!quickBooking.type || !quickBooking.location}
          >
            Find Available Spaces
          </Button>
        </CardContent>
      </Card>

      {/* Popular Rooms */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Popular Rooms
            <Badge variant="secondary">Book Now</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {popularRooms.map((room) => (
            <div key={room.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="space-y-1">
                <h4 className="font-medium">{room.name}</h4>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {room.rate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {room.capacity}
                  </span>
                </div>
              </div>
              <Button 
                size="sm" 
                variant={room.available ? "default" : "secondary"}
                onClick={() => handleQuickBook(room.id)}
                disabled={!room.available}
              >
                {room.available ? 'Book' : 'Unavailable'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Today's Availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Availability
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Meeting Rooms</span>
              <Badge variant="outline" className="text-green-600">5 Available</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Training Rooms</span>
              <Badge variant="outline" className="text-green-600">3 Available</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Private Offices</span>
              <Badge variant="outline" className="text-yellow-600">2 Available</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Coworking Desks</span>
              <Badge variant="outline" className="text-green-600">15+ Available</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuickBookingPanel;
