import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Cloud, 
  FolderOpen, 
  CheckCircle, 
  AlertCircle,
  Settings,
  ExternalLink,
  RefreshCw,
  Plus,
  Trash2,
  FileText,
  Download
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface StorageProvider {
  id: string;
  name: string;
  description: string;
  auth_type: string;
  config_schema: any;
}

interface StorageIntegration {
  id: string;
  name: string;
  provider_id: string;
  config: any;
  is_active: boolean;
  sync_status: string;
  last_sync?: string;
  provider: StorageProvider;
}

interface StorageIntegrationProps {
  onIntegrationChange: () => void;
}

const StorageIntegration: React.FC<StorageIntegrationProps> = ({ onIntegrationChange }) => {
  const [providers, setProviders] = useState<StorageProvider[]>([]);
  const [integrations, setIntegrations] = useState<StorageIntegration[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProviders();
    loadIntegrations();
  }, []);

  const loadProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('integration_providers')
        .select('*')
        .eq('type', 'storage')
        .eq('is_active', true);

      if (error) throw error;
      setProviders(data || []);
    } catch (error) {
      console.error('Error loading storage providers:', error);
      toast.error('Failed to load storage providers');
    }
  };

  const loadIntegrations = async () => {
    try {
      const { data, error } = await supabase
        .from('user_integrations')
        .select(`
          *,
          provider:integration_providers(*)
        `)
        .eq('integration_providers.type', 'storage');

      if (error) throw error;
      setIntegrations(data || []);
    } catch (error) {
      console.error('Error loading storage integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIntegration = async () => {
    if (!selectedProvider) {
      toast.error('Please select a storage provider');
      return;
    }

    setSaving(true);
    try {
      const provider = providers.find(p => p.id === selectedProvider);
      if (!provider) throw new Error('Provider not found');

      // For OAuth providers, initiate OAuth flow
      if (provider.auth_type === 'oauth') {
        // In a real implementation, this would redirect to OAuth provider
        toast.info('OAuth flow would be initiated here');
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('user_integrations')
        .insert([{
          provider_id: selectedProvider,
          name: formData.name || provider.name,
          config: formData,
          user_id: user.id,
          is_active: true
        }]);

      if (error) throw error;

      toast.success('Storage integration added successfully');
      setShowAddDialog(false);
      setSelectedProvider('');
      setFormData({});
      loadIntegrations();
      onIntegrationChange();
    } catch (error) {
      console.error('Error adding storage integration:', error);
      toast.error('Failed to add storage integration');
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async (integrationId: string) => {
    try {
      const { error } = await supabase.functions.invoke('test-storage-connection', {
        body: { integrationId }
      });

      if (error) throw error;

      toast.success('Connection test successful');
    } catch (error) {
      console.error('Error testing connection:', error);
      toast.error('Connection test failed');
    }
  };

  const syncDocuments = async (integrationId: string) => {
    try {
      await supabase
        .from('user_integrations')
        .update({ sync_status: 'syncing' })
        .eq('id', integrationId);

      const { error } = await supabase.functions.invoke('sync-documents-to-storage', {
        body: { integrationId }
      });

      if (error) throw error;

      toast.success('Document sync started');
      loadIntegrations();
    } catch (error) {
      console.error('Error syncing documents:', error);
      toast.error('Failed to sync documents');
    }
  };

  const deleteIntegration = async (integrationId: string) => {
    try {
      const { error } = await supabase
        .from('user_integrations')
        .delete()
        .eq('id', integrationId);

      if (error) throw error;

      toast.success('Storage integration removed');
      loadIntegrations();
      onIntegrationChange();
    } catch (error) {
      console.error('Error deleting integration:', error);
      toast.error('Failed to remove integration');
    }
  };

  const toggleIntegration = async (integrationId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('user_integrations')
        .update({ is_active: isActive })
        .eq('id', integrationId);

      if (error) throw error;

      toast.success(`Integration ${isActive ? 'enabled' : 'disabled'}`);
      loadIntegrations();
    } catch (error) {
      console.error('Error toggling integration:', error);
      toast.error('Failed to update integration');
    }
  };

  const renderConfigForm = () => {
    const provider = providers.find(p => p.id === selectedProvider);
    if (!provider) return null;

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="integration-name">Integration Name</Label>
          <Input
            id="integration-name"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={`${provider.name} Integration`}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="folder-path">Folder Path</Label>
          <Input
            id="folder-path"
            value={formData.folder_path || ''}
            onChange={(e) => setFormData({ ...formData, folder_path: e.target.value })}
            placeholder="/Signed Documents"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="auto-upload">Auto Upload Settings</Label>
          <Select value={formData.auto_upload || 'completed'} onValueChange={(value) => setFormData({ ...formData, auto_upload: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="disabled">Disabled</SelectItem>
              <SelectItem value="completed">When Document Completed</SelectItem>
              <SelectItem value="signed">When Document Signed</SelectItem>
              <SelectItem value="all">All Document Events</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="file-naming">File Naming Convention</Label>
          <Select value={formData.file_naming || 'original'} onValueChange={(value) => setFormData({ ...formData, file_naming: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="original">Keep Original Name</SelectItem>
              <SelectItem value="timestamp">Add Timestamp</SelectItem>
              <SelectItem value="custom">Custom Pattern</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Storage Integrations
          </h3>
          <p className="text-sm text-muted-foreground">
            Automatically save signed documents to cloud storage
          </p>
        </div>
        
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Storage Integration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Storage Integration</DialogTitle>
              <DialogDescription>
                Connect a cloud storage provider to automatically save signed documents
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="provider">Storage Provider</Label>
                <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select storage provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        {provider.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {selectedProvider && renderConfigForm()}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddIntegration} disabled={saving}>
                {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Add Integration'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((integration) => (
          <Card key={integration.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Cloud className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">{integration.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{integration.provider.name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Switch
                  checked={integration.is_active}
                  onCheckedChange={(checked) => toggleIntegration(integration.id, checked)}
                />
                <Badge 
                  variant="outline" 
                  className={integration.sync_status === 'success' ? 'text-green-700 border-green-200' : 
                           integration.sync_status === 'error' ? 'text-red-700 border-red-200' : 
                           'text-gray-700 border-gray-200'}
                >
                  {integration.sync_status === 'success' && <CheckCircle className="h-3 w-3 mr-1" />}
                  {integration.sync_status === 'error' && <AlertCircle className="h-3 w-3 mr-1" />}
                  {integration.sync_status === 'syncing' && <RefreshCw className="h-3 w-3 mr-1 animate-spin" />}
                  {integration.sync_status}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                <div className="text-sm text-muted-foreground">
                  <div>Folder: {integration.config.folder_path || '/Signed Documents'}</div>
                  <div>Auto Upload: {integration.config.auto_upload || 'When Completed'}</div>
                </div>
                
                {integration.last_sync && (
                  <div className="text-sm text-muted-foreground">
                    Last sync: {new Date(integration.last_sync).toLocaleString()}
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => testConnection(integration.id)}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Test
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => syncDocuments(integration.id)}
                    disabled={integration.sync_status === 'syncing'}
                  >
                    <RefreshCw className={`h-4 w-4 mr-1 ${integration.sync_status === 'syncing' ? 'animate-spin' : ''}`} />
                    Sync
                  </Button>
                  
                  <Button size="sm" variant="outline">
                    <Settings className="h-4 w-4" />
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => deleteIntegration(integration.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Storage Statistics */}
                <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                  <div className="text-center">
                    <div className="text-lg font-semibold">142</div>
                    <div className="text-xs text-muted-foreground">Documents Uploaded</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">1.2GB</div>
                    <div className="text-xs text-muted-foreground">Storage Used</div>
                  </div>
                </div>
                
                {/* Recent Documents */}
                <div className="space-y-2">
                  <div className="text-sm font-medium">Recent Uploads</div>
                  <div className="space-y-1">
                    {['Service Agreement - Acme Corp.pdf', 'NDA - Tech Partners.pdf'].map((doc, index) => (
                      <div key={index} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          <span className="truncate">{doc}</span>
                        </div>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {integrations.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Cloud className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Storage Integrations</h3>
            <p className="text-muted-foreground mb-4">
              Connect cloud storage to automatically save signed documents to Google Drive, Dropbox, or OneDrive
            </p>
            <Button onClick={() => setShowAddDialog(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First Storage Integration
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StorageIntegration;