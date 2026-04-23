import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, MapPin, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useUnifiedPlatformAdvanced } from '@/hooks/useUnifiedPlatformAdvanced';
import { useUnifiedPlatform } from '@/hooks/useUnifiedPlatform';
import { ServiceType, ServiceBookingFormData, ServiceBooking } from '@/types/unified-platform';
import { format } from 'date-fns';

interface ServiceBookingPanelProps {
  selectedLocationId: string;
  onBookingSuccess?: () => void;
}

export const ServiceBookingPanel: React.FC<ServiceBookingPanelProps> = ({
  selectedLocationId,
  onBookingSuccess
}) => {
  const { createServiceBooking, getServiceAvailability, loading } = useUnifiedPlatformAdvanced();
  const { getActiveSessions } = useUnifiedPlatform();
  
  const [formData, setFormData] = useState<ServiceBookingFormData>({
    person_profile_id: '',
    service_type: 'private_office',
    booking_date: format(new Date(), 'yyyy-MM-dd'),
    start_time: '09:00',
    duration_minutes: 60,
    booking_notes: '',
    capacity_used: 1
  });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [recentBookings, setRecentBookings] = useState<ServiceBooking[]>([]);

  const handlePersonSearch = async () => {
    if (!searchQuery.trim()) return;
    
    // Search for person profiles by name, email, or phone
    // This would typically call a search function from the unified platform hook
    // For now, we'll simulate with an empty array
    setSearchResults([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.person_profile_id) {
      alert('Please select a person for the booking');
      return;
    }
    
    const result = await createServiceBooking(formData, selectedLocationId);
    
    if (result) {
      // Reset form
      setFormData({
        person_profile_id: '',
        service_type: 'private_office',
        booking_date: format(new Date(), 'yyyy-MM-dd'),
        start_time: '09:00',
        duration_minutes: 60,
        booking_notes: '',
        capacity_used: 1
      });
      setSearchQuery('');
      onBookingSuccess?.();
    }
  };

  const getServiceIcon = (serviceType: ServiceType) => {
    switch (serviceType) {
      case 'private_office': return '🏢';
      case 'shared_workspace': return '👥';
      case 'virtual_office': return '💻';
      case 'meeting_room': return '📹';
      case 'training_room': return '🎓';
    }
  };

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'no_show': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBookingStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      case 'no_show': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Booking Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Create Service Booking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Person Search */}
            <div className="space-y-2">
              <Label>Search Person</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Search by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="button" onClick={handlePersonSearch} variant="outline">
                  Search
                </Button>
              </div>
              {formData.person_profile_id && (
                <Badge variant="outline" className="bg-green-50">
                  <User className="h-3 w-3 mr-1" />
                  Person Selected
                </Badge>
              )}
            </div>

            {/* Service Type */}
            <div className="space-y-2">
              <Label htmlFor="service_type">Service Type</Label>
              <Select
                value={formData.service_type}
                onValueChange={(value: ServiceType) => 
                  setFormData(prev => ({ ...prev, service_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private_office">
                    {getServiceIcon('private_office')} Private Office
                  </SelectItem>
                  <SelectItem value="shared_workspace">
                    {getServiceIcon('shared_workspace')} Shared Workspace
                  </SelectItem>
                  <SelectItem value="virtual_office">
                    {getServiceIcon('virtual_office')} Virtual Office
                  </SelectItem>
                  <SelectItem value="meeting_room">
                    {getServiceIcon('meeting_room')} Meeting Room
                  </SelectItem>
                  <SelectItem value="training_room">
                    {getServiceIcon('training_room')} Training Room
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="booking_date">Date</Label>
                <Input
                  id="booking_date"
                  type="date"
                  value={formData.booking_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, booking_date: e.target.value }))}
                  min={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start_time">Start Time</Label>
                <Input
                  id="start_time"
                  type="time"
                  value={formData.start_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                />
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Select
                value={formData.duration_minutes.toString()}
                onValueChange={(value) => 
                  setFormData(prev => ({ ...prev, duration_minutes: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                  <SelectItem value="240">4 hours</SelectItem>
                  <SelectItem value="600">10 hours (Full day)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Capacity */}
            <div className="space-y-2">
              <Label htmlFor="capacity">Number of People</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                max="20"
                value={formData.capacity_used}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  capacity_used: parseInt(e.target.value) || 1 
                }))}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="booking_notes">Booking Notes</Label>
              <Textarea
                id="booking_notes"
                placeholder="Special requirements, equipment needed, etc."
                value={formData.booking_notes}
                onChange={(e) => setFormData(prev => ({ ...prev, booking_notes: e.target.value }))}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || !formData.person_profile_id}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Creating Booking...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Create Booking
                </div>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent bookings</p>
              <p className="text-sm">Bookings will appear here after creation</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getServiceIcon(booking.service_type)}</span>
                      <div>
                        <div className="font-medium">{booking.service_type.replace('_', ' ')}</div>
                        <div className="text-sm text-muted-foreground">
                          {booking.person_profile?.first_name} {booking.person_profile?.last_name}
                        </div>
                      </div>
                    </div>
                    <Badge className={getBookingStatusColor(booking.booking_status)}>
                      {getBookingStatusIcon(booking.booking_status)}
                      {booking.booking_status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(booking.booking_date), 'MMM dd, yyyy')}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {booking.start_time} - {booking.end_time}
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {booking.capacity_used} people
                    </div>
                  </div>
                  
                  {booking.booking_notes && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {booking.booking_notes}
                    </p>
                  )}
                  
                  <div className="text-xs text-muted-foreground mt-2">
                    Ref: {booking.booking_reference}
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