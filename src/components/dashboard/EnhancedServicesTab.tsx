
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Filter, Grid, List } from 'lucide-react';
import ServiceStatusCard from './ServiceStatusCard';
import { useNavigate } from 'react-router-dom';

const EnhancedServicesTab = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Sample services data - this will be replaced with real Supabase data
  const services = [
    {
      id: 'virtual-office-001',
      name: 'Virtual Office Pro',
      status: 'active' as const,
      progress: 100,
      lastUpdated: '2 hours ago',
      description: 'Professional business address with mail handling and call forwarding services.',
      nextBilling: 'Dec 15, 2024',
      category: 'office'
    },
    {
      id: 'business-setup-001',
      name: 'Business Registration',
      status: 'pending' as const,
      progress: 75,
      lastUpdated: '1 day ago',
      description: 'Complete business registration with CAC including all required documentation.',
      actionRequired: true,
      category: 'legal'
    },
    {
      id: 'digital-tools-001',
      name: 'Digital Tools Suite',
      status: 'active' as const,
      progress: 90,
      lastUpdated: '3 hours ago',
      description: 'Comprehensive digital tools including CRM, accounting, and project management.',
      nextBilling: 'Jan 1, 2025',
      category: 'tools'
    },
    {
      id: 'recruitment-001',
      name: 'Talent Acquisition',
      status: 'inactive' as const,
      lastUpdated: '1 week ago',
      description: 'Professional recruitment services for finding and hiring top talent.',
      category: 'hr'
    }
  ];

  const categories = [
    { id: 'all', label: 'All Services', count: services.length },
    { id: 'office', label: 'Office Solutions', count: services.filter(s => s.category === 'office').length },
    { id: 'legal', label: 'Legal & Compliance', count: services.filter(s => s.category === 'legal').length },
    { id: 'tools', label: 'Digital Tools', count: services.filter(s => s.category === 'tools').length },
    { id: 'hr', label: 'Human Resources', count: services.filter(s => s.category === 'hr').length }
  ];

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleServiceManage = (serviceId: string) => {
    // Navigate to specific service management page
    const service = services.find(s => s.id === serviceId);
    if (service) {
      switch (service.category) {
        case 'office':
          navigate('/app/virtual-office');
          break;
        case 'legal':
          navigate('/app/services/business-setup');
          break;
        case 'tools':
          navigate('/app/tools');
          break;
        case 'hr':
          navigate('/app/services/recruitment');
          break;
        default:
          navigate('/app/services');
      }
    }
  };

  const getStatusStats = () => {
    const active = services.filter(s => s.status === 'active').length;
    const pending = services.filter(s => s.status === 'pending').length;
    const inactive = services.filter(s => s.status === 'inactive').length;
    const actionRequired = services.filter(s => s.actionRequired).length;
    
    return { active, pending, inactive, actionRequired };
  };

  const stats = getStatusStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Services Overview</h2>
          <p className="text-muted-foreground">Manage and monitor all your business services</p>
        </div>
        <Button onClick={() => navigate('/app/services')}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <div className="text-sm text-muted-foreground">Active</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
            <div className="text-sm text-muted-foreground">Inactive</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.actionRequired}</div>
            <div className="text-sm text-muted-foreground">Action Required</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-5">
          {categories.map(category => (
            <TabsTrigger key={category.id} value={category.id} className="text-xs">
              {category.label}
              <Badge variant="secondary" className="ml-1 text-xs">
                {category.count}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {filteredServices.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="text-muted-foreground">
                  {searchQuery ? 'No services match your search criteria' : 'No services found in this category'}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {filteredServices.map(service => (
                <ServiceStatusCard
                  key={service.id}
                  service={service}
                  onManage={handleServiceManage}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedServicesTab;
