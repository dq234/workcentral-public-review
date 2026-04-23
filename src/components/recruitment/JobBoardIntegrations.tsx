import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink,
  Upload,
  Download,
  RotateCw,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';

interface JobBoard {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  status: 'active' | 'inactive' | 'error';
  jobsPosted: number;
  candidatesReceived: number;
  lastSync: string;
  features: string[];
}

const JobBoardIntegrations: React.FC = () => {
  const [jobBoards, setJobBoards] = useState<JobBoard[]>([
    {
      id: 'linkedin',
      name: 'LinkedIn Jobs',
      icon: '💼',
      connected: true,
      status: 'active',
      jobsPosted: 8,
      candidatesReceived: 42,
      lastSync: '2 hours ago',
      features: ['Job Posting', 'Candidate Import', 'Auto-sync']
    },
    {
      id: 'indeed',
      name: 'Indeed',
      icon: '🔍',
      connected: true,
      status: 'active',
      jobsPosted: 12,
      candidatesReceived: 156,
      lastSync: '1 hour ago',
      features: ['Job Posting', 'Candidate Import', 'Analytics']
    },
    {
      id: 'glassdoor',
      name: 'Glassdoor',
      icon: '🏢',
      connected: false,
      status: 'inactive',
      jobsPosted: 0,
      candidatesReceived: 0,
      lastSync: 'Never',
      features: ['Job Posting', 'Company Reviews']
    },
    {
      id: 'monster',
      name: 'Monster',
      icon: '👹',
      connected: false,
      status: 'inactive',
      jobsPosted: 0,
      candidatesReceived: 0,
      lastSync: 'Never',
      features: ['Job Posting', 'Resume Search']
    },
    {
      id: 'ziprecruiter',
      name: 'ZipRecruiter',
      icon: '⚡',
      connected: true,
      status: 'error',
      jobsPosted: 5,
      candidatesReceived: 23,
      lastSync: '3 days ago',
      features: ['Job Posting', 'One-click Apply']
    }
  ]);

  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [bulkActions, setBulkActions] = useState(false);

  const handleConnect = async (boardId: string) => {
    toast.success(`Connecting to ${jobBoards.find(b => b.id === boardId)?.name}...`);
    
    // Simulate API call
    setTimeout(() => {
      setJobBoards(prev => 
        prev.map(board => 
          board.id === boardId 
            ? { ...board, connected: true, status: 'active' as const }
            : board
        )
      );
      toast.success('Successfully connected!');
    }, 2000);
  };

  const handleDisconnect = (boardId: string) => {
    setJobBoards(prev => 
      prev.map(board => 
        board.id === boardId 
          ? { ...board, connected: false, status: 'inactive' as const }
          : board
      )
    );
    toast.success('Integration disconnected');
  };

  const handleSync = async (boardId: string) => {
    const boardName = jobBoards.find(b => b.id === boardId)?.name;
    toast.success(`Syncing with ${boardName}...`);
    
    setTimeout(() => {
      setJobBoards(prev => 
        prev.map(board => 
          board.id === boardId 
            ? { ...board, lastSync: 'Just now', status: 'active' as const }
            : board
        )
      );
      toast.success('Sync completed successfully!');
    }, 3000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Globe className="w-8 h-8 text-primary" />
            Job Board Integrations
          </h1>
          <p className="text-muted-foreground">
            Connect and manage your job postings across multiple platforms
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh All
          </Button>
        </div>
      </div>

      <Tabs defaultValue="integrations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="job-posting">Job Posting</TabsTrigger>
          <TabsTrigger value="candidates">Candidate Import</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid gap-6">
            {jobBoards.map((board) => (
              <Card key={board.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{board.icon}</div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {board.name}
                          {getStatusIcon(board.status)}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getStatusColor(board.status)}>
                            {board.status}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            Last sync: {board.lastSync}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {board.connected && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSync(board.id)}
                        >
                          <RotateCw className="w-4 h-4 mr-1" />
                          Sync
                        </Button>
                      )}
                      
                      {board.connected ? (
                        <Button
                          variant="outline"
                          onClick={() => handleDisconnect(board.id)}
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <Button onClick={() => handleConnect(board.id)}>
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Performance</h4>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div>Jobs Posted: <span className="font-medium">{board.jobsPosted}</span></div>
                        <div>Candidates: <span className="font-medium">{board.candidatesReceived}</span></div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium">Features</h4>
                      <div className="flex flex-wrap gap-1">
                        {board.features.map((feature, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium">Settings</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor={`auto-sync-${board.id}`} className="text-sm">
                            Auto-sync
                          </Label>
                          <Switch
                            id={`auto-sync-${board.id}`}
                            checked={board.connected}
                            disabled={!board.connected}
                          />
                        </div>
                        <Button variant="ghost" size="sm" className="w-full">
                          <Settings className="w-3 h-3 mr-1" />
                          Configure
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="job-posting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Bulk Job Posting
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Select Job Boards</Label>
                    <div className="space-y-2 mt-2">
                      {jobBoards.filter(b => b.connected).map((board) => (
                        <div key={board.id} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`board-${board.id}`}
                            checked={selectedJobs.includes(board.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedJobs([...selectedJobs, board.id]);
                              } else {
                                setSelectedJobs(selectedJobs.filter(id => id !== board.id));
                              }
                            }}
                          />
                          <Label htmlFor={`board-${board.id}`} className="flex items-center gap-2">
                            <span>{board.icon}</span>
                            {board.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="job-select">Select Job Posting</Label>
                    <select id="job-select" className="w-full mt-1 p-2 border rounded-md">
                      <option>Senior Software Engineer</option>
                      <option>Product Manager</option>
                      <option>UI/UX Designer</option>
                      <option>Data Scientist</option>
                    </select>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label>Posting Options</Label>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="immediate" defaultChecked />
                        <Label htmlFor="immediate">Post Immediately</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="auto-refresh" />
                        <Label htmlFor="auto-refresh">Auto-refresh listings</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="premium" />
                        <Label htmlFor="premium">Use premium placement</Label>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="budget">Daily Budget (Optional)</Label>
                    <Input
                      id="budget"
                      type="number"
                      placeholder="100"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  className="flex-1"
                  disabled={selectedJobs.length === 0}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Post to Selected Boards ({selectedJobs.length})
                </Button>
                <Button variant="outline">
                  Preview
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="candidates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Candidate Import
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Recent Imports</h4>
                    <div className="space-y-2">
                      {[
                        { source: 'LinkedIn', count: 12, time: '2 hours ago' },
                        { source: 'Indeed', count: 8, time: '4 hours ago' },
                        { source: 'ZipRecruiter', count: 5, time: '1 day ago' },
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">{item.count} candidates</div>
                            <div className="text-sm text-muted-foreground">from {item.source}</div>
                          </div>
                          <div className="text-sm text-muted-foreground">{item.time}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Import Settings</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Auto-import applications</Label>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label>Duplicate detection</Label>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label>AI pre-screening</Label>
                        <Switch />
                      </div>
                    </div>
                  </div>
                  
                  <Button className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Import New Candidates
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Total Reach</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">2.4M</div>
                <p className="text-sm text-muted-foreground">candidates reached</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Best Performing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">💼 LinkedIn</div>
                <p className="text-sm text-muted-foreground">42% of applications</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Cost per Hire</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">$245</div>
                <p className="text-sm text-muted-foreground">average across boards</p>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Performance by Job Board</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {jobBoards.filter(b => b.connected).map((board) => (
                  <div key={board.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2">
                        <span>{board.icon}</span>
                        {board.name}
                      </span>
                      <span className="font-medium">{board.candidatesReceived} candidates</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${(board.candidatesReceived / 156) * 100}%` }}
                      ></div>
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

export default JobBoardIntegrations;