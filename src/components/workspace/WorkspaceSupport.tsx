import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  HeadphonesIcon, 
  MessageSquare, 
  Phone, 
  Plus,
  Clock,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Mail,
  Calendar,
  User
} from 'lucide-react';
import { useWorkspaceSupport } from '@/hooks/useWorkspaceSupport';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export const WorkspaceSupport: React.FC = () => {
  const {
    supportTickets,
    callbackRequests,
    isLoading,
    createTicket,
    requestCallback,
    isCreatingTicket,
    isRequestingCallback,
    getActiveTickets,
    getPendingCallbacks
  } = useWorkspaceSupport();

  const [ticketFormOpen, setTicketFormOpen] = useState(false);
  const [callbackFormOpen, setCallbackFormOpen] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    description: '',
    priority: 'medium',
    category: 'general'
  });
  const [callbackForm, setCallbackForm] = useState({
    phone_number: '',
    preferred_time: '',
    reason: ''
  });

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    createTicket(ticketForm);
    setTicketForm({ subject: '', description: '', priority: 'medium', category: 'general' });
    setTicketFormOpen(false);
  };

  const handleRequestCallback = (e: React.FormEvent) => {
    e.preventDefault();
    requestCallback(callbackForm);
    setCallbackForm({ phone_number: '', preferred_time: '', reason: '' });
    setCallbackFormOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'default';
      case 'in_progress':
        return 'secondary';
      case 'waiting_response':
        return 'warning';
      case 'resolved':
        return 'success';
      case 'closed':
        return 'outline';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'destructive';
      case 'high':
        return 'warning';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const activeTickets = getActiveTickets();
  const pendingCallbacks = getPendingCallbacks();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HeadphonesIcon className="h-5 w-5 text-primary" />
          Workspace Support
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Actions */}
        <div className="space-y-3">
          <Dialog open={ticketFormOpen} onOpenChange={setTicketFormOpen}>
            <DialogTrigger asChild>
              <Button className="w-full justify-start">
                <MessageSquare className="h-4 w-4 mr-2" />
                Submit Support Ticket
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Support Ticket</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select 
                      value={ticketForm.priority} 
                      onValueChange={(value) => setTicketForm(prev => ({ ...prev, priority: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select 
                      value={ticketForm.category} 
                      onValueChange={(value) => setTicketForm(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="billing">Billing</SelectItem>
                        <SelectItem value="access">Access</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="Brief description of your issue"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Detailed description of your issue or request"
                    rows={4}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setTicketFormOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isCreatingTicket}>
                    {isCreatingTicket ? 'Creating...' : 'Create Ticket'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={callbackFormOpen} onOpenChange={setCallbackFormOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full justify-start">
                <Phone className="h-4 w-4 mr-2" />
                Request Callback
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Callback</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleRequestCallback} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={callbackForm.phone_number}
                    onChange={(e) => setCallbackForm(prev => ({ ...prev, phone_number: e.target.value }))}
                    placeholder="+234 123 456 7890"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preferred_time">Preferred Time (Optional)</Label>
                  <Input
                    id="preferred_time"
                    value={callbackForm.preferred_time}
                    onChange={(e) => setCallbackForm(prev => ({ ...prev, preferred_time: e.target.value }))}
                    placeholder="e.g., Tomorrow morning, 2-4 PM today"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Call (Optional)</Label>
                  <Textarea
                    id="reason"
                    value={callbackForm.reason}
                    onChange={(e) => setCallbackForm(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Brief description of what you'd like to discuss"
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setCallbackFormOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isRequestingCallback}>
                    {isRequestingCallback ? 'Requesting...' : 'Request Callback'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Active Items */}
        {(activeTickets.length > 0 || pendingCallbacks.length > 0) && (
          <Tabs defaultValue="tickets" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="tickets" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Active Tickets
                {activeTickets.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {activeTickets.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="callbacks" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Pending Calls
                {pendingCallbacks.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {pendingCallbacks.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tickets" className="space-y-3 mt-4">
              {activeTickets.length === 0 ? (
                <div className="text-center py-6">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No active support tickets</p>
                </div>
              ) : (
                activeTickets.map((ticket) => (
                  <div key={ticket.id} className="p-4 rounded-lg border bg-card space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-medium">{ticket.subject}</h4>
                        <p className="text-xs text-muted-foreground">#{ticket.ticket_number}</p>
                      </div>
                      <Badge variant={getStatusColor(ticket.status) as any}>
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <Badge variant={getPriorityColor(ticket.priority) as any} className="capitalize">
                          {ticket.priority}
                        </Badge>
                        <span className="text-muted-foreground capitalize">
                          {ticket.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(ticket.created_at), 'MMM dd, HH:mm')}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="callbacks" className="space-y-3 mt-4">
              {pendingCallbacks.length === 0 ? (
                <div className="text-center py-6">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No pending callback requests</p>
                </div>
              ) : (
                pendingCallbacks.map((callback) => (
                  <div key={callback.id} className="p-4 rounded-lg border bg-card space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          <span className="font-medium">{callback.phone_number}</span>
                        </div>
                        {callback.preferred_time && (
                          <p className="text-sm text-muted-foreground">
                            Preferred: {callback.preferred_time}
                          </p>
                        )}
                      </div>
                      <Badge variant="secondary">
                        {callback.status}
                      </Badge>
                    </div>
                    
                    {callback.reason && (
                      <p className="text-sm text-muted-foreground">
                        {callback.reason}
                      </p>
                    )}
                    
                    <div className="text-xs text-muted-foreground">
                      Requested {format(new Date(callback.created_at), 'MMM dd, HH:mm')}
                    </div>
                  </div>
                ))
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Contact Options */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Additional Support Options</h4>
          <div className="grid grid-cols-1 gap-2">
            <Button variant="ghost" className="justify-start h-auto p-3">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary" />
                <div className="text-left">
                  <p className="font-medium text-sm">Email Support</p>
                  <p className="text-xs text-muted-foreground">support@workcentral.io</p>
                </div>
                <ExternalLink className="h-4 w-4 ml-auto" />
              </div>
            </Button>
            
            <Button variant="ghost" className="justify-start h-auto p-3">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-primary" />
                <div className="text-left">
                  <p className="font-medium text-sm">Live Chat</p>
                  <p className="text-xs text-muted-foreground">Available 9 AM - 6 PM WAT</p>
                </div>
                <ExternalLink className="h-4 w-4 ml-auto" />
              </div>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};