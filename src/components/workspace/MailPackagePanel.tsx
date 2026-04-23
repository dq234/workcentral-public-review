import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Mail, 
  Package, 
  ScanText, 
  Forward, 
  Calendar,
  Truck,
  AlertCircle,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  User
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

interface MailItem {
  id: string;
  tracking_number?: string;
  sender_name: string;
  sender_company?: string;
  item_type: string;
  item_title: string;
  size: string;
  priority: string;
  status: string;
  received_date: string;
  scan_requested: boolean;
  forward_requested: boolean;
  pickup_scheduled: boolean;
  mail_requests?: any[];
}

interface MailStats {
  total_items: number;
  pending_pickup: number;
  scanned: number;
  forwarded: number;
  processing: number;
}

export const MailPackagePanel: React.FC = () => {
  const [mailItems, setMailItems] = useState<MailItem[]>([]);
  const [stats, setStats] = useState<MailStats>({
    total_items: 0,
    pending_pickup: 0,
    scanned: 0,
    forwarded: 0,
    processing: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<MailItem | null>(null);
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [serviceType, setServiceType] = useState<'scan' | 'forward' | 'pickup' | null>(null);
  const { activeWorkspace } = useWorkspace();

  // Form states for different services
  const [scanForm, setScanForm] = useState({
    email_address: '',
    priority: 'normal',
    scan_quality: 'high',
    instructions: ''
  });

  const [forwardForm, setForwardForm] = useState({
    forward_address: '',
    shipping_method: 'standard',
    priority: 'normal',
    instructions: '',
    insurance_required: false
  });

  const [pickupForm, setPickupForm] = useState({
    pickup_date: '',
    pickup_time_slot: '',
    contact_person: '',
    contact_phone: '',
    special_instructions: ''
  });

  useEffect(() => {
    if (activeWorkspace?.id) {
      loadMailItems();
    }
  }, [activeWorkspace?.id]);

  const loadMailItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('mail-services', {
        body: {
          action: 'list_mail_items',
          workspace_id: activeWorkspace?.id
        }
      });

      if (error) throw error;

      if (data.success) {
        setMailItems(data.mail_items);
        setStats(data.statistics);
      }
    } catch (error) {
      console.error('Error loading mail items:', error);
      toast.error('Failed to load mail items');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_pickup':
        return <Badge className="bg-red-100 text-red-700 border-red-200">
          <Truck className="h-3 w-3 mr-1" />
          Ready for Pickup
        </Badge>;
      case 'scanned':
        return <Badge className="bg-green-100 text-green-700 border-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Scanned
        </Badge>;
      case 'forwarded':
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">
          <Forward className="h-3 w-3 mr-1" />
          Forwarded
        </Badge>;
      case 'processing':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
          <Clock className="h-3 w-3 mr-1" />
          Processing
        </Badge>;
      case 'delivered':
        return <Badge className="bg-green-100 text-green-700 border-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Delivered
        </Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    if (priority === 'urgent') {
      return <Badge className="bg-red-500 text-white">Urgent</Badge>;
    }
    return null;
  };

  const getItemIcon = (itemType: string) => {
    switch (itemType) {
      case 'package':
      case 'business':
        return <Package className="h-5 w-5 text-primary" />;
      case 'legal':
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      default:
        return <Mail className="h-5 w-5 text-blue-500" />;
    }
  };

  const handleServiceRequest = async () => {
    if (!selectedItem || !serviceType) return;

    try {
      let requestDetails: any = {
        workspace_id: activeWorkspace?.id
      };

      switch (serviceType) {
        case 'scan':
          requestDetails = { ...requestDetails, ...scanForm };
          break;
        case 'forward':
          requestDetails = { ...requestDetails, ...forwardForm };
          break;
        case 'pickup':
          requestDetails = { ...requestDetails, ...pickupForm };
          break;
      }

      const { data, error } = await supabase.functions.invoke('mail-services', {
        body: {
          action: `request_${serviceType}`,
          mail_item_id: selectedItem.id,
          request_details: requestDetails
        }
      });

      if (error) throw error;

      if (data.success) {
        toast.success(data.message);
        setServiceDialogOpen(false);
        setSelectedItem(null);
        setServiceType(null);
        loadMailItems(); // Refresh the list
      }
    } catch (error) {
      console.error('Service request error:', error);
      toast.error('Failed to submit service request');
    }
  };

  const openServiceDialog = (item: MailItem, service: 'scan' | 'forward' | 'pickup') => {
    setSelectedItem(item);
    setServiceType(service);
    setServiceDialogOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Mail & Package Handling
          </CardTitle>
          {stats.pending_pickup > 0 && (
            <Badge className="bg-red-100 text-red-700 border-red-200">
              {stats.pending_pickup} pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-700">{stats.total_items}</div>
            <div className="text-sm text-blue-600">Total Items</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-red-700">{stats.pending_pickup}</div>
            <div className="text-sm text-red-600">Pending Pickup</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-700">{stats.scanned}</div>
            <div className="text-sm text-green-600">Scanned</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">{stats.forwarded}</div>
            <div className="text-sm text-purple-600">Forwarded</div>
          </div>
        </div>

        {/* Recent Mail & Packages */}
        <div>
          <h4 className="font-medium text-sm mb-3">Recent Mail & Packages</h4>
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8">
                <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4 animate-pulse" />
                <p className="text-muted-foreground">Loading mail items...</p>
              </div>
            ) : mailItems.length === 0 ? (
              <div className="text-center py-8">
                <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No mail items found</p>
              </div>
            ) : (
              mailItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {getItemIcon(item.item_type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-sm">{item.item_title}</h3>
                        {getPriorityBadge(item.priority)}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>From: {item.sender_name}</span>
                        {item.sender_company && <span>{item.sender_company}</span>}
                        <span>{new Date(item.received_date).toLocaleDateString()}</span>
                        <span>Size: {item.size}</span>
                        {item.tracking_number && (
                          <span>Tracking: {item.tracking_number}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(item.status)}
                    {item.status === 'pending_pickup' && (
                      <Button
                        size="sm"
                        onClick={() => openServiceDialog(item, 'pickup')}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Calendar className="h-4 w-4 mr-1" />
                        Schedule Pickup
                      </Button>
                    )}
                    {!item.scan_requested && item.status !== 'scanned' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openServiceDialog(item, 'scan')}
                      >
                        <ScanText className="h-4 w-4 mr-1" />
                        Request Scan
                      </Button>
                    )}
                    {!item.forward_requested && item.status !== 'forwarded' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openServiceDialog(item, 'forward')}
                      >
                        <Forward className="h-4 w-4 mr-1" />
                        Forward
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Mail Services */}
        <div className="pt-4 border-t">
          <h4 className="font-medium text-sm mb-3">Mail Services</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              className="h-20 flex-col gap-2"
              onClick={() => mailItems.length > 0 && openServiceDialog(mailItems[0], 'scan')}
            >
              <ScanText className="h-6 w-6" />
              <span className="text-sm">Request Scan & Email</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex-col gap-2"
              onClick={() => mailItems.length > 0 && openServiceDialog(mailItems[0], 'forward')}
            >
              <Forward className="h-6 w-6" />
              <span className="text-sm">Forward Mail</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex-col gap-2"
              onClick={() => mailItems.length > 0 && openServiceDialog(mailItems[0], 'pickup')}
            >
              <Calendar className="h-6 w-6" />
              <span className="text-sm">Schedule Pickup</span>
            </Button>
          </div>
        </div>

        {/* Service Request Dialog */}
        <Dialog open={serviceDialogOpen} onOpenChange={setServiceDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {serviceType === 'scan' && 'Request Scan & Email'}
                {serviceType === 'forward' && 'Forward Mail'}
                {serviceType === 'pickup' && 'Schedule Pickup'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedItem && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-sm">{selectedItem.item_title}</div>
                  <div className="text-xs text-muted-foreground">
                    From: {selectedItem.sender_name}
                  </div>
                </div>
              )}

              {serviceType === 'scan' && (
                <>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter email address"
                      value={scanForm.email_address}
                      onChange={(e) => setScanForm(prev => ({ ...prev, email_address: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={scanForm.priority} onValueChange={(value) => setScanForm(prev => ({ ...prev, priority: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="instructions">Special Instructions</Label>
                    <Textarea
                      id="instructions"
                      placeholder="Any special instructions..."
                      value={scanForm.instructions}
                      onChange={(e) => setScanForm(prev => ({ ...prev, instructions: e.target.value }))}
                    />
                  </div>
                </>
              )}

              {serviceType === 'forward' && (
                <>
                  <div>
                    <Label htmlFor="address">Forward to Address</Label>
                    <Textarea
                      id="address"
                      placeholder="Enter complete address"
                      value={forwardForm.forward_address}
                      onChange={(e) => setForwardForm(prev => ({ ...prev, forward_address: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipping">Shipping Method</Label>
                    <Select value={forwardForm.shipping_method} onValueChange={(value) => setForwardForm(prev => ({ ...prev, shipping_method: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard (3-5 days)</SelectItem>
                        <SelectItem value="express">Express (1-2 days)</SelectItem>
                        <SelectItem value="overnight">Overnight</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="forward-instructions">Special Instructions</Label>
                    <Textarea
                      id="forward-instructions"
                      placeholder="Any special instructions..."
                      value={forwardForm.instructions}
                      onChange={(e) => setForwardForm(prev => ({ ...prev, instructions: e.target.value }))}
                    />
                  </div>
                </>
              )}

              {serviceType === 'pickup' && (
                <>
                  <div>
                    <Label htmlFor="pickup-date">Pickup Date</Label>
                    <Input
                      id="pickup-date"
                      type="date"
                      value={pickupForm.pickup_date}
                      onChange={(e) => setPickupForm(prev => ({ ...prev, pickup_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="time-slot">Time Slot</Label>
                    <Select value={pickupForm.pickup_time_slot} onValueChange={(value) => setPickupForm(prev => ({ ...prev, pickup_time_slot: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time slot" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="9am-12pm">9:00 AM - 12:00 PM</SelectItem>
                        <SelectItem value="12pm-3pm">12:00 PM - 3:00 PM</SelectItem>
                        <SelectItem value="3pm-6pm">3:00 PM - 6:00 PM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="contact-person">Contact Person</Label>
                    <Input
                      id="contact-person"
                      placeholder="Name of person for pickup"
                      value={pickupForm.contact_person}
                      onChange={(e) => setPickupForm(prev => ({ ...prev, contact_person: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-phone">Contact Phone</Label>
                    <Input
                      id="contact-phone"
                      placeholder="Phone number"
                      value={pickupForm.contact_phone}
                      onChange={(e) => setPickupForm(prev => ({ ...prev, contact_phone: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pickup-instructions">Special Instructions</Label>
                    <Textarea
                      id="pickup-instructions"
                      placeholder="Any special instructions..."
                      value={pickupForm.special_instructions}
                      onChange={(e) => setPickupForm(prev => ({ ...prev, special_instructions: e.target.value }))}
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setServiceDialogOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleServiceRequest}
                  className="flex-1"
                >
                  Submit Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};