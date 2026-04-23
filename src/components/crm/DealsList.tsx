import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  Search, 
  Plus, 
  Calendar, 
  DollarSign,
  TrendingUp,
  Edit,
  Eye
} from 'lucide-react';
import { useComprehensiveCRM } from '@/hooks/crm/useComprehensiveCRM';
import { formatCurrency } from '@/utils/currency';
import { AddDealDialog } from '@/components/crm/forms/AddDealDialog';

export const DealsList: React.FC = () => {
  const { deals, isLoading, getDealsByStage } = useComprehensiveCRM();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [stageFilter, setStageFilter] = React.useState<string>('all');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [addDealOpen, setAddDealOpen] = React.useState(false);

  const filteredDeals = deals.filter(deal => {
    const matchesSearch = deal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.contact?.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStage = stageFilter === 'all' || deal.stage === stageFilter;
    const matchesStatus = statusFilter === 'all' || deal.status === statusFilter;
    
    return matchesSearch && matchesStage && matchesStatus;
  });

  const getStageBadgeVariant = (stage: string) => {
    switch (stage) {
      case 'closed_won':
        return 'default';
      case 'closed_lost':
        return 'destructive';
      case 'negotiation':
        return 'secondary';
      case 'proposal':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'won':
        return 'default';
      case 'lost':
        return 'destructive';
      case 'active':
        return 'secondary';
      case 'on_hold':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading deals...</p>
        </div>
      </div>
    );
  }

  const totalValue = deals.reduce((sum, deal) => sum + deal.deal_value, 0);
  const activeValue = deals.filter(deal => deal.status === 'active').reduce((sum, deal) => sum + deal.deal_value, 0);
  const wonValue = deals.filter(deal => deal.status === 'won').reduce((sum, deal) => sum + deal.deal_value, 0);
  const avgDealSize = deals.length > 0 ? totalValue / deals.length : 0;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search deals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="prospecting">Prospecting</SelectItem>
              <SelectItem value="qualification">Qualification</SelectItem>
              <SelectItem value="proposal">Proposal</SelectItem>
              <SelectItem value="negotiation">Negotiation</SelectItem>
              <SelectItem value="closed_won">Closed Won</SelectItem>
              <SelectItem value="closed_lost">Closed Lost</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="won">Won</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
            </SelectContent>
          </Select>

          <AddDealDialog open={addDealOpen} onOpenChange={setAddDealOpen}>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Deal
            </Button>
          </AddDealDialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Total Pipeline</span>
            </div>
            <p className="text-2xl font-bold mt-1">{formatCurrency(totalValue)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Active Pipeline</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-blue-600">{formatCurrency(activeValue)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Won Value</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-600">{formatCurrency(wonValue)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Avg Deal Size</span>
            </div>
            <p className="text-2xl font-bold mt-1">{formatCurrency(avgDealSize)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Deals List */}
      <Card>
        <CardHeader>
          <CardTitle>Deals</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredDeals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || stageFilter !== 'all' || statusFilter !== 'all' 
                ? 'No deals match your filters' 
                : 'No deals found'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDeals.map((deal) => (
                <div key={deal.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium">{deal.title}</span>
                      <Badge variant={getStageBadgeVariant(deal.stage)}>
                        {deal.stage.replace('_', ' ')}
                      </Badge>
                      <Badge variant={getStatusBadgeVariant(deal.status)}>
                        {deal.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    {deal.description && (
                      <p className="text-sm text-muted-foreground mb-2">{deal.description}</p>
                    )}

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      {deal.contact && (
                        <span>
                          {deal.contact.first_name} {deal.contact.last_name}
                          {deal.contact.company && ` • ${deal.contact.company}`}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Probability:</span>
                        <div className="flex items-center gap-2">
                          <Progress value={deal.probability} className="w-16 h-2" />
                          <span className="text-xs font-medium">{deal.probability}%</span>
                        </div>
                      </div>
                      
                      {deal.expected_close_date && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          Expected: {new Date(deal.expected_close_date).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono font-medium">
                        {formatCurrency(deal.deal_value, deal.currency)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Expected: {formatCurrency(deal.deal_value * (deal.probability / 100), deal.currency)}
                      </div>
                    </div>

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