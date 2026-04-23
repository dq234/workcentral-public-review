import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QrCode, User, Briefcase, Eye, Clock, MapPin } from 'lucide-react';
import { CheckInFormData, PersonType, SessionType } from '@/types/unified-platform';
import { useUnifiedPlatform } from '@/hooks/useUnifiedPlatform';

interface UniversalCheckInFormProps {
  selectedLocationId: string;
  onCheckInSuccess?: () => void;
}

export const UniversalCheckInForm: React.FC<UniversalCheckInFormProps> = ({
  selectedLocationId,
  onCheckInSuccess
}) => {
  const { checkInPerson, loading } = useUnifiedPlatform();
  
  const [formData, setFormData] = useState<CheckInFormData>({
    person_type: 'visitor',
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    company: '',
    session_type: 'visitor_access',
    purpose_of_visit: '',
    host_name: '',
    expected_duration_minutes: 60,
    location_area: '',
    notes: ''
  });

  const [activeTab, setActiveTab] = useState('manual');

  // TODO: Add location lookup when workspace locations hook is available

  const handlePersonTypeChange = (personType: PersonType) => {
    setFormData(prev => ({
      ...prev,
      person_type: personType,
      session_type: personType === 'visitor' ? 'visitor_access' : 
                   personType === 'client' ? 'client_access' : 'prospect_tour'
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.first_name || !formData.last_name) {
      return;
    }
    
    const result = await checkInPerson(formData, selectedLocationId);
    
    if (result) {
      // Reset form
      setFormData({
        person_type: 'visitor',
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        company: '',
        session_type: 'visitor_access',
        purpose_of_visit: '',
        host_name: '',
        expected_duration_minutes: 60,
        location_area: '',
        notes: ''
      });
      
      onCheckInSuccess?.();
    }
  };

  const getPersonTypeIcon = (type: PersonType) => {
    switch (type) {
      case 'visitor': return <User className="h-4 w-4" />;
      case 'client': return <Briefcase className="h-4 w-4" />;
      case 'prospect': return <Eye className="h-4 w-4" />;
    }
  };

  const getPersonTypeColor = (type: PersonType) => {
    switch (type) {
      case 'visitor': return 'bg-blue-100 text-blue-800';
      case 'client': return 'bg-green-100 text-green-800';
      case 'prospect': return 'bg-purple-100 text-purple-800';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Universal Check-In
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Register visitors, clients, and prospects with our unified access system
        </p>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Manual Entry
            </TabsTrigger>
            <TabsTrigger value="qr" className="flex items-center gap-2">
              <QrCode className="h-4 w-4" />
              QR Code Scan
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="manual">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Person Type Selection */}
              <div className="space-y-3">
                <Label>Person Type</Label>
                <div className="flex gap-2">
                  {(['visitor', 'client', 'prospect'] as PersonType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handlePersonTypeChange(type)}
                      className={`flex-1 p-3 rounded-lg border transition-colors ${
                        formData.person_type === type
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2">
                        {getPersonTypeIcon(type)}
                        <span className="capitalize font-medium">{type}</span>
                      </div>
                      <Badge variant="outline" className={`mt-2 ${getPersonTypeColor(type)}`}>
                        {type === 'visitor' && 'Guest Access'}
                        {type === 'client' && 'Member Access'}
                        {type === 'prospect' && 'Tour/Demo'}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Input
                    id="last_name"
                    value={formData.last_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company/Organization</Label>
                <Input
                  id="company"
                  value={formData.company}
                  onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                />
              </div>

              {/* Visit Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="session_type">Access Type</Label>
                  <Select
                    value={formData.session_type}
                    onValueChange={(value: SessionType) => setFormData(prev => ({ ...prev, session_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="visitor_access">Visitor Access</SelectItem>
                      <SelectItem value="client_access">Client Access</SelectItem>
                      <SelectItem value="prospect_tour">Prospect Tour</SelectItem>
                      <SelectItem value="service_usage">Service Usage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="duration">Expected Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="15"
                    max="480"
                    value={formData.expected_duration_minutes}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      expected_duration_minutes: parseInt(e.target.value) || 60 
                    }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose of Visit</Label>
                <Input
                  id="purpose"
                  value={formData.purpose_of_visit}
                  onChange={(e) => setFormData(prev => ({ ...prev, purpose_of_visit: e.target.value }))}
                  placeholder="Meeting, workspace usage, tour, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="host">Host/Contact Person</Label>
                <Input
                  id="host"
                  value={formData.host_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, host_name: e.target.value }))}
                  placeholder="Name of person being visited"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Location Area</Label>
                <Input
                  id="area"
                  value={formData.location_area}
                  onChange={(e) => setFormData(prev => ({ ...prev, location_area: e.target.value }))}
                  placeholder="Floor, room, or area within location"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional information..."
                />
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading}
                size="lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Processing Check-In...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Check In
                  </div>
                )}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="qr">
            <div className="text-center py-8">
              <QrCode className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">QR Code Check-In</h3>
              <p className="text-muted-foreground mb-4">
                Scan QR code to quickly check in returning visitors and members
              </p>
              <Button variant="outline">
                Activate QR Scanner
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};