import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Clock, AlertCircle, CheckCircle, XCircle, Paperclip } from 'lucide-react';
import { useHelpdeskTickets, useHelpdeskCategories, useTicketAttachments } from '@/hooks/useSupport';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useRolePrompt } from '@/hooks/useRolePrompt';

const MyTickets: React.FC = () => {
  const { user } = useAuth();
  const { 
    data: tickets, 
    loading, 
    error, 
    createTicket, 
    isCreating 
  } = useHelpdeskTickets();
  const { data: categories = [] } = useHelpdeskCategories();
  const { uploadAttachment, isUploading } = useTicketAttachments();
  
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newTicket, setNewTicket] = useState({
    subject: '',
    description: '',
    category_id: '',
    priority: 'medium' as 'high' | 'medium' | 'low'
  });

  const statusIcons = {
    open: <Clock className="h-4 w-4" />,
    pending: <AlertCircle className="h-4 w-4" />,
    closed: <XCircle className="h-4 w-4" />
  };

  const statusColors = {
    open: 'destructive',
    pending: 'default',
    closed: 'secondary'
  };

  const priorityColors = {
    low: 'secondary',
    medium: 'default',
    high: 'destructive'
  };

  const handleCreateTicket = async () => {
    if (!user?.id) return;

    try {
      const ticketData = {
        subject: newTicket.subject,
        description: newTicket.description,
        category_id: newTicket.category_id || null,
        priority: newTicket.priority,
        status: 'open' as const,
        user_id: user.id
      };

      createTicket(ticketData);

      // Upload attachment if selected
      if (selectedFile && ticketData) {
        // Note: We'll need the ticket ID from the created ticket
        // This would require modifying the createTicket mutation to return the ticket
        // uploadAttachment({ file: selectedFile, ticketId: createdTicket.id });
      }

      setIsCreateDialogOpen(false);
      setNewTicket({ subject: '', description: '', category_id: '', priority: 'medium' });
      setSelectedFile(null);
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  if (selectedTicket) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" onClick={() => setSelectedTicket(null)}>
            ← Back to My Tickets
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedTicket.subject}</CardTitle>
                <CardDescription className="flex items-center space-x-4 mt-2">
                  <Badge variant={statusColors[selectedTicket.status]}>
                    {statusIcons[selectedTicket.status]}
                    <span className="ml-1">{selectedTicket.status}</span>
                  </Badge>
                  <Badge variant={priorityColors[selectedTicket.priority]}>
                    {selectedTicket.priority} priority
                  </Badge>
                  <span>Created {new Date(selectedTicket.created_at).toLocaleDateString()}</span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-semibold mb-2">Description</h4>
              <p className="whitespace-pre-wrap">{selectedTicket.description}</p>
            </div>
            
              <div>
                <h4 className="font-semibold mb-2">Category</h4>
                <Badge variant="outline">General</Badge>
              </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Support Tickets</h2>
          <p className="text-muted-foreground">View and manage your support requests</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>New Ticket</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create Support Ticket</DialogTitle>
              <DialogDescription>
                Describe your issue and we'll get back to you as soon as possible.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={newTicket.subject}
                  onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                  placeholder="Brief description of your issue"
                />
              </div>
              
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={newTicket.category_id} onValueChange={(value) => setNewTicket({ ...newTicket, category_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select value={newTicket.priority} onValueChange={(value) => setNewTicket({ ...newTicket, priority: value as 'high' | 'medium' | 'low' })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  placeholder="Please provide detailed information about your issue..."
                  rows={6}
                />
              </div>
              
              <div>
                <Label htmlFor="attachment">Attachment (optional)</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    id="attachment"
                    type="file"
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                  />
                  {selectedFile && (
                    <Badge variant="outline" className="flex items-center space-x-1">
                      <Paperclip className="h-3 w-3" />
                      <span>{selectedFile.name}</span>
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateTicket}
                  disabled={!newTicket.subject || !newTicket.description || isCreating || isUploading}
                >
                  {isCreating ? 'Creating...' : 'Create Ticket'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ) : tickets.length > 0 ? (
          tickets.map((ticket) => (
            <Card 
              key={ticket.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedTicket(ticket)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-lg">{ticket.subject}</CardTitle>
                    <div className="flex items-center space-x-4 text-sm">
                      <Badge variant={statusColors[ticket.status as keyof typeof statusColors] as any}>
                        {statusIcons[ticket.status as keyof typeof statusIcons]}
                        <span className="ml-1">{ticket.status}</span>
                      </Badge>
                      <Badge variant={priorityColors[ticket.priority as keyof typeof priorityColors] as any}>
                        {ticket.priority}
                      </Badge>
                      <Badge variant="outline">General</Badge>
                      <span className="text-muted-foreground">
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <TicketsEmptyState onCreateClick={() => setIsCreateDialogOpen(true)} />
        )}
      </div>
    </div>
  );
};

const TicketsEmptyState: React.FC<{ onCreateClick: () => void }> = ({ onCreateClick }) => {
  const prompt = useRolePrompt({ module: 'tickets', state: 'empty', crossSell: true });
  return (
    <Card>
      <CardContent className="p-6 text-center space-y-4">
        <div className="flex justify-center">
          <Clock className="h-12 w-12 text-muted-foreground" />
        </div>
        <div>
          <h3 className="font-semibold">{prompt.title || 'No Support Tickets'}</h3>
          <p className="text-muted-foreground">{prompt.body}</p>
        </div>
        {prompt.ctas?.[0] ? (
          <Button onClick={onCreateClick}>{prompt.ctas[0].label}</Button>
        ) : (
          <Button onClick={onCreateClick}>Create Your First Ticket</Button>
        )}
      </CardContent>
    </Card>
  );
};

export default MyTickets;