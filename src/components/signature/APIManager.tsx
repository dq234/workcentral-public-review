import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Key, 
  Code, 
  Copy, 
  Eye,
  EyeOff,
  RefreshCw,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Activity,
  ExternalLink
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface APIToken {
  id: string;
  name: string;
  token_hash: string;
  permissions: string[];
  expires_at?: string;
  last_used?: string;
  usage_count: number;
  is_active: boolean;
  created_at: string;
}

const AVAILABLE_PERMISSIONS = [
  { id: 'documents.read', label: 'Read Documents', description: 'View document information and status' },
  { id: 'documents.write', label: 'Create Documents', description: 'Create new documents for signing' },
  { id: 'documents.delete', label: 'Delete Documents', description: 'Remove documents from the system' },
  { id: 'signers.read', label: 'Read Signers', description: 'View signer information and status' },
  { id: 'signers.write', label: 'Manage Signers', description: 'Add and modify signers' },
  { id: 'templates.read', label: 'Read Templates', description: 'Access document templates' },
  { id: 'templates.write', label: 'Manage Templates', description: 'Create and edit templates' },
  { id: 'webhooks.read', label: 'Read Webhooks', description: 'View webhook configurations' },
  { id: 'webhooks.write', label: 'Manage Webhooks', description: 'Configure webhook endpoints' },
  { id: 'analytics.read', label: 'Read Analytics', description: 'Access usage and performance data' }
];

const APIManager: React.FC = () => {
  const [tokens, setTokens] = useState<APIToken[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showTokenDialog, setShowTokenDialog] = useState(false);
  const [newToken, setNewToken] = useState<string>('');
  const [formData, setFormData] = useState<any>({
    name: '',
    permissions: [],
    expires_in: '90' // days
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [visibleTokens, setVisibleTokens] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadTokens();
  }, []);

  const loadTokens = async () => {
    try {
      const { data, error } = await supabase
        .from('api_tokens')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTokens(data || []);
    } catch (error) {
      console.error('Error loading API tokens:', error);
      toast.error('Failed to load API tokens');
    } finally {
      setLoading(false);
    }
  };

  const generateToken = async () => {
    if (!formData.name || formData.permissions.length === 0) {
      toast.error('Please provide a name and select permissions');
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-api-token', {
        body: {
          name: formData.name,
          permissions: formData.permissions,
          expiresIn: parseInt(formData.expires_in)
        }
      });

      if (error) throw error;

      setNewToken(data.token);
      setShowAddDialog(false);
      setShowTokenDialog(true);
      setFormData({ name: '', permissions: [], expires_in: '90' });
      loadTokens();
    } catch (error) {
      console.error('Error generating token:', error);
      toast.error('Failed to generate API token');
    } finally {
      setSaving(false);
    }
  };

  const revokeToken = async (tokenId: string) => {
    try {
      const { error } = await supabase
        .from('api_tokens')
        .update({ is_active: false })
        .eq('id', tokenId);

      if (error) throw error;

      toast.success('API token revoked');
      loadTokens();
    } catch (error) {
      console.error('Error revoking token:', error);
      toast.error('Failed to revoke token');
    }
  };

  const deleteToken = async (tokenId: string) => {
    try {
      const { error } = await supabase
        .from('api_tokens')
        .delete()
        .eq('id', tokenId);

      if (error) throw error;

      toast.success('API token deleted');
      loadTokens();
    } catch (error) {
      console.error('Error deleting token:', error);
      toast.error('Failed to delete token');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const toggleTokenVisibility = (tokenId: string) => {
    const newVisible = new Set(visibleTokens);
    if (newVisible.has(tokenId)) {
      newVisible.delete(tokenId);
    } else {
      newVisible.add(tokenId);
    }
    setVisibleTokens(newVisible);
  };

  const maskToken = (token: string) => {
    return token.slice(0, 8) + '...';
  };

  const getExpirationStatus = (expiresAt?: string) => {
    if (!expiresAt) return { status: 'never', color: 'text-gray-600' };
    
    const now = new Date();
    const expiry = new Date(expiresAt);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return { status: 'expired', color: 'text-red-600' };
    } else if (daysUntilExpiry < 7) {
      return { status: `${daysUntilExpiry} days`, color: 'text-orange-600' };
    } else {
      return { status: `${daysUntilExpiry} days`, color: 'text-green-600' };
    }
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
            <Key className="h-5 w-5" />
            API Access Management
          </h3>
          <p className="text-sm text-muted-foreground">
            Generate and manage API tokens for external integrations
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Code className="h-4 w-4" />
            API Docs
          </Button>
          
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Generate Token
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Generate API Token</DialogTitle>
                <DialogDescription>
                  Create a new API token with specific permissions
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="token-name">Token Name *</Label>
                  <Input
                    id="token-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Production API Token"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="expires-in">Expires In</Label>
                  <Select value={formData.expires_in} onValueChange={(value) => setFormData({ ...formData, expires_in: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="60">60 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                      <SelectItem value="never">Never expires</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Permissions *</Label>
                  <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto">
                    {AVAILABLE_PERMISSIONS.map((permission) => (
                      <div key={permission.id} className="flex items-start space-x-2">
                        <Checkbox
                          id={permission.id}
                          checked={formData.permissions.includes(permission.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFormData({ ...formData, permissions: [...formData.permissions, permission.id] });
                            } else {
                              setFormData({ ...formData, permissions: formData.permissions.filter((p: string) => p !== permission.id) });
                            }
                          }}
                        />
                        <div className="space-y-1">
                          <label htmlFor={permission.id} className="text-sm font-medium cursor-pointer">
                            {permission.label}
                          </label>
                          <p className="text-xs text-muted-foreground">{permission.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={generateToken} disabled={saving}>
                  {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Generate Token'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* API Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Tokens</p>
                <p className="text-2xl font-bold">{tokens.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold">
                  {tokens.filter(t => t.is_active).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold">
                  {tokens.filter(t => {
                    if (!t.expires_at) return false;
                    const daysUntilExpiry = Math.ceil((new Date(t.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return daysUntilExpiry > 0 && daysUntilExpiry < 7;
                  }).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold">
                  {tokens.reduce((sum, token) => sum + token.usage_count, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tokens Table */}
      <Card>
        <CardHeader>
          <CardTitle>API Tokens</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Token</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tokens.map((token) => {
                const expirationStatus = getExpirationStatus(token.expires_at);
                return (
                  <TableRow key={token.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{token.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Created {new Date(token.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono">
                          {visibleTokens.has(token.id) ? token.token_hash : maskToken(token.token_hash)}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleTokenVisibility(token.id)}
                        >
                          {visibleTokens.has(token.id) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(token.token_hash)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {token.permissions.slice(0, 2).map((permission) => (
                          <Badge key={permission} variant="outline" className="text-xs">
                            {AVAILABLE_PERMISSIONS.find(p => p.id === permission)?.label || permission}
                          </Badge>
                        ))}
                        {token.permissions.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{token.permissions.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div>
                        <div className="font-medium">{token.usage_count.toLocaleString()}</div>
                        {token.last_used && (
                          <div className="text-sm text-muted-foreground">
                            Last: {new Date(token.last_used).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className={expirationStatus.color}>
                        {expirationStatus.status}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={token.is_active ? 'text-green-700 border-green-200' : 'text-red-700 border-red-200'}
                      >
                        {token.is_active ? 'Active' : 'Revoked'}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex gap-1">
                        {token.is_active && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => revokeToken(token.id)}
                          >
                            Revoke
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => deleteToken(token.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          
          {tokens.length === 0 && (
            <div className="text-center py-8">
              <Key className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No API Tokens</h3>
              <p className="text-muted-foreground mb-4">
                Generate API tokens to enable external applications to integrate with your signature system
              </p>
              <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Generate Your First Token
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Token Generated Dialog */}
      <Dialog open={showTokenDialog} onOpenChange={setShowTokenDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Token Generated Successfully
            </DialogTitle>
            <DialogDescription>
              Your API token has been generated. Copy it now as it won't be shown again.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <Label className="text-sm font-medium">API Token</Label>
              <div className="flex items-center gap-2 mt-2">
                <code className="flex-1 p-2 bg-background rounded text-sm font-mono break-all">
                  {newToken}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(newToken)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800">Important Security Notice</p>
                <p className="text-yellow-700">
                  Store this token securely. It won't be displayed again and provides access to your account.
                </p>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" asChild>
              <a href="#" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                View API Docs
              </a>
            </Button>
            <Button onClick={() => setShowTokenDialog(false)}>
              I've Saved the Token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default APIManager;