import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Users, TrendingUp, DollarSign, Target, Phone, Mail, Calendar, Plus } from 'lucide-react';
import { useCRMManagement } from '@/hooks/useCRMManagement';

interface CRMManagementPanelProps {
  userRole?: string;
}

export function CRMManagementPanel({ userRole }: CRMManagementPanelProps) {
  const { 
    overview, 
    leads, 
    deals, 
    clients,
    pipeline,
    isLoading, 
    error 
  } = useCRMManagement();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading CRM data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-destructive">Error loading CRM data: {error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.leads?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {overview?.leads?.hot_leads || 0} hot leads
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(overview?.deals?.total_value || 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {overview?.deals?.active_pipeline || 0} active deals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.deals?.win_rate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              {overview?.deals?.won || 0} deals won
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.clients?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {overview?.clients?.qualification_rate || 0}% qualified
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="leads" className="space-y-4">
        <TabsList>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="deals">Deals</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
        </TabsList>

        <TabsContent value="leads" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Recent Leads</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Lead
            </Button>
          </div>
          
          <div className="grid gap-4">
            {leads?.map((lead: any) => (
              <Card key={lead.id}>
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{lead.name}</h4>
                        <Badge variant={lead.status === 'hot' ? 'destructive' : 
                               lead.status === 'warm' ? 'default' : 'secondary'}>
                          {lead.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {lead.company} • {lead.source}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {lead.email}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {lead.phone}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        ${(lead.lead_value || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {lead.last_contact_date ? 
                          `Last contact: ${new Date(lead.last_contact_date).toLocaleDateString()}` :
                          'No recent contact'
                        }
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="deals" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Active Deals</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Deal
            </Button>
          </div>
          
          <div className="grid gap-4">
            {deals?.map((deal: any) => (
              <Card key={deal.id}>
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{deal.deal_name}</h4>
                        <Badge variant={deal.status === 'active' ? 'default' : 'secondary'}>
                          {deal.stage}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {deal.client_name}
                      </p>
                      <div className="mt-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Win Probability</span>
                          <span>{deal.probability}%</span>
                        </div>
                        <Progress value={deal.probability} className="h-2" />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        ${(deal.deal_value || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {deal.expected_close_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(deal.expected_close_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="clients" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Client Directory</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Client
            </Button>
          </div>
          
          <div className="grid gap-4">
            {clients?.map((client: any) => (
              <Card key={client.id}>
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{client.company_name}</h4>
                        <Badge variant={client.lifecycle_stage === 'customer' ? 'default' : 'secondary'}>
                          {client.lifecycle_stage}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {client.primary_contact_name}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {client.primary_contact_email}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        ${(client.annual_revenue || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Annual Revenue
                      </div>
                      <Badge variant="outline" className={
                        client.priority === 'high' ? 'border-red-500 text-red-700' :
                        client.priority === 'medium' ? 'border-yellow-500 text-yellow-700' :
                        'border-green-500 text-green-700'
                      }>
                        {client.priority} priority
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-4">
          <h3 className="text-lg font-semibold">Sales Pipeline</h3>
          
          <div className="grid gap-6">
            {Object.entries(pipeline || {}).map(([stage, stageDeals]: [string, any]) => (
              <Card key={stage}>
                <CardHeader>
                  <CardTitle className="text-base">{stage}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {stageDeals.length} deals • ${stageDeals.reduce((sum: number, deal: any) => sum + (deal.deal_value || 0), 0).toLocaleString()} total value
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stageDeals.map((deal: any) => (
                      <div key={deal.id} className="flex justify-between items-center p-3 border rounded-lg">
                        <div>
                          <h5 className="font-medium">{deal.deal_name}</h5>
                          <p className="text-sm text-muted-foreground">{deal.client_name}</p>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">${(deal.deal_value || 0).toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">{deal.probability}% probability</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}