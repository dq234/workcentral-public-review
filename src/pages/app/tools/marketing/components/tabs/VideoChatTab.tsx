
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search } from '@/components/ui/search';
import { PhoneCall, Video, User, Users } from 'lucide-react';
import VideoChatInterface from '../VideoChatInterface';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

const scheduledCalls = [
  { id: '1', name: 'Product Demo', contact: 'Acme Corp', time: '2:30 PM', date: 'Today' },
  { id: '2', name: 'Follow-up Call', contact: 'Global Industries', time: '11:00 AM', date: 'Tomorrow' },
];

const VideoChatTab: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCall, setActiveCall] = useState<{ id: string; name: string } | null>(null);
  const { activeWorkspaceId } = useTenantIsolation();

  const { data: recentContacts = [] } = useQuery({
    queryKey: ['videochat-contacts', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('crm_contacts')
        .select('id, name, email')
        .eq('tenant_id', activeWorkspaceId)
        .order('updated_at', { ascending: false })
        .limit(20);
      if (error) { console.error('Error fetching contacts:', error); return []; }
      return (data || []).map(c => ({
        id: c.id,
        name: c.name,
        email: c.email || '',
        status: 'offline' as 'online' | 'busy' | 'offline',
        lastContact: ''
      }));
    },
    enabled: !!activeWorkspaceId,
  });
  
  const filteredContacts = recentContacts.filter(contact => 
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const handleStartCall = (id: string, name: string) => {
    setActiveCall({ id, name });
  };
  
  const handleEndCall = () => {
    setActiveCall(null);
  };
  
  return (
    <div className="space-y-6">
      {activeCall ? (
        <VideoChatInterface 
          contactId={activeCall.id} 
          contactName={activeCall.name} 
          onClose={handleEndCall} 
        />
      ) : (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Video Communications</h2>
            <Button>
              <Video className="h-4 w-4 mr-2" />
              New Meeting
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Contacts
                  </CardTitle>
                  <CardDescription>
                    Start a video or audio call with your contacts
                  </CardDescription>
                  <div className="mt-2">
                    <Search 
                      placeholder="Search contacts..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="recent">
                    <TabsList className="mb-4">
                      <TabsTrigger value="recent">Recent</TabsTrigger>
                      <TabsTrigger value="all">All Contacts</TabsTrigger>
                      <TabsTrigger value="favorites">Favorites</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="recent" className="space-y-4">
                      {filteredContacts.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No contacts found</p>
                      ) : (
                        filteredContacts.map(contact => (
                          <div 
                            key={contact.id} 
                            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <User className="h-6 w-6" />
                              </Avatar>
                              <div>
                                <p className="font-medium">{contact.name}</p>
                                <p className="text-sm text-muted-foreground">{contact.email}</p>
                              </div>
                              <Badge 
                                variant="outline" 
                                className={
                                  contact.status === 'online' ? 'bg-green-100 text-green-700 border-green-200' : 
                                  contact.status === 'busy' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                  'bg-gray-100 text-gray-700 border-gray-200'
                                }
                              >
                                {contact.status}
                              </Badge>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="icon"
                                onClick={() => handleStartCall(contact.id, contact.name)}
                              >
                                <PhoneCall className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="default" 
                                size="icon"
                                onClick={() => handleStartCall(contact.id, contact.name)}
                              >
                                <Video className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </TabsContent>
                    
                    <TabsContent value="all">
                      <p className="text-center text-muted-foreground py-8">All contacts will be displayed here</p>
                    </TabsContent>
                    
                    <TabsContent value="favorites">
                      <p className="text-center text-muted-foreground py-8">Favorite contacts will be displayed here</p>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Scheduled Calls</CardTitle>
                <CardDescription>Upcoming video meetings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {scheduledCalls.map(call => (
                  <div key={call.id} className="border rounded-lg p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{call.name}</h4>
                        <p className="text-sm text-muted-foreground">{call.contact}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Video className="h-3 w-3 mr-1" />
                        Join
                      </Button>
                    </div>
                    <div className="mt-2 flex items-center text-sm">
                      <span className="text-muted-foreground">{call.date}, {call.time}</span>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  View All Scheduled Calls
                </Button>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default VideoChatTab;
