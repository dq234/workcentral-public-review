import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { SalesTerritory } from '../types';
import { Plus, MapPin, Users, Target, TrendingUp, DollarSign, Edit, Trash2, Map } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface TerritoryManagementProps {
  workspaceId?: string;
}

const TerritoryManagement: React.FC<TerritoryManagementProps> = ({ workspaceId }) => {
  const { toast } = useToast();
  const [territories, setTerritories] = useState<SalesTerritory[]>([
    {
      id: '1',
      workspace_id: workspaceId || '',
      territory_name: 'North America',
      description: 'US and Canada markets',
      regions: ['US-East', 'US-West', 'Canada'],
      assigned_reps: ['rep-1', 'rep-2'],
      target_value: 500000,
      current_value: 425000,
      deal_count: 45,
      lead_count: 120,
      conversion_rate: 15.5,
      territory_data: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '2',
      workspace_id: workspaceId || '',
      territory_name: 'EMEA',
      description: 'Europe, Middle East, and Africa',
      regions: ['Europe', 'Middle East', 'Africa'],
      assigned_reps: ['rep-3'],
      target_value: 300000,
      current_value: 280000,
      deal_count: 32,
      lead_count: 85,
      conversion_rate: 18.2,
      territory_data: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState<SalesTerritory | null>(null);
  const [newTerritory, setNewTerritory] = useState({
    territory_name: '',
    description: '',
    regions: [] as string[],
    assigned_reps: [] as string[],
    target_value: 0,
  });

  const salesReps = [
    { id: 'rep-1', name: 'John Smith', email: 'john@company.com' },
    { id: 'rep-2', name: 'Sarah Johnson', email: 'sarah@company.com' },
    { id: 'rep-3', name: 'Mike Wilson', email: 'mike@company.com' },
    { id: 'rep-4', name: 'Emily Brown', email: 'emily@company.com' },
  ];

  const handleCreateTerritory = () => {
    const territory: SalesTerritory = {
      id: Date.now().toString(),
      workspace_id: workspaceId || '',
      territory_name: newTerritory.territory_name,
      description: newTerritory.description,
      regions: newTerritory.regions,
      assigned_reps: newTerritory.assigned_reps,
      target_value: newTerritory.target_value,
      current_value: 0,
      deal_count: 0,
      lead_count: 0,
      conversion_rate: 0,
      territory_data: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setTerritories([...territories, territory]);
    setIsCreateDialogOpen(false);
    setNewTerritory({
      territory_name: '',
      description: '',
      regions: [],
      assigned_reps: [],
      target_value: 0,
    });

    toast({
      title: "Territory Created",
      description: "New sales territory has been created successfully.",
    });
  };

  const handleDeleteTerritory = (territoryId: string) => {
    setTerritories(territories.filter(t => t.id !== territoryId));
    toast({
      title: "Territory Deleted",
      description: "Sales territory has been deleted.",
    });
  };

  const territoryPerformanceData = territories.map(territory => ({
    name: territory.territory_name,
    target: territory.target_value,
    current: territory.current_value,
    percentage: Math.round((territory.current_value / territory.target_value) * 100),
  }));

  const regionDistribution = territories.map(territory => ({
    name: territory.territory_name,
    value: territory.current_value,
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const totalTarget = territories.reduce((sum, t) => sum + t.target_value, 0);
  const totalCurrent = territories.reduce((sum, t) => sum + t.current_value, 0);
  const totalDeals = territories.reduce((sum, t) => sum + t.deal_count, 0);
  const avgConversion = territories.reduce((sum, t) => sum + t.conversion_rate, 0) / territories.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Territory Management</h2>
          <p className="text-muted-foreground">
            Manage sales territories, assignments, and performance tracking.
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Territory
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Sales Territory</DialogTitle>
              <DialogDescription>
                Define a new sales territory with regions and assignments.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="territory-name">Territory Name</Label>
                <Input
                  id="territory-name"
                  value={newTerritory.territory_name}
                  onChange={(e) => setNewTerritory({ ...newTerritory, territory_name: e.target.value })}
                  placeholder="Enter territory name"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newTerritory.description}
                  onChange={(e) => setNewTerritory({ ...newTerritory, description: e.target.value })}
                  placeholder="Enter territory description"
                />
              </div>
              <div>
                <Label htmlFor="target-value">Target Value ($)</Label>
                <Input
                  id="target-value"
                  type="number"
                  value={newTerritory.target_value}
                  onChange={(e) => setNewTerritory({ ...newTerritory, target_value: parseInt(e.target.value) || 0 })}
                  placeholder="Enter annual target"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateTerritory}>Create Territory</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Overview Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Target</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalTarget.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Annual target</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCurrent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((totalCurrent / totalTarget) * 100)}% of target
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDeals}</div>
            <p className="text-xs text-muted-foreground">Across all territories</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Conversion</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgConversion.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Lead to deal conversion</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="territories" className="space-y-4">
        <TabsList>
          <TabsTrigger value="territories">Territories</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="territories" className="space-y-4">
          <div className="grid gap-4">
            {territories.map((territory) => (
              <Card key={territory.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{territory.territory_name}</CardTitle>
                      <CardDescription>{territory.description}</CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteTerritory(territory.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <p className="text-sm font-medium">Revenue Progress</p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>${territory.current_value.toLocaleString()}</span>
                            <span>${territory.target_value.toLocaleString()}</span>
                          </div>
                          <Progress 
                            value={(territory.current_value / territory.target_value) * 100} 
                            className="h-2" 
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Active Deals</p>
                        <p className="text-2xl font-bold">{territory.deal_count}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Leads</p>
                        <p className="text-2xl font-bold">{territory.lead_count}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Conversion Rate</p>
                        <p className="text-2xl font-bold">{territory.conversion_rate}%</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Regions</p>
                      <div className="flex flex-wrap gap-2">
                        {territory.regions.map((region, index) => (
                          <Badge key={index} variant="outline">
                            <MapPin className="mr-1 h-3 w-3" />
                            {region}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Assigned Sales Reps</p>
                      <div className="flex flex-wrap gap-2">
                        {territory.assigned_reps.map((repId, index) => {
                          const rep = salesReps.find(r => r.id === repId);
                          return (
                            <Badge key={index} variant="secondary">
                              <Users className="mr-1 h-3 w-3" />
                              {rep?.name || repId}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Territory Performance</CardTitle>
                <CardDescription>Target vs Current Revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={territoryPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value?.toLocaleString()}`, '']} />
                    <Legend />
                    <Bar dataKey="target" fill="#8884d8" name="Target" />
                    <Bar dataKey="current" fill="#82ca9d" name="Current" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Distribution</CardTitle>
                <CardDescription>Revenue by territory</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={regionDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: $${value.toLocaleString()}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {regionDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`$${value?.toLocaleString()}`, 'Revenue']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Rep Assignments</CardTitle>
              <CardDescription>Manage territory assignments for sales representatives</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {salesReps.map((rep) => {
                  const assignedTerritories = territories.filter(t => 
                    t.assigned_reps.includes(rep.id)
                  );
                  
                  return (
                    <div key={rep.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{rep.name}</p>
                        <p className="text-sm text-muted-foreground">{rep.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {assignedTerritories.length} {assignedTerritories.length === 1 ? 'territory' : 'territories'}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {assignedTerritories.map((territory) => (
                            <Badge key={territory.id} variant="outline" className="text-xs">
                              {territory.territory_name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TerritoryManagement;