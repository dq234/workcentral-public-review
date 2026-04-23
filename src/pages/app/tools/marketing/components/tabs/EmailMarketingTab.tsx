import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Mail, Edit, BarChart3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useEmailMarketing, EmailCampaign } from '@/hooks/useEmailMarketing';
import EmailEditor from '../email/EmailEditor';
import EmailListManager from '../email/EmailListManager';

const EmailMarketingTab: React.FC = () => {
  const { 
    campaigns, 
    emailLists, 
    loading, 
    createCampaign, 
    updateCampaign, 
    sendCampaign,
    getSubscribers,
    getCampaignStats
  } = useEmailMarketing();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('campaigns');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<EmailCampaign | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [stats, setStats] = useState<any>(null);
  
  // Create campaign form
  const [campaignName, setCampaignName] = useState('');
  const [campaignSubject, setCampaignSubject] = useState('');
  const [selectedListId, setSelectedListId] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      const campaignStats = await getCampaignStats();
      setStats(campaignStats);
    };
    
    if (campaigns.length > 0) {
      loadStats();
    }
  }, [campaigns]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || campaign.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateCampaign = async () => {
    if (!campaignName.trim() || !campaignSubject.trim()) return;

    try {
      const newCampaign = await createCampaign({
        name: campaignName,
        subject: campaignSubject,
        content: '<p>Your email content goes here...</p>',
        status: 'draft',
        recipient_list_id: selectedListId || undefined
      });
      
      resetCreateForm();
      setIsCreateDialogOpen(false);
      
      if (newCampaign) {
        setSelectedCampaign(newCampaign);
        setIsEditorOpen(true);
      }
    } catch (error) {
      console.error('Error creating campaign:', error);
    }
  };

  const resetCreateForm = () => {
    setCampaignName('');
    setCampaignSubject('');
    setSelectedListId('');
  };

  const handleEditCampaign = (campaign: EmailCampaign) => {
    setSelectedCampaign(campaign);
    setIsEditorOpen(true);
  };

  const handleSaveCampaign = async () => {
    if (!selectedCampaign) return;

    await updateCampaign(selectedCampaign.id, {
      subject: selectedCampaign.subject,
      content: selectedCampaign.content
    });
  };

  const handleSendCampaign = async () => {
    if (!selectedCampaign || !selectedCampaign.recipient_list_id) return;

    const subscribers = await getSubscribers(selectedCampaign.recipient_list_id);
    if (!subscribers || subscribers.length === 0) {
      alert('No subscribers found in the selected list');
      return;
    }

    const recipientEmails = subscribers.map(sub => sub.email);
    await sendCampaign(selectedCampaign.id, recipientEmails);
    setIsEditorOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-green-100 text-green-800';
      case 'sending':
        return 'bg-blue-100 text-blue-800';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'paused':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="campaigns">
              <Mail className="h-4 w-4 mr-2" />
              Campaigns
            </TabsTrigger>
            <TabsTrigger value="lists">
              <Mail className="h-4 w-4 mr-2" />
              Email Lists
            </TabsTrigger>
          </TabsList>
          
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
        </div>

        <TabsContent value="campaigns" className="space-y-6">
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Input
                placeholder="Search campaigns..." 
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Campaigns</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="sending">Sending</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalCampaigns}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Emails Sent</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalSent.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg Open Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageOpenRate.toFixed(1)}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg Click Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageClickRate.toFixed(1)}%</div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Campaigns List */}
          {loading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">Loading campaigns...</span>
                </div>
              </CardContent>
            </Card>
          ) : filteredCampaigns.length > 0 ? (
            <div className="space-y-4">
              {filteredCampaigns.map(campaign => (
                <Card key={campaign.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start">
                          <div className="mr-4 mt-1 bg-primary/10 rounded-full p-2">
                            <Mail className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{campaign.name}</h3>
                              <Badge className={getStatusColor(campaign.status)}>
                                {campaign.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{campaign.subject}</p>
                            <div className="flex gap-4 text-xs text-muted-foreground">
                              {campaign.sent_count && (
                                <span>Sent: {campaign.sent_count.toLocaleString()}</span>
                              )}
                              {campaign.open_count && (
                                <span>Opens: {campaign.open_count.toLocaleString()}</span>
                              )}
                              {campaign.click_count && (
                                <span>Clicks: {campaign.click_count.toLocaleString()}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditCampaign(campaign)}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm">
                          <BarChart3 className="h-4 w-4 mr-2" />
                          Analytics
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-10 pb-10 flex flex-col items-center justify-center text-center">
                <div className="rounded-full bg-primary/10 p-3 mb-3">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">No email campaigns found</h3>
                <p className="text-muted-foreground mb-4 max-w-md">
                  {searchTerm || statusFilter !== 'all' ? 
                    'No campaigns match your current filters.' : 
                    "You haven't created any email campaigns yet."}
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Email Campaign
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="lists">
          <EmailListManager />
        </TabsContent>
      </Tabs>

      {/* Create Campaign Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create Email Campaign</DialogTitle>
            <DialogDescription>
              Create a new email marketing campaign.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="campaignName">Campaign Name</Label>
              <Input
                id="campaignName"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="Monthly Newsletter"
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="campaignSubject">Email Subject</Label>
              <Input
                id="campaignSubject"
                value={campaignSubject}
                onChange={(e) => setCampaignSubject(e.target.value)}
                placeholder="Your Monthly Newsletter is Here!"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="recipientList">Recipient List</Label>
              <Select value={selectedListId} onValueChange={setSelectedListId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an email list" />
                </SelectTrigger>
                <SelectContent>
                  {emailLists.map((list) => (
                    <SelectItem key={list.id} value={list.id}>
                      {list.name} ({list.subscriber_count} subscribers)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCampaign}>
              Create & Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Editor Dialog */}
      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>
              Edit Campaign: {selectedCampaign?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            {selectedCampaign && (
              <EmailEditor
                subject={selectedCampaign.subject}
                content={selectedCampaign.content}
                onSubjectChange={(subject) => 
                  setSelectedCampaign({...selectedCampaign, subject})
                }
                onContentChange={(content) => 
                  setSelectedCampaign({...selectedCampaign, content})
                }
                onSave={handleSaveCampaign}
                onSend={handleSendCampaign}
                isLoading={loading}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmailMarketingTab;