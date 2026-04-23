import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from "react-helmet-async";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ArrowLeft, Users, MapPin, Clock, Wifi } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/services/workspaceService';
import { toast } from 'sonner';

const BookCoworkingSpacePage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [selectedSpace, setSelectedSpace] = useState<any>(null);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [bookingType, setBookingType] = useState('day_pass');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    requirements: ''
  });

  useEffect(() => {
    // Default space data — in production, fetch from database by ID
    setSelectedSpace({
      id: id || 'cowork-1',
      name: '',
      location: '',
      description: '',
      dailyRate: 0,
      weeklyRate: 0,
      monthlyRate: 0,
      capacity: 0,
      amenities: [],
      images: []
    });
  }, [id]);

  const calculatePrice = () => {
    if (!selectedSpace) return 0;
    
    switch (bookingType) {
      case 'day_pass':
        return selectedSpace.dailyRate || 5000;
      case 'week_pass':
        return selectedSpace.weeklyRate || 25000;
      case 'month_pass':
        return selectedSpace.monthlyRate || 80000;
      default:
        return selectedSpace.dailyRate || 5000;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSpace || !startDate) {
      toast.error('Please select a start date');
      return;
    }

    if (!formData.fullName || !formData.email || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    toast.success('Booking request submitted successfully! We will contact you shortly.');
    navigate('/app/office-suites');
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Book Coworking Space | WorkCentral</title>
        <meta name="description" content="Book flexible coworking space at WorkCentral locations." />
      </Helmet>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/app/office-suites')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Catalog
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Book Coworking Space</h1>
          <p className="text-muted-foreground">Flexible workspace solutions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Space Details */}
        <Card>
          <CardHeader>
            <CardTitle>Workspace Details</CardTitle>
            <CardDescription>Flexible coworking solutions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative h-48 bg-muted rounded-lg overflow-hidden">
              <div className="flex items-center justify-center h-full bg-gray-100">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
              <Badge className="absolute top-2 right-2 bg-green-500">
                Available
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{selectedSpace?.location}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Up to {selectedSpace?.capacity} people</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>24/7 Access</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">{selectedSpace?.description}</p>
            </div>

            {selectedSpace?.amenities && (
              <div>
                <h4 className="font-medium mb-2">Amenities</h4>
                <div className="grid grid-cols-1 gap-2">
                  {selectedSpace.amenities.map((amenity: string, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <Wifi className="h-4 w-4 text-primary" />
                      <span className="text-sm">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Booking Form */}
        <Card>
          <CardHeader>
            <CardTitle>Booking Information</CardTitle>
            <CardDescription>Complete your coworking space booking</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bookingType">Booking Type</Label>
                <Select value={bookingType} onValueChange={setBookingType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select booking type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day_pass">Day Pass</SelectItem>
                    <SelectItem value="week_pass">Weekly Pass</SelectItem>
                    <SelectItem value="month_pass">Monthly Pass</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Price ({bookingType.replace('_', ' ')})</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(calculatePrice())}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company (Optional)</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements">Special Requirements</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => setFormData({...formData, requirements: e.target.value})}
                  placeholder="Any special requirements or requests..."
                  rows={3}
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                Submit Booking Request
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BookCoworkingSpacePage;