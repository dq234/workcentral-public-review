import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code, Book, Key, ExternalLink, Copy, CheckCircle, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const ApiDocs: React.FC = () => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'authentication', name: 'Authentication' },
    { id: 'workspace', name: 'Workspace API' },
    { id: 'crm', name: 'CRM API' },
    { id: 'hr', name: 'HR API' },
    { id: 'finance', name: 'Finance API' },
    { id: 'webhooks', name: 'Webhooks' },
    { id: 'integrations', name: 'Integrations' },
  ];

  const { data: docs = [], isLoading } = useQuery({
    queryKey: ['api-documentation', selectedCategory, searchTerm],
    queryFn: async () => {
      let query = supabase
        .from('api_documentation')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true });

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch user's API tokens
  const { data: apiTokens = [] } = useQuery({
    queryKey: ['user-api-tokens', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('api_tokens')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const maskedKey = apiTokens.length > 0
    ? `${apiTokens[0].token_hash.substring(0, 12)}...${apiTokens[0].token_hash.slice(-4)}`
    : 'your-api-key-here';

  const quickStartCode = `// Initialize Workcentral API Client
const WorkcentralAPI = require('@workcentral/api-client');

const client = new WorkcentralAPI({
  apiKey: '${maskedKey}',
  baseURL: 'https://api.workcentral.space/v1'
});

// Example: Get workspace information
async function getWorkspaceInfo() {
  try {
    const workspace = await client.workspaces.get();
    console.log('Workspace:', workspace);
  } catch (error) {
    console.error('Error:', error);
  }
}`;

  const authenticationExample = `// Authentication Headers
const headers = {
  'Authorization': 'Bearer ${maskedKey}',
  'Content-Type': 'application/json',
  'X-Workcentral-Version': '2024-01'
};

// Making an API request
fetch('https://api.workcentral.space/v1/workspace', {
  method: 'GET',
  headers: headers
})
.then(response => response.json())
.then(data => console.log(data));`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">API Documentation</h2>
        <p className="text-muted-foreground">Integrate Workcentral into your applications with our comprehensive APIs</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="authentication">Authentication</TabsTrigger>
          <TabsTrigger value="endpoints">API Endpoints</TabsTrigger>
          <TabsTrigger value="examples">Code Examples</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2"><Code className="h-5 w-5" /><span>REST API</span></CardTitle>
                <CardDescription>Full-featured REST API with comprehensive workspace management</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Complete CRUD operations</li>
                  <li>• Real-time webhooks</li>
                  <li>• Rate limiting & security</li>
                  <li>• Comprehensive error handling</li>
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2"><Key className="h-5 w-5" /><span>Authentication</span></CardTitle>
                <CardDescription>Secure API access with multiple authentication methods</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• API Key authentication</li>
                  <li>• OAuth 2.0 support</li>
                  <li>• JWT tokens</li>
                  <li>• Scope-based permissions</li>
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2"><Book className="h-5 w-5" /><span>Documentation</span></CardTitle>
                <CardDescription>Comprehensive guides and interactive examples</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Interactive API explorer</li>
                  <li>• Code samples in multiple languages</li>
                  <li>• Webhook documentation</li>
                  <li>• SDKs and libraries</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Quick Start</CardTitle>
              <CardDescription>Get started with the Workcentral API in minutes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto"><code>{quickStartCode}</code></pre>
                <Button variant="outline" size="sm" className="absolute top-2 right-2" onClick={() => copyToClipboard(quickStartCode)}>
                  {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="authentication" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Key Authentication</CardTitle>
              <CardDescription>Use your API key to authenticate requests</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your API Keys</label>
                {apiTokens.length > 0 ? (
                  <div className="space-y-2">
                    {apiTokens.map((token) => (
                      <div key={token.id} className="flex items-center space-x-2">
                        <Input value={`${token.name}: ${token.token_hash.substring(0, 12)}...`} readOnly className="font-mono text-sm" />
                        <Badge variant={token.is_active ? 'default' : 'secondary'}>{token.is_active ? 'Active' : 'Inactive'}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No API keys found. You can create API keys in your Integrations settings.</p>
                )}
              </div>
              <div className="relative">
                <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto"><code>{authenticationExample}</code></pre>
                <Button variant="outline" size="sm" className="absolute top-2 right-2" onClick={() => copyToClipboard(authenticationExample)}>
                  {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rate Limits</CardTitle>
              <CardDescription>API usage limits and best practices</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">1,000</div>
                  <div className="text-sm text-muted-foreground">Requests per hour</div>
                  <Badge variant="outline">Free Tier</Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">10,000</div>
                  <div className="text-sm text-muted-foreground">Requests per hour</div>
                  <Badge variant="outline">Pro Tier</Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">100,000</div>
                  <div className="text-sm text-muted-foreground">Requests per hour</div>
                  <Badge variant="outline">Enterprise</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="endpoints" className="space-y-6">
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <Input placeholder="Search documentation..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1" />
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {isLoading ? (
              <Card><CardContent className="p-6 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></CardContent></Card>
            ) : docs.length > 0 ? (
              docs.map((doc) => (
                <Card key={doc.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-lg">{doc.title}</CardTitle>
                        <CardDescription>{doc.description}</CardDescription>
                        <Badge variant="outline">{doc.category}</Badge>
                      </div>
                      {doc.url && (
                        <Button variant="outline" size="sm" onClick={() => window.open(doc.url!, '_blank')}>
                          <ExternalLink className="h-4 w-4 mr-1" />View Docs
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  {doc.content && (
                    <CardContent>
                      <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto"><code>{doc.content}</code></pre>
                    </CardContent>
                  )}
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">No documentation found. Check back soon for updates.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="examples" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Create Workspace Member</CardTitle>
                <CardDescription>Add a new member to your workspace</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto"><code>{`POST /v1/workspace/members

{
  "email": "user@example.com",
  "role": "member",
  "permissions": ["read", "write"]
}`}</code></pre>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Get CRM Contacts</CardTitle>
                <CardDescription>Retrieve all contacts from CRM</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto"><code>{`GET /v1/crm/contacts?limit=50&offset=0

Response:
{
  "contacts": [...],
  "total": 150,
  "limit": 50,
  "offset": 0
}`}</code></pre>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Webhook Setup</CardTitle>
                <CardDescription>Configure webhooks for real-time updates</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto"><code>{`POST /v1/webhooks

{
  "url": "https://your-app.com/webhook",
  "events": ["contact.created", "deal.updated"],
  "secret": "your-webhook-secret"
}`}</code></pre>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Error Handling</CardTitle>
                <CardDescription>Handle API errors gracefully</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto"><code>{`{
  "error": {
    "code": "validation_error",
    "message": "Invalid email format",
    "field": "email"
  }
}`}</code></pre>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ApiDocs;
