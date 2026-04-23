import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useUnifiedCustomerView, type UnifiedCustomerProfile } from '@/hooks/crm/useUnifiedCustomerView';
import { 
  MessageCircle, 
  Phone, 
  Mail, 
  DollarSign, 
  TrendingUp, 
  Clock,
  Star,
  Users,
  Activity,
  Link2,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';

// Simple component to generate initials
const AvatarInitials = ({ name }: { name: string }) => {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return <span className="text-sm font-medium">{initials}</span>;
};

interface UnifiedCustomerViewProps {
  selectedCustomerId?: string;
  onCustomerSelect?: (customerId: string) => void;
}

const UnifiedCustomerView: React.FC<UnifiedCustomerViewProps> = ({
  selectedCustomerId,
  onCustomerSelect
}) => {
  const { customers, loading, error, sendWhatsAppMessage } = useUnifiedCustomerView();
  const [selectedProfile, setSelectedProfile] = useState<UnifiedCustomerProfile | null>(null);
  const [whatsappMessage, setWhatsappMessage] = useState('');

  React.useEffect(() => {
    if (selectedCustomerId && customers.length > 0) {
      const profile = customers.find(c => c.contact.id === selectedCustomerId);
      if (profile) {
        setSelectedProfile(profile);
      }
    } else if (customers.length > 0 && !selectedProfile) {
      setSelectedProfile(customers[0]);
    }
  }, [selectedCustomerId, customers, selectedProfile]);

  const handleSendWhatsApp = async () => {
    if (!selectedProfile || !whatsappMessage.trim()) return;

    const result = await sendWhatsAppMessage(selectedProfile.contact.phone, whatsappMessage);
    if (result.success) {
      setWhatsappMessage('');
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">
              Failed to load customer data: {error.message}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Customer List Sidebar */}
      <div className="w-1/3 border-r bg-muted/30">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-lg">Unified Customer View</h2>
          <p className="text-sm text-muted-foreground">
            {customers.length} customers with integrated WhatsApp
          </p>
        </div>
        
        <ScrollArea className="h-[calc(100vh-80px)]">
          <div className="space-y-1 p-2">
            {customers.map((profile) => (
              <CustomerListItem
                key={profile.contact.id}
                profile={profile}
                isSelected={selectedProfile?.contact.id === profile.contact.id}
                onClick={() => {
                  setSelectedProfile(profile);
                  onCustomerSelect?.(profile.contact.id);
                }}
              />
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Customer Details */}
      <div className="flex-1">
        {selectedProfile ? (
          <CustomerDetailView 
            profile={selectedProfile}
            whatsappMessage={whatsappMessage}
            setWhatsappMessage={setWhatsappMessage}
            onSendWhatsApp={handleSendWhatsApp}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">Select a Customer</h3>
              <p className="text-sm text-muted-foreground">
                Choose a customer to view their unified profile and WhatsApp conversations
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface CustomerListItemProps {
  profile: UnifiedCustomerProfile;
  isSelected: boolean;
  onClick: () => void;
}

const CustomerListItem: React.FC<CustomerListItemProps> = ({ 
  profile, 
  isSelected, 
  onClick 
}) => {
  const hasWhatsApp = profile.whatsapp_conversations.length > 0;
  const recentWhatsApp = hasWhatsApp && 
    new Date(profile.whatsapp_conversations[0]?.last_message_at).getTime() > 
    Date.now() - (7 * 24 * 60 * 60 * 1000); // Last 7 days

  return (
    <div 
      className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
        isSelected ? 'bg-primary/5 border-r-2 border-r-primary' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>
            <AvatarInitials name={profile.contact.full_name || profile.contact.email || 'Unknown'} />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium truncate">
              {profile.contact.full_name || profile.contact.email}
            </h4>
            {hasWhatsApp && (
              <MessageCircle className={`h-3 w-3 ${recentWhatsApp ? 'text-green-600' : 'text-muted-foreground'}`} />
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {profile.contact.company}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className="text-xs">
              Score: {profile.engagement_score}
            </Badge>
            {profile.deals.length > 0 && (
              <Badge variant="outline" className="text-xs">
                {profile.deals.length} deals
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface CustomerDetailViewProps {
  profile: UnifiedCustomerProfile;
  whatsappMessage: string;
  setWhatsappMessage: (message: string) => void;
  onSendWhatsApp: () => void;
}

const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({
  profile,
  whatsappMessage,
  setWhatsappMessage,
  onSendWhatsApp
}) => {
  return (
    <div className="p-6 h-full overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            {profile.contact.full_name || profile.contact.email}
          </h1>
          <p className="text-muted-foreground">
            {profile.contact.company} • {profile.contact.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge 
            variant={profile.engagement_score > 70 ? 'default' : 'secondary'}
            className="px-3 py-1"
          >
            <Star className="h-3 w-3 mr-1" />
            {profile.engagement_score} Score
          </Badge>
          <Button size="sm" variant="outline">
            <Link2 className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">WhatsApp</span>
            </div>
            <p className="text-2xl font-bold mt-1">
              {profile.whatsapp_conversations.length}
            </p>
            <p className="text-xs text-muted-foreground">conversations</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Deals</span>
            </div>
            <p className="text-2xl font-bold mt-1">
              {profile.deals.length}
            </p>
            <p className="text-xs text-muted-foreground">
              $${profile.deals.reduce((sum, deal) => sum + (deal.deal_value || 0), 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">Engagement</span>
            </div>
            <p className="text-2xl font-bold mt-1">
              {profile.engagement_score}%
            </p>
            <p className="text-xs text-muted-foreground">score</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium">Last Contact</span>
            </div>
            <p className="text-sm font-bold mt-1">
              {format(new Date(profile.last_interaction), 'MMM dd')}
            </p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(profile.last_interaction), 'h:mm a')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="whatsapp" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
            <TabsTrigger value="deals">Deals</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="whatsapp" className="flex-1 mt-4">
            <WhatsAppTab 
              profile={profile}
              message={whatsappMessage}
              setMessage={setWhatsappMessage}
              onSend={onSendWhatsApp}
            />
          </TabsContent>

          <TabsContent value="deals" className="flex-1 mt-4">
            <DealsTab deals={profile.deals} />
          </TabsContent>

          <TabsContent value="timeline" className="flex-1 mt-4">
            <TimelineTab interactions={profile.interaction_history} />
          </TabsContent>

          <TabsContent value="profile" className="flex-1 mt-4">
            <ProfileTab contact={profile.contact} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const WhatsAppTab: React.FC<{
  profile: UnifiedCustomerProfile;
  message: string;
  setMessage: (msg: string) => void;
  onSend: () => void;
}> = ({ profile, message, setMessage, onSend }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 border rounded-lg mb-4">
        <ScrollArea className="h-[400px] p-4">
          {profile.whatsapp_conversations.length > 0 ? (
            profile.whatsapp_conversations.map((conv) => (
              <div key={conv.id} className="mb-4">
                <div className="text-sm text-muted-foreground mb-2">
                  Conversation • {format(new Date(conv.last_message_at), 'MMM dd, h:mm a')}
                </div>
                {conv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`mb-2 p-3 rounded-lg max-w-[80%] ${
                      msg.direction === 'outbound'
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{msg.message_body}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {format(new Date(msg.created_at), 'h:mm a')}
                    </p>
                  </div>
                ))}
              </div>
            ))
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">
                  No WhatsApp conversations yet
                </p>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Type a WhatsApp message..."
          className="flex-1 px-3 py-2 border rounded-md"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && onSend()}
        />
        <Button onClick={onSend} disabled={!message.trim()}>
          Send
        </Button>
      </div>
    </div>
  );
};

const DealsTab: React.FC<{ deals: any[] }> = ({ deals }) => {
  return (
    <ScrollArea className="h-full">
      <div className="space-y-4">
        {deals.map((deal) => (
          <Card key={deal.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium">{deal.title}</h4>
                  <p className="text-sm text-muted-foreground">{deal.description}</p>
                </div>
                <Badge variant={deal.status === 'active' ? 'default' : 'secondary'}>
                  {deal.stage}
                </Badge>
              </div>
              <div className="flex items-center gap-4 mt-3 text-sm">
                <span className="font-medium">${deal.deal_value?.toLocaleString()}</span>
                <span className="text-muted-foreground">
                  {deal.probability}% probability
                </span>
                <span className="text-muted-foreground">
                  {format(new Date(deal.updated_at), 'MMM dd')}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
};

const TimelineTab: React.FC<{ interactions: any[] }> = ({ interactions }) => {
  return (
    <ScrollArea className="h-full">
      <div className="space-y-4">
        {interactions.map((interaction, index) => (
          <div key={index} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Activity className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {interaction.type}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {format(new Date(interaction.timestamp), 'MMM dd, h:mm a')}
                </span>
              </div>
              <p className="text-sm mt-1">{interaction.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};

const ProfileTab: React.FC<{ contact: any }> = ({ contact }) => {
  return (
    <ScrollArea className="h-full">
      <div className="space-y-6">
        <div>
          <h3 className="font-medium mb-3">Contact Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">Email</label>
              <p className="font-medium">{contact.email}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Phone</label>
              <p className="font-medium">{contact.phone}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Company</label>
              <p className="font-medium">{contact.company}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Job Title</label>
              <p className="font-medium">{contact.job_title}</p>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="font-medium mb-3">Address</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">City</label>
              <p className="font-medium">{contact.city}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Country</label>
              <p className="font-medium">{contact.country}</p>
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
};

export default UnifiedCustomerView;