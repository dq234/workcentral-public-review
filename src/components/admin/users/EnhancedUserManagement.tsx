import React, { useState, useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  Shield, 
  Activity,
  TrendingUp,
  Brain,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Globe,
  Smartphone,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  AlertTriangle,
  Settings,
  MoreHorizontal,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';
  status: 'active' | 'suspended' | 'inactive' | 'pending';
  lastLogin: string;
  createdAt: string;
  phone?: string;
  department?: string;
  location?: string;
  avatar?: string;
  tenantId?: string;
  permissions: string[];
  activityScore: number;
  riskScore: number;
  devices: number;
  loginCount: number;
  twoFactorEnabled: boolean;
  ssoEnabled: boolean;
  features: string[];
}

interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  suspendedUsers: number;
  averageSessionTime: number;
  topLocations: Array<{ location: string; count: number }>;
  deviceTypes: Array<{ type: string; count: number }>;
  loginTrends: Array<{ date: string; logins: number }>;
  riskDistribution: Array<{ level: string; count: number }>;
}

interface UserBehaviorPrediction {
  userId: string;
  userName: string;
  prediction: 'churn_risk' | 'upgrade_likely' | 'security_risk' | 'high_engagement';
  confidence: number;
  reasoning: string;
  suggestedAction: string;
  timeframe: string;
}

// User management sections with enhanced organization
const userManagementSections = [
  { 
    value: "overview", 
    label: "Overview", 
    icon: BarChart3, 
    category: "Core",
    description: "User metrics and real-time activity overview"
  },
  { 
    value: "users", 
    label: "User Directory", 
    icon: Users, 
    category: "Management",
    description: "Complete user directory with search and filtering"
  },
  { 
    value: "analytics", 
    label: "Analytics", 
    icon: TrendingUp, 
    category: "Intelligence",
    description: "Advanced user behavior and engagement analytics"
  },
  { 
    value: "predictions", 
    label: "AI Predictions", 
    icon: Brain, 
    category: "Intelligence",
    description: "AI-powered behavior predictions and insights"
  },
  { 
    value: "lifecycle", 
    label: "Lifecycle", 
    icon: Target, 
    category: "Operations",
    description: "User lifecycle management and automation"
  }
];

const categories = [
  { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
  { name: "Management", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  { name: "Intelligence", color: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
  { name: "Operations", color: "bg-green-500/10 text-green-600 border-green-500/20" }
];

const EnhancedUserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [predictions, setPredictions] = useState<UserBehaviorPrediction[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    // Empty state — populated when data source is connected
    setUsers([]);
    setAnalytics(null);
    setPredictions([]);
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.firstName + ' ' + user.lastName + ' ' + user.email)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const bulkAction = async (action: string) => {
    if (selectedUsers.length === 0) {
      toast.error('Please select users first');
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      switch (action) {
        case 'suspend':
          setUsers(prev => 
            prev.map(user => 
              selectedUsers.includes(user.id) 
                ? { ...user, status: 'suspended' as const }
                : user
            )
          );
          toast.success(`${selectedUsers.length} users suspended`);
          break;
        case 'activate':
          setUsers(prev => 
            prev.map(user => 
              selectedUsers.includes(user.id) 
                ? { ...user, status: 'active' as const }
                : user
            )
          );
          toast.success(`${selectedUsers.length} users activated`);
          break;
        case 'delete':
          setUsers(prev => prev.filter(user => !selectedUsers.includes(user.id)));
          toast.success(`${selectedUsers.length} users deleted`);
          break;
      }
      setSelectedUsers([]);
    } catch (error) {
      toast.error('Failed to perform bulk action');
    } finally {
      setIsLoading(false);
    }
  };

  const exportUsers = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Name,Email,Role,Status,Last Login,Activity Score,Risk Score\n" +
      filteredUsers.map(user => 
        `"${user.firstName} ${user.lastName}","${user.email}","${user.role}","${user.status}","${user.lastLogin}","${user.activityScore}","${user.riskScore}"`
      ).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'users_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Users exported successfully');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-500 text-white';
      case 'admin': return 'bg-red-500 text-white';
      case 'manager': return 'bg-blue-500 text-white';
      case 'member': return 'bg-green-500 text-white';
      case 'trial': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500 text-white';
      case 'suspended': return 'bg-yellow-500 text-white';
      case 'inactive': return 'bg-gray-500 text-white';
      case 'pending': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getRiskColor = (score: number) => {
    if (score <= 25) return 'text-green-600';
    if (score <= 50) return 'text-yellow-600';
    if (score <= 75) return 'text-orange-600';
    return 'text-red-600';
  };

  const getPredictionColor = (prediction: string) => {
    switch (prediction) {
      case 'churn_risk': return 'bg-red-500 text-white';
      case 'security_risk': return 'bg-orange-500 text-white';
      case 'upgrade_likely': return 'bg-green-500 text-white';
      case 'high_engagement': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Enhanced User Management | Super Admin</title>
        <meta name="description" content="AI-powered user analytics and lifecycle management with comprehensive user directory" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Enhanced User Management
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  AI-powered user analytics and lifecycle management with comprehensive user directory
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                  ● AI Powered
                </Badge>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  User Intelligence
                </Badge>
                <div className="flex gap-2 ml-4">
                  <Button variant="outline" onClick={exportUsers}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button onClick={() => toast.info('User creation form will open')}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Quick Stats */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-blue-700">
                <Users className="h-4 w-4" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-800">{analytics.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-blue-600">+{analytics.newUsers} this month</p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-green-700">
                <Activity className="h-4 w-4" />
                Active Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-800">{analytics.activeUsers.toLocaleString()}</div>
              <p className="text-xs text-green-600">
                {((analytics.activeUsers / analytics.totalUsers) * 100).toFixed(1)}% of total
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-purple-700">
                <Clock className="h-4 w-4" />
                Avg Session
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-800">{analytics.averageSessionTime}m</div>
              <p className="text-xs text-purple-600">+5% from last week</p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-red-50 to-red-100 border border-red-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-4 w-4" />
                Risk Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-800">{analytics.suspendedUsers}</div>
              <p className="text-xs text-red-600">Requires attention</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enhanced User Management Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-1 bg-transparent h-auto p-1">
                {userManagementSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.value}
                      value={section.value}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tab Content */}
        {userManagementSections.map((section) => {
          const IconComponent = section.icon;
          
          return (
            <TabsContent key={section.value} value={section.value} className="space-y-6">
              {/* Context Header for Each Tab */}
              <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{section.label}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {section.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
              
              {/* Content Container with Enhanced Styling */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                <div className="relative space-y-6">
                  
                  {section.value === "overview" && (
                    <div className="space-y-6">
                      {/* Real-time Overview */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                          <CardHeader>
                            <CardTitle>User Distribution</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              {analytics?.riskDistribution.map((item, index) => (
                                <div key={index} className="flex items-center justify-between">
                                  <span className="text-sm">{item.level} Risk</span>
                                  <div className="flex items-center gap-2">
                                    <Progress 
                                      value={(item.count / analytics.totalUsers) * 100} 
                                      className="w-24 h-2" 
                                    />
                                    <span className="text-sm font-medium w-12">{item.count}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                          <CardHeader>
                            <CardTitle>Top Locations</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              {analytics?.topLocations.map((location, index) => (
                                <div key={index} className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm">{location.location}</span>
                                  </div>
                                  <span className="font-medium">{location.count}</span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Recent Activity */}
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Recent User Activity</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {users.slice(0, 5).map((user) => (
                              <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                    <span className="text-xs font-medium">
                                      {user.firstName[0]}{user.lastName[0]}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="font-medium">{user.firstName} {user.lastName}</p>
                                    <p className="text-sm text-muted-foreground">{user.email}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm">Last login: {new Date(user.lastLogin).toLocaleDateString()}</p>
                                  <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "users" && (
                    <div className="space-y-6">
                      {/* Filters and Search */}
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm p-6">
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex-1 min-w-64">
                            <div className="relative">
                              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                              />
                            </div>
                          </div>
                          
                          <Select value={filterRole} onValueChange={setFilterRole}>
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder="Filter by role" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Roles</SelectItem>
                              <SelectItem value="super_admin">Super Admin</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="manager">Manager</SelectItem>
                              <SelectItem value="member">Member</SelectItem>
                              <SelectItem value="trial">Trial</SelectItem>
                            </SelectContent>
                          </Select>

                          <Select value={filterStatus} onValueChange={setFilterStatus}>
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Status</SelectItem>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="suspended">Suspended</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </Card>

                      {/* Bulk Actions */}
                      {selectedUsers.length > 0 && (
                        <Card className="border-primary rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">
                                {selectedUsers.length} users selected
                              </span>
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => bulkAction('activate')}
                                  disabled={isLoading}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Activate
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => bulkAction('suspend')}
                                  disabled={isLoading}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Suspend
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm"
                                  onClick={() => bulkAction('delete')}
                                  disabled={isLoading}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Users Table */}
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardContent className="p-0">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="border-b">
                                <tr>
                                  <th className="text-left p-4">
                                    <input
                                      type="checkbox"
                                      checked={selectedUsers.length === filteredUsers.length}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedUsers(filteredUsers.map(u => u.id));
                                        } else {
                                          setSelectedUsers([]);
                                        }
                                      }}
                                    />
                                  </th>
                                  <th className="text-left p-4">User</th>
                                  <th className="text-left p-4">Role</th>
                                  <th className="text-left p-4">Status</th>
                                  <th className="text-left p-4">Activity</th>
                                  <th className="text-left p-4">Risk Score</th>
                                  <th className="text-left p-4">Last Login</th>
                                  <th className="text-left p-4">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredUsers.map((user) => (
                                  <tr key={user.id} className="border-b hover:bg-muted/50">
                                    <td className="p-4">
                                      <input
                                        type="checkbox"
                                        checked={selectedUsers.includes(user.id)}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setSelectedUsers(prev => [...prev, user.id]);
                                          } else {
                                            setSelectedUsers(prev => prev.filter(id => id !== user.id));
                                          }
                                        }}
                                      />
                                    </td>
                                    <td className="p-4">
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                          <span className="text-xs font-medium">
                                            {user.firstName[0]}{user.lastName[0]}
                                          </span>
                                        </div>
                                        <div>
                                          <p className="font-medium">{user.firstName} {user.lastName}</p>
                                          <p className="text-sm text-muted-foreground">{user.email}</p>
                                          {user.phone && (
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                              <Phone className="h-3 w-3" />
                                              {user.phone}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="p-4">
                                      <Badge className={getRoleColor(user.role)}>
                                        {user.role.replace('_', ' ')}
                                      </Badge>
                                    </td>
                                    <td className="p-4">
                                      <Badge className={getStatusColor(user.status)}>
                                        {user.status}
                                      </Badge>
                                    </td>
                                    <td className="p-4">
                                      <div className="space-y-1">
                                        <div className="text-sm font-medium">{user.activityScore}%</div>
                                        <Progress value={user.activityScore} className="h-1 w-16" />
                                      </div>
                                    </td>
                                    <td className="p-4">
                                      <span className={`font-medium ${getRiskColor(user.riskScore)}`}>
                                        {user.riskScore}%
                                      </span>
                                    </td>
                                    <td className="p-4">
                                      <div className="text-sm">
                                        {new Date(user.lastLogin).toLocaleDateString()}
                                        <div className="text-xs text-muted-foreground">
                                          {new Date(user.lastLogin).toLocaleTimeString()}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="p-4">
                                      <div className="flex gap-1">
                                        <Button variant="ghost" size="sm">
                                          <Eye className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="sm">
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="sm">
                                          <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "analytics" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Device Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {analytics?.deviceTypes.map((device, index) => (
                              <div key={index} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Smartphone className="h-4 w-4" />
                                  <span className="text-sm">{device.type}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Progress 
                                    value={(device.count / analytics.totalUsers) * 100} 
                                    className="w-24 h-2" 
                                  />
                                  <span className="text-sm font-medium w-12">{device.count}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Login Trends</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {analytics?.loginTrends.slice(-5).map((trend, index) => (
                              <div key={index} className="flex items-center justify-between p-2 border rounded">
                                <span className="text-sm">{new Date(trend.date).toLocaleDateString()}</span>
                                <span className="font-medium">{trend.logins} logins</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "predictions" && (
                    <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Brain className="h-5 w-5" />
                          AI Behavior Predictions
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {predictions.map((prediction, index) => (
                            <Alert key={index} className="border-l-4 border-l-orange-400">
                              <Brain className="h-4 w-4" />
                              <AlertDescription>
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{prediction.userName}</span>
                                      <Badge className={getPredictionColor(prediction.prediction)}>
                                        {prediction.prediction.replace('_', ' ')}
                                      </Badge>
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                      {prediction.confidence}% confidence
                                    </div>
                                  </div>
                                  <p className="text-sm">{prediction.reasoning}</p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-primary">
                                      {prediction.suggestedAction}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                      {prediction.timeframe}
                                    </span>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      Execute Action
                                    </Button>
                                    <Button size="sm" variant="ghost">
                                      Dismiss
                                    </Button>
                                  </div>
                                </div>
                              </AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {section.value === "lifecycle" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Automated Workflows</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 border rounded">
                              <div>
                                <p className="font-medium">New User Onboarding</p>
                                <p className="text-sm text-muted-foreground">Auto-assign roles and send welcome email</p>
                              </div>
                              <Badge className="bg-green-500 text-white">Active</Badge>
                            </div>
                            
                            <div className="flex items-center justify-between p-3 border rounded">
                              <div>
                                <p className="font-medium">Inactive User Reminder</p>
                                <p className="text-sm text-muted-foreground">Send re-engagement email after 30 days</p>
                              </div>
                              <Badge className="bg-green-500 text-white">Active</Badge>
                            </div>
                            
                            <div className="flex items-center justify-between p-3 border rounded">
                              <div>
                                <p className="font-medium">Security Risk Alert</p>
                                <p className="text-sm text-muted-foreground">Notify admins for high-risk users</p>
                              </div>
                              <Badge className="bg-green-500 text-white">Active</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Lifecycle Stages</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>New Users (0-7 days)</span>
                                <span>156 users</span>
                              </div>
                              <Progress value={15} className="h-2" />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Active Users (7-90 days)</span>
                                <span>734 users</span>
                              </div>
                              <Progress value={65} className="h-2" />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Mature Users (90+ days)</span>
                                <span>357 users</span>
                              </div>
                              <Progress value={30} className="h-2" />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>At Risk Users</span>
                                <span>89 users</span>
                              </div>
                              <Progress value={8} className="h-2" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                  
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default EnhancedUserManagement;