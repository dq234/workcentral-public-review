
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
import { CalendarIcon, ArrowLeft, Square, Users, MapPin, Check } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useOfficeSuites } from '@/hooks/useOfficeSuites';
import { formatCurrency } from '@/services/workspaceService';
import { getLocationById } from '@/data/locations';
import { toast } from 'sonner';

const BookOfficeSuitePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { officeSuites, loading } = useOfficeSuites();
  
  const [selectedOffice, setSelectedOffice] = useState<any>(null);
  const [startDate, setStartDate] = useState<Date>();
  const [duration, setDuration] = useState('monthly');
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    teamSize: '',
    requirements: ''
  });

  useEffect(() => {
    if (id && officeSuites.length > 0) {
      const office = officeSuites.find(suite => suite.id === id);
      setSelectedOffice(office);
    }
  }, [id, officeSuites]);

  const calculatePrice = () => {
    if (!selectedOffice) return 0;
    
    switch (duration) {
      case 'daily':
        return selectedOffice.price_daily || Math.ceil(selectedOffice.price_monthly / 20);
      case 'weekly':
        return Math.ceil(selectedOffice.price_monthly / 4);
      case 'monthly':
        return selectedOffice.price_monthly;
      case 'quarterly':
        return selectedOffice.price_quarterly || (selectedOffice.price_monthly * 3 * 0.95);
      case 'yearly':
        return selectedOffice.price_yearly || (selectedOffice.price_monthly * 12 * 0.9);
      default:
        return selectedOffice.price_monthly;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedOffice || !startDate) {
      toast.error('Please select a start date');
      return;
    }

    if (!formData.companyName || !formData.contactPerson || !formData.email || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Here you would typically send the booking request to your backend
    console.log('Booking request:', {
      officeId: id,
      office: selectedOffice,
      startDate,
      duration,
      price: calculatePrice(),
      ...formData
    });

    toast.success('Booking request submitted successfully! We will contact you shortly.');
    navigate('/app/office-suites');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (!selectedOffice) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Office Suite Not Found</h1>
          <p className="text-muted-foreground mb-4">The requested office suite could not be found.</p>
          <Button onClick={() => navigate('/app/office-suites')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Catalog
          </Button>
        </div>
      </div>
    );
  }

  const location = getLocationById(selectedOffice.location_id);
  const isLocationUnderMaintenance = location?.status === 'maintenance';
  const isAvailable = selectedOffice.status === 'available' && !isLocationUnderMaintenance;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Book {selectedOffice.location_name} Suite {selectedOffice.suite_number} | WorkCentral</title>
        <meta name="description" content={`Book ${selectedOffice.location_name} office suite ${selectedOffice.suite_number} at WorkCentral.`} />
      </Helmet>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/app/office-suites')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Catalog
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Book Office Suite</h1>
          <p className="text-muted-foreground">
            {selectedOffice.location_name} - Suite {selectedOffice.suite_number}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Office Details */}
        <Card>
          <CardHeader>
            <CardTitle>Office Details</CardTitle>
            <CardDescription>Review the office specifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Office Image */}
            <div className="relative h-48 bg-muted rounded-lg overflow-hidden">
              {selectedOffice.images && selectedOffice.images.length > 0 ? (
                <img 
                  src={selectedOffice.images[0]} 
                  alt={`Office Suite ${selectedOffice.suite_number}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-100">
                  <Square className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              <Badge 
                className={`absolute top-2 right-2 ${
                  isLocationUnderMaintenance
                    ? 'bg-destructive' 
                    : selectedOffice.status === 'available' 
                    ? 'bg-green-500' 
                    : 'bg-destructive'
                }`}
              >
                {isLocationUnderMaintenance ? 'Maintenance' : 
                 selectedOffice.status === 'available' ? 'Available' : 'Occupied'}
              </Badge>
            </div>

            {/* Office Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{selectedOffice.location_name}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Square className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedOffice.size_sqft} sq ft</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Up to {selectedOffice.capacity} people</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">{selectedOffice.description}</p>
            </div>

            {/* Amenities */}
            {selectedOffice.amenities && selectedOffice.amenities.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Amenities</h4>
                <div className="space-y-2">
                  {selectedOffice.amenities.map((amenity: string, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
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
            <CardDescription>Complete your office suite booking</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Duration Selection */}
              <div className="space-y-2">
                <Label htmlFor="duration">Rental Duration</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Start Date */}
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

              {/* Price Display */}
              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Price ({duration})</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(calculatePrice())}
                  </span>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input
                    id="companyName"
                    value={formData.companyName}
                    onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person *</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="teamSize">Expected Team Size</Label>
                <Input
                  id="teamSize"
                  type="number"
                  value={formData.teamSize}
                  onChange={(e) => setFormData({...formData, teamSize: e.target.value})}
                  placeholder="Number of people"
                />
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

              <Button 
                type="submit" 
                className="w-full" 
                disabled={!isAvailable}
                size="lg"
              >
                {isLocationUnderMaintenance 
                  ? 'Location Under Maintenance' 
                  : 'Submit Booking Request'
                }
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BookOfficeSuitePage;
