import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Search, UserCheck, Clock, Building2, Phone, Mail, 
  History, Star, QrCode, Camera, ArrowRight, User
} from 'lucide-react';
import { useEnhancedVisitorSystem, type VisitorRecognitionResult } from '@/hooks/useEnhancedVisitorSystem';
import { useSmartCheckIn } from '@/hooks/useSmartCheckIn';
import { getAvailableLocations } from '@/data/locations';

export const EnhancedVisitorCheckIn = () => {
  const {
    recognizeVisitor,
    getVisitorByQRCode,
    isRecognizing
  } = useEnhancedVisitorSystem();

  const {
    smartCheckIn,
    isCheckingIn
  } = useSmartCheckIn();

  // Recognition state
  const [recognitionMode, setRecognitionMode] = useState<'phone' | 'email' | 'qr' | 'new'>('phone');
  const [recognitionInput, setRecognitionInput] = useState('');
  const [recognitionResult, setRecognitionResult] = useState<VisitorRecognitionResult | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    visitor_type: 'business',
    purpose_of_visit: '',
    host_name: '',
    location_id: '',
    expected_duration: 60,
    emergency_contact_name: '',
    emergency_contact_phone: '',
    notes: ''
  });

  const locations = getAvailableLocations();

  // Handle visitor recognition
  const handleRecognition = async () => {
    if (!recognitionInput.trim()) return;

    try {
      let result: VisitorRecognitionResult;
      
      if (recognitionMode === 'phone') {
        result = await recognizeVisitor(recognitionInput);
      } else if (recognitionMode === 'email') {
        result = await recognizeVisitor(undefined, recognitionInput);
      } else if (recognitionMode === 'qr') {
        const visitor = await getVisitorByQRCode(recognitionInput);
        result = visitor ? { found: true, visitor } : { found: false };
      } else {
        return;
      }

      setRecognitionResult(result);

      if (result.found && result.visitor) {
        // Pre-fill form with recognized visitor data
        setFormData(prev => ({
          ...prev,
          first_name: result.visitor!.first_name,
          last_name: result.visitor!.last_name,
          email: result.visitor!.email || '',
          phone: result.visitor!.phone_number || '',
          company: result.visitor!.company || '',
          host_name: result.suggestions?.hosts[0] || prev.host_name,
          purpose_of_visit: result.suggestions?.purposes[0] || prev.purpose_of_visit
        }));
      }
    } catch (error) {
      console.error('Recognition failed:', error);
    }
  };

  // Handle form submission with smart check-in
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    smartCheckIn({
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
      company: formData.company,
      purpose_of_visit: formData.purpose_of_visit,
      visitor_type: formData.visitor_type,
      host_name: formData.host_name,
      expected_duration: formData.expected_duration
    });

    // Reset form
    setFormData({
      first_name: '', last_name: '', email: '', phone: '', company: '',
      visitor_type: 'business', purpose_of_visit: '', host_name: '', location_id: '',
      expected_duration: 60, emergency_contact_name: '', emergency_contact_phone: '', notes: ''
    });
    setRecognitionInput('');
    setRecognitionResult(null);
    setRecognitionMode('phone');
  };

  // Quick check-in for returning visitors
  const handleQuickCheckIn = async () => {
    if (!recognitionResult?.visitor || !formData.host_name || !formData.purpose_of_visit) {
      return;
    }

    smartCheckIn({
      first_name: recognitionResult.visitor.first_name,
      last_name: recognitionResult.visitor.last_name,
      email: recognitionResult.visitor.email || undefined,
      phone: recognitionResult.visitor.phone_number || undefined,
      company: recognitionResult.visitor.company || undefined,
      purpose_of_visit: formData.purpose_of_visit,
      visitor_type: formData.visitor_type,
      host_name: formData.host_name,
      expected_duration: formData.expected_duration
    });

    // Reset form
    setFormData(prev => ({ ...prev, location_id: '', host_name: '', purpose_of_visit: '' }));
    setRecognitionInput('');
    setRecognitionResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Visitor Recognition */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Visitor Recognition
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Recognition Mode Selection */}
          <div className="flex gap-2">
            <Button
              variant={recognitionMode === 'phone' ? 'default' : 'outline'}
              onClick={() => setRecognitionMode('phone')}
              size="sm"
            >
              <Phone className="h-4 w-4 mr-1" />
              Phone
            </Button>
            <Button
              variant={recognitionMode === 'email' ? 'default' : 'outline'}
              onClick={() => setRecognitionMode('email')}
              size="sm"
            >
              <Mail className="h-4 w-4 mr-1" />
              Email
            </Button>
            <Button
              variant={recognitionMode === 'qr' ? 'default' : 'outline'}
              onClick={() => setRecognitionMode('qr')}
              size="sm"
            >
              <QrCode className="h-4 w-4 mr-1" />
              QR Code
            </Button>
            <Button
              variant={recognitionMode === 'new' ? 'default' : 'outline'}
              onClick={() => setRecognitionMode('new')}
              size="sm"
            >
              <User className="h-4 w-4 mr-1" />
              New Visitor
            </Button>
          </div>

          {/* Recognition Input */}
          {recognitionMode !== 'new' && (
            <div className="flex gap-2">
              <Input
                placeholder={
                  recognitionMode === 'phone' ? 'Enter phone number' :
                  recognitionMode === 'email' ? 'Enter email address' : 
                  'Scan or enter QR code'
                }
                value={recognitionInput}
                onChange={(e) => setRecognitionInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleRecognition()}
              />
              <Button onClick={handleRecognition} disabled={isRecognizing || !recognitionInput.trim()}>
                {isRecognizing ? 'Recognizing...' : 'Search'}
              </Button>
            </div>
          )}

          {/* Recognition Results */}
          {recognitionResult && (
            <div className="space-y-4">
              {recognitionResult.found ? (
                <Alert>
                  <UserCheck className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div className="font-semibold">
                        Welcome back, {recognitionResult.visitor!.first_name} {recognitionResult.visitor!.last_name}!
                      </div>
                      <div className="flex gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <History className="h-3 w-3" />
                          {recognitionResult.visitor!.visit_count} visits
                        </span>
                        {recognitionResult.visitor!.company && (
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {recognitionResult.visitor!.company}
                          </span>
                        )}
                        {recognitionResult.visitor!.last_visit_at && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Last visit: {new Date(recognitionResult.visitor!.last_visit_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Frequent Hosts */}
                      {recognitionResult.frequentHosts && recognitionResult.frequentHosts.length > 0 && (
                        <div>
                          <Label className="text-xs">Frequent Hosts:</Label>
                          <div className="flex gap-1 mt-1">
                            {recognitionResult.frequentHosts.map((host) => (
                              <Badge
                                key={host.id}
                                variant="secondary"
                                className="cursor-pointer"
                                onClick={() => setFormData(prev => ({ ...prev, host_name: host.host_name }))}
                              >
                                <Star className="h-3 w-3 mr-1" />
                                {host.host_name} ({host.visit_count})
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert>
                  <AlertDescription>
                    No visitor found with this {recognitionMode}. Please register as a new visitor.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Check-in Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>
              {recognitionResult?.found ? 'Quick Check-In' : 'Visitor Registration & Check-In'}
            </span>
            {recognitionResult?.found && (
              <Badge variant="secondary">Returning Visitor</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Personal Information */}
            {(!recognitionResult?.found || recognitionMode === 'new') && (
              <div>
                <Label className="text-sm font-medium">Personal Information</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      value={formData.company}
                      onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                    />
                  </div>
                </div>
                <Separator className="my-4" />
              </div>
            )}

            {/* Visit Information */}
            <div>
              <Label className="text-sm font-medium">Visit Information</Label>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <Label htmlFor="location_id">Location</Label>
                  <Select 
                    value={formData.location_id} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, location_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name} - {location.city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="visitor_type">Visitor Type</Label>
                  <Select 
                    value={formData.visitor_type} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, visitor_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="interview">Interview</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                      <SelectItem value="service_provider">Service Provider</SelectItem>
                      <SelectItem value="vip">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="host_name">Host Name</Label>
                  <Input
                    id="host_name"
                    value={formData.host_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, host_name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="expected_duration">Expected Duration (minutes)</Label>
                  <Input
                    id="expected_duration"
                    type="number"
                    value={formData.expected_duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, expected_duration: parseInt(e.target.value) }))}
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <Label htmlFor="purpose_of_visit">Purpose of Visit</Label>
                <Input
                  id="purpose_of_visit"
                  value={formData.purpose_of_visit}
                  onChange={(e) => setFormData(prev => ({ ...prev, purpose_of_visit: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <Label htmlFor="emergency_contact_name">Emergency Contact Name</Label>
                  <Input
                    id="emergency_contact_name"
                    value={formData.emergency_contact_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergency_contact_name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="emergency_contact_phone">Emergency Contact Phone</Label>
                  <Input
                    id="emergency_contact_phone"
                    value={formData.emergency_contact_phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergency_contact_phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="mt-4">
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              {recognitionResult?.found ? (
                <Button 
                  type="button"
                  onClick={handleQuickCheckIn}
                  disabled={isCheckingIn || !formData.host_name || !formData.purpose_of_visit}
                  className="flex-1"
                >
                  <ArrowRight className="h-4 w-4 mr-2" />
                  {isCheckingIn ? 'Checking In...' : 'Quick Check-In'}
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  disabled={isCheckingIn}
                  className="flex-1"
                >
                  {isCheckingIn ? 'Processing...' : 'Smart Check-In'}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};