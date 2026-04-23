import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarIcon, Clock, Users, CheckCircle, XCircle, AlertCircle, QrCode } from 'lucide-react';
import { format } from 'date-fns';
import { useReceptionData } from '@/hooks/useReceptionData';
import { cn } from '@/lib/utils';
import { UnifiedQRGenerator } from '@/components/visitor/UnifiedQRGenerator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export const VisitorPreregistration = () => {
  const { 
    preregistrations = [], 
    createPreregistration, 
    isCreatingPreregistration,
    updatePreregistration,
    isUpdatingPreregistration 
  } = useReceptionData();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    visit_date: undefined as Date | undefined,
    visit_time: '',
    purpose_of_visit: '',
    host_email: '',
    visitor_type: 'business',
    additional_notes: ''
  });
  const [activeTab, setActiveTab] = useState('create');
  const [selectedQRPreg, setSelectedQRPreg] = useState<any>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.visit_date) return;

    const visitDateTime = new Date(formData.visit_date);
    const [hours, minutes] = formData.visit_time.split(':');
    visitDateTime.setHours(parseInt(hours), parseInt(minutes));

    createPreregistration({
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
      company: formData.company,
      visit_date: visitDateTime.toISOString(),
      purpose_of_visit: formData.purpose_of_visit,
      host_email: formData.host_email,
      visitor_type: formData.visitor_type,
      additional_notes: formData.additional_notes,
      status: 'pending'
    });
  };

  const updatePreregistrationStatus = async (id: string, status: string) => {
    await updatePreregistration({ id, updates: { status } });
    
    // If approving, generate QR code
    if (status === 'approved') {
      const prereg = preregistrations.find((p: any) => p.id === id);
      if (prereg) {
        // Generate security token for QR
        const securityToken = btoa(`${id}-${Date.now()}-${Math.random()}`);
        await updatePreregistration({ 
          id, 
          updates: { 
            qr_code: securityToken // Store token for validation
          } 
        });
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'checked_in':
        return <Users className="h-4 w-4 text-blue-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'checked_in':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Visitor Pre-registration</h2>
        <p className="text-muted-foreground">Manage visitor pre-registrations and approvals</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="create">Create Pre-registration</TabsTrigger>
          <TabsTrigger value="manage">Manage Registrations</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>New Pre-registration</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name *</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name *</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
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

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Visit Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.visit_date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.visit_date ? format(formData.visit_date, "PPP") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.visit_date}
                          onSelect={(date) => setFormData(prev => ({ ...prev, visit_date: date }))}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <Label htmlFor="visit_time">Visit Time *</Label>
                    <Input
                      id="visit_time"
                      type="time"
                      value={formData.visit_time}
                      onChange={(e) => setFormData(prev => ({ ...prev, visit_time: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="purpose_of_visit">Purpose of Visit *</Label>
                  <Input
                    id="purpose_of_visit"
                    value={formData.purpose_of_visit}
                    onChange={(e) => setFormData(prev => ({ ...prev, purpose_of_visit: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="host_email">Host Email</Label>
                  <Input
                    id="host_email"
                    type="email"
                    value={formData.host_email}
                    onChange={(e) => setFormData(prev => ({ ...prev, host_email: e.target.value }))}
                    placeholder="Email of the person being visited"
                  />
                </div>

                <div>
                  <Label htmlFor="visitor_type">Visitor Type</Label>
                  <Select value={formData.visitor_type} onValueChange={(value) => setFormData(prev => ({ ...prev, visitor_type: value }))}>
                    <SelectTrigger id="visitor_type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="interview">Interview</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                      <SelectItem value="contractor">Contractor</SelectItem>
                      <SelectItem value="vip">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="additional_notes">Additional Notes</Label>
                  <Textarea
                    id="additional_notes"
                    value={formData.additional_notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, additional_notes: e.target.value }))}
                    placeholder="Any special requirements or notes..."
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isCreatingPreregistration}>
                  {isCreatingPreregistration ? 'Creating...' : 'Create Pre-registration'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Pre-registrations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {preregistrations.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No pre-registrations found</p>
                  </div>
                ) : (
                  preregistrations.map((registration) => (
                    <div key={registration.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{registration.first_name} {registration.last_name}</h4>
                          <p className="text-sm text-muted-foreground">{registration.email}</p>
                          {registration.company && (
                            <p className="text-sm text-muted-foreground">{registration.company}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(registration.status)}
                          <Badge className={getStatusColor(registration.status)}>
                            {registration.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Visit Date:</span> {format(new Date(registration.visit_date), 'PPP')}
                        </div>
                        <div>
                          <span className="font-medium">Purpose:</span> {registration.purpose_of_visit || 'Not specified'}
                        </div>
                        {registration.host_email && (
                          <div>
                            <span className="font-medium">Host:</span> {registration.host_email}
                          </div>
                        )}
                      </div>

                      {registration.status === 'pending' && (
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            onClick={() => updatePreregistrationStatus(registration.id, 'approved')}
                            disabled={isUpdatingPreregistration}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updatePreregistrationStatus(registration.id, 'cancelled')}
                            disabled={isUpdatingPreregistration}
                          >
                            Decline
                          </Button>
                        </div>
                      )}

                      {registration.status === 'approved' && (registration as any).qr_code && (
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedQRPreg(registration)}
                            className="flex items-center gap-2"
                          >
                            <QrCode className="h-4 w-4" />
                            View QR Code
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* QR Code Dialog */}
      <Dialog open={!!selectedQRPreg} onOpenChange={() => setSelectedQRPreg(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pre-Registration QR Code</DialogTitle>
          </DialogHeader>
          
          {selectedQRPreg && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="font-semibold text-lg">{selectedQRPreg.first_name} {selectedQRPreg.last_name}</p>
                <p className="text-sm text-muted-foreground">{selectedQRPreg.email}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Visit: {format(new Date(selectedQRPreg.visit_date), 'PPP p')}
                </p>
              </div>

              <UnifiedQRGenerator
                type="preregistration"
                data={{
                  preregId: selectedQRPreg.id,
                  email: selectedQRPreg.email,
                  visitDate: selectedQRPreg.visit_date,
                  securityToken: selectedQRPreg.qr_code
                }}
                size={300}
                showActions={true}
              />

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                <p className="font-medium text-blue-900 mb-1">Instructions:</p>
                <ul className="text-blue-700 space-y-1 text-xs">
                  <li>• Email this QR code to the visitor</li>
                  <li>• They can scan it at the kiosk for instant check-in</li>
                  <li>• QR code is valid for the scheduled visit date</li>
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};