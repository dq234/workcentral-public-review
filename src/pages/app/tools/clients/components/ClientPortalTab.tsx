
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Globe, 
  Users, 
  Settings, 
  Eye, 
  Link2, 
  Download,
  Upload,
  Shield,
  Bell,
  FileText
} from 'lucide-react';
import { ClientData } from '../hooks/useClients';

interface ClientPortalTabProps {
  clients: ClientData[];
}

const ClientPortalTab: React.FC<ClientPortalTabProps> = ({ clients }) => {
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [portalSettings, setPortalSettings] = useState({
    enabled: true,
    allowDocumentDownload: true,
    allowInvoiceViewing: true,
    requireTwoFactor: false,
    emailNotifications: true
  });

  // Mock portal access data
  const portalAccess = clients.map(client => ({
    ...client,
    portal_enabled: client.is_active,
    last_login: '2024-01-15',
    documents_accessed: 12,
    portal_url: `https://portal.example.com/client/${client.id}`
  }));

  const enabledClients = portalAccess.filter(client => client.portal_enabled);
  const activeUsers = enabledClients.filter(client => {
    const lastLogin = new Date(client.last_login);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return lastLogin > thirtyDaysAgo;
  });

  const handleClientPortalToggle = (clientId: string, enabled: boolean) => {
    // Handle portal enable/disable
    console.log(`Toggle portal for client ${clientId}: ${enabled}`);
  };

  const generatePortalLink = (clientId: string) => {
    return `https://portal.example.com/client/${clientId}`;
  };

  return (
    <div className="space-y-6">
      {/* Portal Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Total Clients</p>
                <p className="text-2xl font-bold">{clients.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Portal Enabled</p>
                <p className="text-2xl font-bold">{enabledClients.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Active Users</p>
                <p className="text-2xl font-bold">{activeUsers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Documents Shared</p>
                <p className="text-2xl font-bold">156</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Portal Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Global Portal Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Client Portal</Label>
              <p className="text-sm text-muted-foreground">Allow clients to access their portal</p>
            </div>
            <Switch 
              checked={portalSettings.enabled}
              onCheckedChange={(checked) => 
                setPortalSettings(prev => ({ ...prev, enabled: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Allow Document Downloads</Label>
              <p className="text-sm text-muted-foreground">Clients can download shared documents</p>
            </div>
            <Switch 
              checked={portalSettings.allowDocumentDownload}
              onCheckedChange={(checked) => 
                setPortalSettings(prev => ({ ...prev, allowDocumentDownload: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Invoice Viewing</Label>
              <p className="text-sm text-muted-foreground">Clients can view their invoices</p>
            </div>
            <Switch 
              checked={portalSettings.allowInvoiceViewing}
              onCheckedChange={(checked) => 
                setPortalSettings(prev => ({ ...prev, allowInvoiceViewing: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">Require 2FA for portal access</p>
            </div>
            <Switch 
              checked={portalSettings.requireTwoFactor}
              onCheckedChange={(checked) => 
                setPortalSettings(prev => ({ ...prev, requireTwoFactor: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Send email notifications to clients</p>
            </div>
            <Switch 
              checked={portalSettings.emailNotifications}
              onCheckedChange={(checked) => 
                setPortalSettings(prev => ({ ...prev, emailNotifications: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Client Portal Access */}
      <Card>
        <CardHeader>
          <CardTitle>Client Portal Access</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portalAccess.map((client) => (
              <div key={client.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div>
                    <h3 className="font-medium">{client.company_name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {client.primary_contact_name || client.company_name}
                    </p>
                  </div>
                  <Badge variant={client.portal_enabled ? "default" : "secondary"}>
                    {client.portal_enabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="text-right text-sm">
                    <p className="text-muted-foreground">Last Login</p>
                    <p>{client.last_login}</p>
                  </div>
                  
                  <div className="text-right text-sm">
                    <p className="text-muted-foreground">Documents</p>
                    <p>{client.documents_accessed}</p>
                  </div>
                  
                  <Switch 
                    checked={client.portal_enabled}
                    onCheckedChange={(checked) => handleClientPortalToggle(client.id, checked)}
                  />
                  
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(generatePortalLink(client.id), '_blank')}
                  >
                    <Link2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Portal Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Portal Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">2,456</p>
              <p className="text-sm text-muted-foreground">Total Logins</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-green-600">89%</p>
              <p className="text-sm text-muted-foreground">Active Users</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-blue-600">456</p>
              <p className="text-sm text-muted-foreground">Document Downloads</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientPortalTab;
