import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Zap, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  Building,
  Calendar,
  Edit,
  Eye,
  Star
} from 'lucide-react';
import { useComprehensiveSales } from '@/hooks/sales/useComprehensiveSales';
import { formatCurrency } from '@/utils/currency';

export const SalesLeadsList: React.FC = () => {
  const { leads, isLoading } = useComprehensiveSales();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [temperatureFilter, setTemperatureFilter] = React.useState<string>('all');

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesTemperature = temperatureFilter === 'all' || lead.temperature === temperatureFilter;
    
    return matchesSearch && matchesStatus && matchesTemperature;
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'converted':
        return 'default';
      case 'qualified':
        return 'secondary';
      case 'lost':
        return 'destructive';
      case 'contacted':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getTemperatureBadgeVariant = (temperature: string) => {
    switch (temperature) {
      case 'hot':
        return 'destructive';
      case 'warm':
        return 'secondary';
      case 'cold':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getTemperatureIcon = (temperature: string) => {
    switch (temperature) {
      case 'hot':
        return <Zap className="h-3 w-3 text-red-500" />;
      case 'warm':
        return <Zap className="h-3 w-3 text-orange-500" />;
      case 'cold':
        return <Zap className="h-3 w-3 text-blue-500" />;
      default:
        return <Zap className="h-3 w-3" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading leads...</p>
        </div>
      </div>
    );
  }

  const statusCounts = {
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    qualified: leads.filter(l => l.status === 'qualified').length,
    converted: leads.filter(l => l.status === 'converted').length,
    hot: leads.filter(l => l.temperature === 'hot').length,
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>

          <Select value={temperatureFilter} onValueChange={setTemperatureFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Temperature" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Temp</SelectItem>
              <SelectItem value="hot">Hot</SelectItem>
              <SelectItem value="warm">Warm</SelectItem>
              <SelectItem value="cold">Cold</SelectItem>
            </SelectContent>
          </Select>

          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Total Leads</span>
            </div>
            <p className="text-2xl font-bold mt-1">{statusCounts.total}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="h-4 w-4 p-0" />
              <span className="text-sm font-medium">New</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-blue-600">{statusCounts.new}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="h-4 w-4 p-0" />
              <span className="text-sm font-medium">Qualified</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-600">{statusCounts.qualified}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="h-4 w-4 p-0" />
              <span className="text-sm font-medium">Converted</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-600">{statusCounts.converted}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium">Hot Leads</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-red-600">{statusCounts.hot}</p>
          </CardContent>
        </Card>
      </div>

      {/* Leads List */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Leads</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLeads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || statusFilter !== 'all' || temperatureFilter !== 'all' 
                ? 'No leads match your filters' 
                : 'No leads found'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLeads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium">{lead.name}</span>
                      <Badge variant={getStatusBadgeVariant(lead.status)}>
                        {lead.status}
                      </Badge>
                      <Badge variant={getTemperatureBadgeVariant(lead.temperature)} className="flex items-center gap-1">
                        {getTemperatureIcon(lead.temperature)}
                        {lead.temperature}
                      </Badge>
                      {lead.ai_score && (
                        <Badge variant="outline" className="text-xs">
                          AI Score: {lead.ai_score}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {lead.email}
                      </span>
                      {lead.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {lead.phone}
                        </span>
                      )}
                      {lead.company && (
                        <span className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          {lead.company}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      {lead.job_title && <span>Title: {lead.job_title}</span>}
                      {lead.lead_source && <span>Source: {lead.lead_source}</span>}
                      {lead.last_contact_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Last contact: {new Date(lead.last_contact_date).toLocaleDateString()}
                        </span>
                      )}
                      {lead.next_follow_up && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Next follow-up: {new Date(lead.next_follow_up).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {lead.lead_value && (
                      <div className="text-right">
                        <div className="font-mono font-medium">
                          {formatCurrency(lead.lead_value)}
                        </div>
                        <div className="text-xs text-muted-foreground">Potential</div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};