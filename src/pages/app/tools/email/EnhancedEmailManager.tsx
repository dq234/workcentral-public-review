import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Mail, 
  Send, 
  Star, 
  Archive, 
  Trash2, 
  Plus, 
  Search, 
  Filter,
  BarChart3,
  Users,
  FileText,
  Zap,
  Eye,
  EyeOff,
  Reply,
  Forward,
  MoreHorizontal,
  Paperclip
} from "lucide-react";
import { useEmailManagement, EmailMessage } from '@/hooks/useEmailManagement';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

export const EnhancedEmailManager: React.FC = () => {
  const {
    messages,
    templates,
    contacts,
    campaigns,
    analytics,
    isLoading,
    sendEmail,
    createTemplate,
    addContact,
    createCampaign,
    markAsRead,
    deleteMessage,
    toggleStar,
    archiveMessage
  } = useEmailManagement();

  const [selectedFolder, setSelectedFolder] = useState('inbox');
  const [selectedMessage, setSelectedMessage] = useState<EmailMessage | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeData, setComposeData] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    body: ''
  });

  // Filter messages based on folder and search
  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.from_address.toLowerCase().includes(searchTerm.toLowerCase());
    
    switch (selectedFolder) {
      case 'inbox':
        return !message.is_sent && !message.is_archived && !message.is_draft && matchesSearch;
      case 'sent':
        return message.is_sent && matchesSearch;
      case 'drafts':
        return message.is_draft && matchesSearch;
      case 'starred':
        return message.is_starred && matchesSearch;
      case 'archive':
        return message.is_archived && matchesSearch;
      default:
        return matchesSearch;
    }
  });

  const handleSendEmail = async () => {
    try {
      await sendEmail({
        to: composeData.to.split(',').map(email => email.trim()),
        subject: composeData.subject,
        html: `<p>${composeData.body.replace(/\n/g, '<br>')}</p>`,
        text: composeData.body
      });
      
      toast.success('Email sent successfully!');
      setIsComposeOpen(false);
      setComposeData({ to: '', cc: '', bcc: '', subject: '', body: '' });
    } catch (error) {
      toast.error('Failed to send email');
    }
  };

  const handleMessageClick = async (message: EmailMessage) => {
    setSelectedMessage(message);
    if (!message.is_read) {
      try {
        await markAsRead(message.id);
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Enhanced Email Manager</h1>
          <p className="text-muted-foreground">Professional email management with advanced features</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Compose
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Compose Email</DialogTitle>
                <DialogDescription>Create and send a new email message</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="to">To</Label>
                  <Input
                    id="to"
                    placeholder="recipient@example.com"
                    value={composeData.to}
                    onChange={(e) => setComposeData(prev => ({ ...prev, to: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="Email subject"
                    value={composeData.subject}
                    onChange={(e) => setComposeData(prev => ({ ...prev, subject: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="body">Message</Label>
                  <Textarea
                    id="body"
                    placeholder="Write your message..."
                    rows={8}
                    value={composeData.body}
                    onChange={(e) => setComposeData(prev => ({ ...prev, body: e.target.value }))}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsComposeOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSendEmail}>
                    <Send className="h-4 w-4 mr-2" />
                    Send
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="col-span-3 space-y-4">
          {/* Analytics Overview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Email Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Unread</span>
                <Badge variant="secondary">{analytics.unreadCount}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Sent</span>
                <span className="text-muted-foreground">{analytics.totalSent}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Received</span>
                <span className="text-muted-foreground">{analytics.totalReceived}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Campaigns</span>
                <span className="text-muted-foreground">{campaigns.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Folders */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Folders</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                { key: 'inbox', label: 'Inbox', icon: Mail, count: messages.filter(m => !m.is_sent && !m.is_archived && !m.is_draft).length },
                { key: 'starred', label: 'Starred', icon: Star, count: messages.filter(m => m.is_starred).length },
                { key: 'sent', label: 'Sent', icon: Send, count: messages.filter(m => m.is_sent).length },
                { key: 'drafts', label: 'Drafts', icon: Mail, count: messages.filter(m => m.is_draft).length },
                { key: 'archive', label: 'Archive', icon: Archive, count: messages.filter(m => m.is_archived).length },
              ].map(folder => (
                <div
                  key={folder.key}
                  className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted transition-colors ${
                    selectedFolder === folder.key ? 'bg-muted' : ''
                  }`}
                  onClick={() => setSelectedFolder(folder.key)}
                >
                  <div className="flex items-center gap-2">
                    <folder.icon className="h-4 w-4" />
                    <span className="text-sm">{folder.label}</span>
                  </div>
                  {folder.count > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {folder.count}
                    </Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="col-span-9">
          <Tabs defaultValue="emails" className="h-full">
            <TabsList>
              <TabsTrigger value="emails">
                <Mail className="h-4 w-4 mr-2" />
                Emails
              </TabsTrigger>
              <TabsTrigger value="campaigns">
                <Zap className="h-4 w-4 mr-2" />
                Campaigns
              </TabsTrigger>
              <TabsTrigger value="templates">
                <FileText className="h-4 w-4 mr-2" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="contacts">
                <Users className="h-4 w-4 mr-2" />
                Contacts
              </TabsTrigger>
              <TabsTrigger value="analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="emails" className="mt-4 h-full">
              <div className="flex flex-col h-full">
                {/* Search */}
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search emails..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 flex-1">
                  {/* Email List */}
                  <Card className="flex flex-col">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg capitalize">
                        {selectedFolder} ({filteredMessages.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-0">
                      <div className="space-y-1 max-h-96 overflow-y-auto">
                        {filteredMessages.map((message) => (
                          <div
                            key={message.id}
                            className={`p-3 border-b cursor-pointer hover:bg-muted transition-colors ${
                              selectedMessage?.id === message.id ? 'bg-muted' : ''
                            } ${!message.is_read ? 'font-semibold' : ''}`}
                            onClick={() => handleMessageClick(message)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  {message.is_starred && (
                                    <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                  )}
                                  {message.priority !== 'normal' && (
                                    <div className={`w-2 h-2 rounded-full ${
                                      message.priority === 'urgent' ? 'bg-red-500' : 
                                      message.priority === 'high' ? 'bg-orange-500' : 'bg-blue-500'
                                    }`} />
                                  )}
                                  <span className="text-sm text-muted-foreground truncate">
                                    {message.from_name || message.from_address}
                                  </span>
                                </div>
                                <div className="text-sm font-medium truncate mb-1">
                                  {message.subject}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(new Date(message.received_at), { addSuffix: true })}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-2">
                                {!message.is_read && (
                                  <div className="w-2 h-2 rounded-full bg-primary" />
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {filteredMessages.length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No emails found</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Email Preview */}
                  <Card className="flex flex-col">
                    <CardHeader className="pb-3">
                      {selectedMessage ? (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <CardTitle className="text-lg truncate">
                              {selectedMessage.subject}
                            </CardTitle>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleStar(selectedMessage.id);
                                }}
                              >
                                <Star 
                                  className={`h-4 w-4 ${
                                    selectedMessage.is_starred 
                                      ? 'text-yellow-500 fill-current' 
                                      : 'text-muted-foreground'
                                  }`} 
                                />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => archiveMessage(selectedMessage.id)}
                              >
                                <Archive className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteMessage(selectedMessage.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>From: {selectedMessage.from_name || selectedMessage.from_address}</span>
                            <span>{formatDistanceToNow(new Date(selectedMessage.received_at), { addSuffix: true })}</span>
                          </div>
                        </div>
                      ) : (
                        <CardTitle>Select an email to view</CardTitle>
                      )}
                    </CardHeader>
                    <CardContent className="flex-1">
                      {selectedMessage ? (
                        <div className="space-y-4">
                          {selectedMessage.body_html ? (
                            <div 
                              className="prose max-w-none"
                              dangerouslySetInnerHTML={{ __html: selectedMessage.body_html }}
                            />
                          ) : (
                            <div className="whitespace-pre-wrap">
                              {selectedMessage.body_text}
                            </div>
                          )}
                          
                          <div className="flex gap-2 pt-4 border-t">
                            <Button size="sm" variant="outline">
                              <Reply className="h-4 w-4 mr-2" />
                              Reply
                            </Button>
                            <Button size="sm" variant="outline">
                              <Forward className="h-4 w-4 mr-2" />
                              Forward
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          <Mail className="h-12 w-12 opacity-50" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="campaigns" className="mt-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Email Campaigns</h3>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Campaign
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {campaigns.map((campaign) => (
                    <Card key={campaign.id}>
                      <CardHeader>
                        <CardTitle className="text-base">{campaign.name}</CardTitle>
                        <CardDescription>{campaign.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Status</span>
                            <Badge variant={campaign.status === 'sent' ? 'default' : 'secondary'}>
                              {campaign.status}
                            </Badge>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Recipients</span>
                            <span>{campaign.recipient_count}</span>
                          </div>
                          {campaign.sent_at && (
                            <div className="flex justify-between text-sm">
                              <span>Sent</span>
                              <span>{formatDistanceToNow(new Date(campaign.sent_at), { addSuffix: true })}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="templates" className="mt-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Email Templates</h3>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Template
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {templates.map((template) => (
                    <Card key={template.id}>
                      <CardHeader>
                        <CardTitle className="text-base">{template.name}</CardTitle>
                        <CardDescription>{template.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="text-sm">
                            <strong>Subject:</strong> {template.subject}
                          </div>
                          <Badge variant="outline">{template.category}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contacts" className="mt-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Email Contacts</h3>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Contact
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {contacts.map((contact) => (
                    <Card key={contact.id}>
                      <CardHeader>
                        <CardTitle className="text-base">
                          {contact.first_name || contact.last_name 
                            ? `${contact.first_name || ''} ${contact.last_name || ''}`.trim()
                            : contact.email_address
                          }
                        </CardTitle>
                        <CardDescription>{contact.email_address}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {contact.company && (
                            <div className="text-sm">
                              <strong>Company:</strong> {contact.company}
                            </div>
                          )}
                          {contact.phone && (
                            <div className="text-sm">
                              <strong>Phone:</strong> {contact.phone}
                            </div>
                          )}
                          {contact.tags && contact.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {contact.tags.map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Total Sent</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.totalSent}</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Total Received</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.totalReceived}</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Unread</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">{analytics.unreadCount}</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Contacts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{contacts.length}</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};