import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Mail,
  Send,
  Users,
  Target,
  BarChart,
  Calendar,
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
  Eye,
  Settings,
  Filter,
  Download,
  Clock,
  TrendingUp,
  UserCheck,
  MousePointer
} from 'lucide-react';
import { toast } from 'sonner';

interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  content: string;
  type: 'newsletter' | 'promotional' | 'transactional' | 'drip';
  status: 'draft' | 'scheduled' | 'sent' | 'active';
  segment: string;
  scheduled_at?: string;
  created_at: string;
  sent_count: number;
  open_rate: number;
  click_rate: number;
  unsubscribe_rate: number;
}

interface EmailSegment {
  id: string;
  name: string;
  description: string;
  criteria: any;
  subscriber_count: number;
  created_at: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  category: string;
  preview_image: string;
  html_content: string;
  is_premium: boolean;
}

export const MarketingCampaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([
    {
      id: '1',
      name: 'Monthly Newsletter - January',
      subject: 'New Year, New Features!',
      content: 'Welcome to our January newsletter...',
      type: 'newsletter',
      status: 'sent',
      segment: 'all-subscribers',
      created_at: '2024-01-15',
      sent_count: 15000,
      open_rate: 24.5,
      click_rate: 3.2,
      unsubscribe_rate: 0.1
    },
    {
      id: '2',
      name: 'Product Launch Campaign',
      subject: 'Introducing Our Latest Feature',
      content: 'We\'re excited to announce...',
      type: 'promotional',
      status: 'active',
      segment: 'engaged-users',
      created_at: '2024-01-20',
      sent_count: 8500,
      open_rate: 31.2,
      click_rate: 5.8,
      unsubscribe_rate: 0.2
    }
  ]);

  const [segments, setSegments] = useState<EmailSegment[]>([
    {
      id: '1',
      name: 'All Subscribers',
      description: 'All email subscribers',
      criteria: {},
      subscriber_count: 15000,
      created_at: '2024-01-01'
    },
    {
      id: '2',
      name: 'Engaged Users',
      description: 'Users who opened emails in last 30 days',
      criteria: { engagement: 'high' },
      subscriber_count: 8500,
      created_at: '2024-01-01'
    },
    {
      id: '3',
      name: 'New Customers',
      description: 'Customers who joined in last 7 days',
      criteria: { signup_date: 'last_7_days' },
      subscriber_count: 250,
      created_at: '2024-01-15'
    }
  ]);

  const [templates, setTemplates] = useState<EmailTemplate[]>([
    {
      id: '1',
      name: 'Newsletter Template',
      category: 'Newsletter',
      preview_image: '/api/placeholder/300/200',
      html_content: '<html>Newsletter template</html>',
      is_premium: false
    },
    {
      id: '2',
      name: 'Product Announcement',
      category: 'Promotional',
      preview_image: '/api/placeholder/300/200',
      html_content: '<html>Product template</html>',
      is_premium: true
    }
  ]);

  const [selectedCampaign, setSelectedCampaign] = useState<EmailCampaign | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const campaignTypes = [
    { value: 'newsletter', label: 'Newsletter', description: 'Regular updates and news' },
    { value: 'promotional', label: 'Promotional', description: 'Product promotions and offers' },
    { value: 'transactional', label: 'Transactional', description: 'Order confirmations, receipts' },
    { value: 'drip', label: 'Drip Campaign', description: 'Automated email sequences' }
  ];

  const createNewCampaign = () => {
    const newCampaign: EmailCampaign = {
      id: Date.now().toString(),
      name: '',
      subject: '',
      content: '',
      type: 'newsletter',
      status: 'draft',
      segment: 'all-subscribers',
      created_at: new Date().toISOString().split('T')[0],
      sent_count: 0,
      open_rate: 0,
      click_rate: 0,
      unsubscribe_rate: 0
    };

    setSelectedCampaign(newCampaign);
    setIsCreating(true);
    setCurrentStep(1);
  };

  const saveCampaign = () => {
    if (!selectedCampaign) return;

    if (isCreating) {
      setCampaigns(prev => [selectedCampaign, ...prev]);
      setIsCreating(false);
      toast.success('Campaign created successfully');
    } else {
      setCampaigns(prev => prev.map(campaign =>
        campaign.id === selectedCampaign.id ? selectedCampaign : campaign
      ));
      toast.success('Campaign updated successfully');
    }

    setSelectedCampaign(null);
  };

  const sendCampaign = (campaignId: string) => {
    setCampaigns(prev => prev.map(campaign =>
      campaign.id === campaignId 
        ? { ...campaign, status: 'sent', sent_count: Math.floor(Math.random() * 10000) + 5000 }
        : campaign
    ));
    toast.success('Campaign sent successfully');
  };

  const duplicateCampaign = (campaign: EmailCampaign) => {
    const duplicated = {
      ...campaign,
      id: Date.now().toString(),
      name: `${campaign.name} (Copy)`,
      status: 'draft' as const,
      sent_count: 0,
      open_rate: 0,
      click_rate: 0,
      unsubscribe_rate: 0
    };

    setCampaigns(prev => [duplicated, ...prev]);
    toast.success('Campaign duplicated');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-500';
      case 'active': return 'bg-blue-500';
      case 'scheduled': return 'bg-orange-500';
      case 'draft': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'newsletter': return Mail;
      case 'promotional': return Target;
      case 'transactional': return UserCheck;
      case 'drip': return Clock;
      default: return Mail;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="segments">Segments</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-6">
          {!selectedCampaign && !isCreating && (
            <>
              {/* Campaign Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Total Sent
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {campaigns.reduce((sum, campaign) => sum + campaign.sent_count, 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-green-600">+12% from last month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      Avg Open Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(campaigns.reduce((sum, campaign) => sum + campaign.open_rate, 0) / campaigns.length).toFixed(1)}%
                    </div>
                    <p className="text-xs text-green-600">+2.1% from last month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <MousePointer className="h-4 w-4" />
                      Avg Click Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(campaigns.reduce((sum, campaign) => sum + campaign.click_rate, 0) / campaigns.length).toFixed(1)}%
                    </div>
                    <p className="text-xs text-green-600">+0.8% from last month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Total Subscribers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {segments.find(s => s.name === 'All Subscribers')?.subscriber_count.toLocaleString()}
                    </div>
                    <p className="text-xs text-green-600">+156 this week</p>
                  </CardContent>
                </Card>
              </div>

              {/* Campaigns List */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Email Campaigns</CardTitle>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-2" />
                        Filter
                      </Button>
                      <Button onClick={createNewCampaign}>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Campaign
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {campaigns.map(campaign => {
                      const TypeIcon = getTypeIcon(campaign.type);
                      return (
                        <div key={campaign.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <TypeIcon className="h-5 w-5 text-primary" />
                                <h3 className="font-medium">{campaign.name}</h3>
                                <Badge className={getStatusColor(campaign.status)}>
                                  {campaign.status}
                                </Badge>
                                <Badge variant="outline">{campaign.type}</Badge>
                              </div>
                              
                              <p className="text-sm text-muted-foreground mb-3">
                                Subject: {campaign.subject}
                              </p>
                              
                              <div className="grid grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Sent:</span>
                                  <div className="font-medium">{campaign.sent_count.toLocaleString()}</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Opens:</span>
                                  <div className="font-medium">{campaign.open_rate}%</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Clicks:</span>
                                  <div className="font-medium">{campaign.click_rate}%</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Created:</span>
                                  <div className="font-medium">{campaign.created_at}</div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 ml-4">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedCampaign(campaign)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => duplicateCampaign(campaign)}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                              {campaign.status === 'draft' && (
                                <Button
                                  size="sm"
                                  onClick={() => sendCampaign(campaign.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <Send className="h-4 w-4 mr-1" />
                                  Send
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Campaign Creator/Editor */}
          {(selectedCampaign || isCreating) && selectedCampaign && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {isCreating ? 'Create New Campaign' : 'Edit Campaign'}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedCampaign(null);
                        setIsCreating(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={saveCampaign}>
                      {isCreating ? 'Create Campaign' : 'Save Changes'}
                    </Button>
                  </div>
                </div>
                {isCreating && (
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        1
                      </div>
                      <span className="text-sm">Setup</span>
                    </div>
                    <div className="flex-1 h-px bg-border"></div>
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${currentStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        2
                      </div>
                      <span className="text-sm">Content</span>
                    </div>
                    <div className="flex-1 h-px bg-border"></div>
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${currentStep >= 3 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        3
                      </div>
                      <span className="text-sm">Review</span>
                    </div>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Campaign Setup */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="campaignName">Campaign Name</Label>
                      <Input
                        id="campaignName"
                        value={selectedCampaign.name}
                        onChange={(e) => setSelectedCampaign(prev => prev ? { ...prev, name: e.target.value } : null)}
                        placeholder="Enter campaign name"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="campaignType">Campaign Type</Label>
                      <Select
                        value={selectedCampaign.type}
                        onValueChange={(value: any) => setSelectedCampaign(prev => prev ? { ...prev, type: value } : null)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {campaignTypes.map(type => (
                            <SelectItem key={type.value} value={type.value}>
                              <div>
                                <div className="font-medium">{type.label}</div>
                                <div className="text-xs text-muted-foreground">{type.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="segment">Audience Segment</Label>
                      <Select
                        value={selectedCampaign.segment}
                        onValueChange={(value) => setSelectedCampaign(prev => prev ? { ...prev, segment: value } : null)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {segments.map(segment => (
                            <SelectItem key={segment.id} value={segment.id}>
                              <div>
                                <div className="font-medium">{segment.name}</div>
                                <div className="text-xs text-muted-foreground">
                                  {segment.subscriber_count.toLocaleString()} subscribers
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="subject">Email Subject</Label>
                      <Input
                        id="subject"
                        value={selectedCampaign.subject}
                        onChange={(e) => setSelectedCampaign(prev => prev ? { ...prev, subject: e.target.value } : null)}
                        placeholder="Enter email subject line"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="content">Email Content</Label>
                    <Textarea
                      id="content"
                      value={selectedCampaign.content}
                      onChange={(e) => setSelectedCampaign(prev => prev ? { ...prev, content: e.target.value } : null)}
                      placeholder="Write your email content here..."
                      rows={12}
                      className="min-h-[300px]"
                    />
                  </div>

                  {/* Email Preview */}
                  <div>
                    <Label>Email Preview</Label>
                    <div className="border rounded-lg p-4 bg-card">
                      <div className="border-b pb-2 mb-4">
                        <div className="text-sm text-muted-foreground">Subject:</div>
                        <div className="font-medium">{selectedCampaign.subject || 'Email Subject'}</div>
                      </div>
                      <div className="whitespace-pre-wrap">
                        {selectedCampaign.content || 'Email content will appear here...'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Audience Segments</CardTitle>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Segment
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {segments.map(segment => (
                  <Card key={segment.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{segment.name}</CardTitle>
                        <Button size="sm" variant="ghost">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                      <CardDescription>{segment.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Subscribers:</span>
                          <span className="font-medium">{segment.subscriber_count.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Created:</span>
                          <span className="font-medium">{segment.created_at}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Email Templates</CardTitle>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map(template => (
                  <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-0">
                      <div className="aspect-video bg-muted rounded-t-lg flex items-center justify-center">
                        <Mail className="h-12 w-12 text-muted-foreground" />
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">{template.name}</h3>
                          {template.is_premium && (
                            <Badge variant="secondary">Premium</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{template.category}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Automation</CardTitle>
              <CardDescription>
                Set up automated email sequences and triggers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Welcome Series</CardTitle>
                    <CardDescription>
                      Automated emails for new subscribers
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span>Status:</span>
                        <Badge className="bg-green-500">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Emails in sequence:</span>
                        <span className="font-medium">5</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Open rate:</span>
                        <span className="font-medium">42.3%</span>
                      </div>
                      <Button variant="outline" className="w-full">
                        Edit Sequence
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Abandoned Cart</CardTitle>
                    <CardDescription>
                      Re-engage customers who left items in cart
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span>Status:</span>
                        <Badge variant="secondary">Draft</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Emails in sequence:</span>
                        <span className="font-medium">3</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Recovery rate:</span>
                        <span className="font-medium">12.8%</span>
                      </div>
                      <Button variant="outline" className="w-full">
                        Activate Sequence
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">98.7%</div>
                <Progress value={98.7} className="mt-2" />
                <p className="text-xs text-green-600 mt-1">+0.3% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Spam Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0.2%</div>
                <Progress value={0.2} className="mt-2" />
                <p className="text-xs text-green-600 mt-1">-0.1% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Bounce Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1.1%</div>
                <Progress value={1.1} className="mt-2" />
                <p className="text-xs text-green-600 mt-1">-0.2% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">List Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+5.2%</div>
                <div className="text-sm text-muted-foreground">+156 subscribers</div>
                <p className="text-xs text-green-600 mt-1">+1.1% from last month</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Top Performing Campaigns</CardTitle>
              <CardDescription>Campaigns with highest engagement rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns
                  .sort((a, b) => (b.open_rate + b.click_rate) - (a.open_rate + a.click_rate))
                  .slice(0, 5)
                  .map((campaign, index) => (
                    <div key={campaign.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{campaign.name}</h4>
                        <p className="text-sm text-muted-foreground">{campaign.subject}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{campaign.open_rate}% opens</div>
                        <div className="text-sm text-muted-foreground">{campaign.click_rate}% clicks</div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};