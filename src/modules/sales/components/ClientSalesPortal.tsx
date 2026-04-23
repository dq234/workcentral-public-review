import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  User, 
  FileText, 
  Download, 
  Upload, 
  PenTool,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Calendar,
  DollarSign,
  Share2,
  Eye,
  Edit3
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Deal {
  id: string;
  title: string;
  value: number;
  stage: string;
  probability: number;
  expectedCloseDate: string;
  description: string;
  status: 'active' | 'pending' | 'closed_won' | 'closed_lost';
}

interface Document {
  id: string;
  name: string;
  type: 'proposal' | 'contract' | 'invoice' | 'presentation';
  status: 'draft' | 'pending_review' | 'approved' | 'signed';
  uploadDate: string;
  size: string;
  signatureRequired: boolean;
  signedBy?: string[];
  signedDate?: string;
}

interface Message {
  id: string;
  from: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file' | 'meeting_invite';
  attachments?: string[];
}

interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  type: 'discovery' | 'demo' | 'negotiation' | 'closing';
  attendees: string[];
  status: 'scheduled' | 'completed' | 'cancelled';
  meetingLink?: string;
}

const ClientSalesPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSigningDocument, setIsSigningDocument] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

  // Mock data - in real app, this would come from API based on client authentication
  const [clientInfo] = useState({
    companyName: 'Acme Corporation',
    contactPerson: 'John Smith',
    email: 'john.smith@acme.com',
    phone: '+1 (555) 123-4567'
  });

  const [currentDeal] = useState<Deal>({
    id: 'deal_123',
    title: 'Enterprise Software Implementation',
    value: 125000,
    stage: 'Proposal Review',
    probability: 75,
    expectedCloseDate: '2024-02-15',
    description: 'Complete digital transformation package including CRM, analytics, and training.',
    status: 'active'
  });

  const [documents] = useState<Document[]>([
    {
      id: 'doc_1',
      name: 'Enterprise Software Proposal',
      type: 'proposal',
      status: 'pending_review',
      uploadDate: '2024-01-10',
      size: '2.4 MB',
      signatureRequired: false
    },
    {
      id: 'doc_2',
      name: 'Master Service Agreement',
      type: 'contract',
      status: 'draft',
      uploadDate: '2024-01-12',
      size: '1.8 MB',
      signatureRequired: true
    },
    {
      id: 'doc_3',
      name: 'Technical Implementation Plan',
      type: 'presentation',
      status: 'approved',
      uploadDate: '2024-01-08',
      size: '5.2 MB',
      signatureRequired: false
    }
  ]);

  const [messages] = useState<Message[]>([
    {
      id: 'msg_1',
      from: 'Sarah Johnson (Sales Manager)',
      content: 'Hi John, I\'ve uploaded the revised proposal based on our last discussion. Please review when you have a chance.',
      timestamp: '2024-01-15T10:30:00Z',
      type: 'text'
    },
    {
      id: 'msg_2',
      from: 'John Smith',
      content: 'Thanks Sarah! The proposal looks great. I have a few questions about the implementation timeline.',
      timestamp: '2024-01-15T14:15:00Z',
      type: 'text'
    },
    {
      id: 'msg_3',
      from: 'Sarah Johnson (Sales Manager)',
      content: 'I\'ve scheduled a call for tomorrow to discuss the timeline in detail.',
      timestamp: '2024-01-15T16:45:00Z',
      type: 'meeting_invite'
    }
  ]);

  const [upcomingMeetings] = useState<Meeting[]>([
    {
      id: 'meeting_1',
      title: 'Implementation Timeline Discussion',
      date: '2024-01-16T15:00:00Z',
      duration: 60,
      type: 'demo',
      attendees: ['Sarah Johnson', 'John Smith', 'Mike Chen'],
      status: 'scheduled',
      meetingLink: 'https://meet.company.com/abc123'
    },
    {
      id: 'meeting_2',
      title: 'Final Proposal Review',
      date: '2024-01-20T10:00:00Z',
      duration: 90,
      type: 'closing',
      attendees: ['Sarah Johnson', 'John Smith', 'Legal Team'],
      status: 'scheduled'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'signed':
      case 'closed_won':
      case 'completed':
        return 'text-green-600';
      case 'pending_review':
      case 'pending':
      case 'scheduled':
        return 'text-yellow-600';
      case 'draft':
      case 'active':
        return 'text-blue-600';
      case 'closed_lost':
      case 'cancelled':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
      case 'signed':
      case 'closed_won':
      case 'completed':
        return 'default';
      case 'pending_review':
      case 'pending':
      case 'scheduled':
        return 'secondary';
      case 'draft':
      case 'active':
        return 'outline';
      case 'closed_lost':
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handleDocumentSign = (document: Document) => {
    setSelectedDocument(document);
    setIsSigningDocument(true);
  };

  const handleSignDocument = () => {
    // In real app, this would handle e-signature process
    console.log('Signing document:', selectedDocument?.name);
    setIsSigningDocument(false);
    setSelectedDocument(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Client Sales Portal</h2>
          <p className="text-muted-foreground">
            Welcome back, {clientInfo.contactPerson} from {clientInfo.companyName}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1">
            <CheckCircle className="mr-2 h-4 w-4" />
            Verified Client
          </Badge>
          <Button variant="outline">
            <Share2 className="mr-2 h-4 w-4" />
            Share Portal
          </Button>
        </div>
      </div>

      {/* Deal Overview Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{currentDeal.title}</CardTitle>
              <CardDescription>Deal ID: {currentDeal.id}</CardDescription>
            </div>
            <Badge variant={getStatusBadge(currentDeal.status)}>
              {currentDeal.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-sm text-muted-foreground">Deal Value</div>
              <div className="text-2xl font-bold">${currentDeal.value.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Current Stage</div>
              <div className="font-semibold">{currentDeal.stage}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Success Probability</div>
              <div className="flex items-center space-x-2">
                <Progress value={currentDeal.probability} className="w-16" />
                <span className="font-semibold">{currentDeal.probability}%</span>
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Expected Close</div>
              <div className="font-semibold">{formatDate(currentDeal.expectedCloseDate)}</div>
            </div>
          </div>
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <p className="text-sm">{currentDeal.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="meetings">Meetings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates on your deal</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Proposal uploaded</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Meeting scheduled</p>
                      <p className="text-xs text-muted-foreground">Yesterday</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Contract in review</p>
                      <p className="text-xs text-muted-foreground">3 days ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Sales Team</CardTitle>
                <CardDescription>Your dedicated contact team</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Sarah Johnson</p>
                      <p className="text-sm text-muted-foreground">Sales Manager</p>
                      <p className="text-xs text-muted-foreground">sarah.johnson@company.com</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Mike Chen</p>
                      <p className="text-sm text-muted-foreground">Technical Consultant</p>
                      <p className="text-xs text-muted-foreground">mike.chen@company.com</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Deal Documents</CardTitle>
              <CardDescription>Proposals, contracts, and other important files</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {documents.map((doc) => (
                  <div key={doc.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <h4 className="font-semibold">{doc.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {doc.type.replace('_', ' ').toUpperCase()} • {doc.size} • {formatDate(doc.uploadDate)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getStatusBadge(doc.status)}>
                          {doc.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        {doc.signatureRequired && doc.status !== 'signed' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleDocumentSign(doc)}
                            className="ml-2"
                          >
                            <PenTool className="mr-2 h-4 w-4" />
                            Sign
                          </Button>
                        )}
                        <Button variant="outline" size="sm">
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                        <Button variant="outline" size="sm">
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </div>
                    </div>
                    
                    {doc.signatureRequired && (
                      <div className="mt-2 p-2 bg-muted rounded text-sm">
                        <AlertCircle className="inline mr-2 h-4 w-4 text-yellow-600" />
                        Signature required before proceeding
                      </div>
                    )}
                    
                    {doc.signedBy && (
                      <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                        <CheckCircle className="inline mr-2 h-4 w-4 text-green-600" />
                        Signed by: {doc.signedBy.join(', ')} on {doc.signedDate ? formatDate(doc.signedDate) : 'Unknown date'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Communication history with your sales team</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-4">
                {messages.map((message) => (
                  <div key={message.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{message.from}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatDateTime(message.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm">{message.content}</p>
                    {message.type === 'meeting_invite' && (
                      <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                        <Calendar className="inline mr-2 h-4 w-4 text-blue-600" />
                        Meeting invitation included
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4">
                <div className="space-y-3">
                  <Textarea 
                    placeholder="Type your message here..." 
                    className="min-h-[100px]"
                  />
                  <div className="flex justify-between items-center">
                    <Button variant="outline" size="sm">
                      <Upload className="mr-2 h-4 w-4" />
                      Attach File
                    </Button>
                    <Button>
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Send Message
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="meetings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Meetings</CardTitle>
              <CardDescription>Scheduled calls and presentations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingMeetings.map((meeting) => (
                  <div key={meeting.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold">{meeting.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {formatDateTime(meeting.date)} • {meeting.duration} minutes
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getStatusBadge(meeting.status)}>
                          {meeting.status.toUpperCase()}
                        </Badge>
                        {meeting.meetingLink && meeting.status === 'scheduled' && (
                          <Button size="sm">
                            Join Meeting
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-2">
                      <div className="text-sm text-muted-foreground">Attendees:</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {meeting.attendees.map((attendee, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {attendee}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mt-2 text-sm">
                      <span className="text-muted-foreground">Type: </span>
                      <span className="capitalize">{meeting.type.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Document Signing Dialog */}
      <Dialog open={isSigningDocument} onOpenChange={setIsSigningDocument}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sign Document</DialogTitle>
            <DialogDescription>
              You are about to digitally sign: {selectedDocument?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 border rounded">
              <p className="text-sm">
                By clicking "Sign Document" below, you agree to the terms and conditions 
                outlined in this document. This constitutes a legal electronic signature.
              </p>
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setIsSigningDocument(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button onClick={handleSignDocument} className="flex-1">
                <PenTool className="mr-2 h-4 w-4" />
                Sign Document
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientSalesPortal;