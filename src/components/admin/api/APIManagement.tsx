
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Key, Code, Activity, Settings } from 'lucide-react';
import { toast } from 'sonner';

interface APIKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  lastUsed: string;
  requests: number;
  status: 'active' | 'revoked' | 'expired';
  createdAt: string;
  expiresAt?: string;
}

interface APIEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  authentication: 'required' | 'optional' | 'none';
  rateLimit: number;
  usage: number;
  status: 'active' | 'deprecated' | 'beta';
}

const APIManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('keys');

  const [apiKeys, setApiKeys] = useState<APIKey[]>([
    {
      id: '1',
      name: 'Production API',
      key: 'wc_prod_abc123***',
      permissions: ['read', 'write'],
      lastUsed: '2024-01-15 14:30:22',
      requests: 15420,
      status: 'active',
      createdAt: '2024-01-01',
      expiresAt: '2024-12-31'
    },
    {
      id: '2',
      name: 'Development API',
      key: 'wc_dev_def456***',
      permissions: ['read'],
      lastUsed: '2024-01-15 12:15:10',
      requests: 2340,
      status: 'active',
      createdAt: '2024-01-10'
    },
    {
      id: '3',
      name: 'Legacy Integration',
      key: 'wc_legacy_ghi789***',
      permissions: ['read', 'write', 'admin'],
      lastUsed: '2023-12-20 09:45:33',
      requests: 45670,
      status: 'revoked',
      createdAt: '2023-06-15',
      expiresAt: '2023-12-31'
    }
  ]);

  const apiEndpoints: APIEndpoint[] = [
    {
      id: '1',
      method: 'GET',
      path: '/api/v1/users',
      description: 'Retrieve user list',
      authentication: 'required',
      rateLimit: 1000,
      usage: 856,
      status: 'active'
    },
    {
      id: '2',
      method: 'POST',
      path: '/api/v1/users',
      description: 'Create new user',
      authentication: 'required',
      rateLimit: 100,
      usage: 23,
      status: 'active'
    },
    {
      id: '3',
      method: 'GET',
      path: '/api/v1/workspaces',
      description: 'List workspaces',
      authentication: 'required',
      rateLimit: 500,
      usage: 412,
      status: 'active'
    },
    {
      id: '4',
      method: 'PUT',
      path: '/api/v1/users/{id}',
      description: 'Update user information',
      authentication: 'required',
      rateLimit: 200,
      usage: 156,
      status: 'active'
    },
    {
      id: '5',
      method: 'GET',
      path: '/api/v1/analytics',
      description: 'Analytics data (legacy)',
      authentication: 'required',
      rateLimit: 50,
      usage: 12,
      status: 'deprecated'
    },
    {
      id: '6',
      method: 'POST',
      path: '/api/v2/webhooks',
      description: 'Create webhook subscription',
      authentication: 'required',
      rateLimit: 10,
      usage: 3,
      status: 'beta'
    }
  ];

  const handleGenerateKey = () => {
    const newKey: APIKey = {
      id: Date.now().toString(),
      name: 'New API Key',
      key: 'wc_new_' + Math.random().toString(36).substring(2, 15) + '***',
      permissions: ['read'],
      lastUsed: 'Never',
      requests: 0,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setApiKeys(prev => [...prev, newKey]);
    toast.success('New API key generated');
  };

  const handleRevokeKey = (keyId: string) => {
    setApiKeys(prev => prev.map(key => 
      key.id === keyId ? { ...key, status: 'revoked' as const } : key
    ));
    toast.success('API key revoked');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'revoked':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-gray-100 text-gray-800';
      case 'deprecated':
        return 'bg-yellow-100 text-yellow-800';
      case 'beta':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET':
        return 'bg-green-100 text-green-800';
      case 'POST':
        return 'bg-blue-100 text-blue-800';
      case 'PUT':
        return 'bg-yellow-100 text-yellow-800';
      case 'DELETE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalRequests = apiKeys.reduce((sum, key) => sum + key.requests, 0);
  const activeKeys = apiKeys.filter(key => key.status === 'active').length;
  const totalEndpoints = apiEndpoints.length;
  const activeEndpoints = apiEndpoints.filter(ep => ep.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Management</h2>
          <p className="text-muted-foreground">
            Manage API keys, endpoints, and documentation
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleGenerateKey}>
            <Plus className="h-4 w-4 mr-2" />
            Generate API Key
          </Button>
          <Button variant="outline">
            <Code className="h-4 w-4 mr-2" />
            View Documentation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Key className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{activeKeys}</div>
                <p className="text-sm text-muted-foreground">Active Keys</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{totalRequests.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground">Total Requests</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Code className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{activeEndpoints}</div>
                <p className="text-sm text-muted-foreground">Active Endpoints</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-orange-600" />
              <div>
                <div className="text-2xl font-bold">99.9%</div>
                <p className="text-sm text-muted-foreground">Uptime</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API Management</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="keys">API Keys</TabsTrigger>
              <TabsTrigger value="endpoints">Endpoints</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="documentation">Documentation</TabsTrigger>
            </TabsList>
            
            <TabsContent value="keys" className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Last Used</TableHead>
                    <TableHead>Requests</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiKeys.map((key) => (
                    <TableRow key={key.id}>
                      <TableCell className="font-medium">{key.name}</TableCell>
                      <TableCell className="font-mono text-sm">{key.key}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {key.permissions.map(permission => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{key.lastUsed}</TableCell>
                      <TableCell>{key.requests.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(key.status)}>
                          {key.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Button variant="outline" size="sm">Edit</Button>
                          {key.status === 'active' && (
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => handleRevokeKey(key.id)}
                            >
                              Revoke
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            
            <TabsContent value="endpoints" className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Method</TableHead>
                    <TableHead>Path</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Authentication</TableHead>
                    <TableHead>Rate Limit</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiEndpoints.map((endpoint) => (
                    <TableRow key={endpoint.id}>
                      <TableCell>
                        <Badge className={getMethodColor(endpoint.method)}>
                          {endpoint.method}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{endpoint.path}</TableCell>
                      <TableCell>{endpoint.description}</TableCell>
                      <TableCell>
                        <Badge variant={endpoint.authentication === 'required' ? 'default' : 'secondary'}>
                          {endpoint.authentication}
                        </Badge>
                      </TableCell>
                      <TableCell>{endpoint.rateLimit}/hour</TableCell>
                      <TableCell>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(endpoint.usage / endpoint.rateLimit) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {endpoint.usage}/{endpoint.rateLimit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(endpoint.status)}>
                          {endpoint.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            
            <TabsContent value="analytics" className="space-y-4">
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">API Analytics</h3>
                <p className="text-muted-foreground">
                  API usage analytics and performance metrics are being rolled out. Request early access to be among the first to use this module.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="documentation" className="space-y-4">
              <div className="text-center py-8">
                <Code className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">API Documentation</h3>
                <p className="text-muted-foreground mb-4">
                  Interactive API documentation with examples and testing capabilities.
                </p>
                <Button>
                  <Code className="h-4 w-4 mr-2" />
                  Open Documentation
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default APIManagement;
