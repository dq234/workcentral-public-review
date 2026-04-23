import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  TrendingUp,
  Target,
  Clock,
  DollarSign,
  Filter,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { formatCurrency } from '@/utils/currency';
import { useDeals } from '../../hooks/useDeals';
import { useContacts } from '../../hooks/useContacts';
import { Deal } from '../../types';
import DealForm from './DealForm';
import DealDetails from './DealDetails';
import { useToast } from '@/components/ui/use-toast';

const pipelineStages = [
  { id: 'prospecting', name: 'Prospecting', color: 'bg-slate-500' },
  { id: 'qualification', name: 'Qualification', color: 'bg-blue-500' },
  { id: 'proposal', name: 'Proposal', color: 'bg-yellow-500' },
  { id: 'negotiation', name: 'Negotiation', color: 'bg-orange-500' },
  { id: 'closed_won', name: 'Closed Won', color: 'bg-green-500' },
  { id: 'closed_lost', name: 'Closed Lost', color: 'bg-red-500' }
];

const DealPipeline: React.FC = () => {
  const { 
    deals, 
    isLoading, 
    error, 
    dealStats,
    addDealMutation,
    updateDealMutation,
    deleteDealMutation
  } = useDeals();
  const { contacts } = useContacts();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('pipeline');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | undefined>();

  // Filter deals
  const filteredDeals = useMemo(() => {
    let filtered = deals;

    if (searchQuery) {
      filtered = filtered.filter(deal => {
        const contact = contacts.find(c => c.id === deal.contact_id);
        return (
          deal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (contact?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (contact?.company || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }

    return filtered;
  }, [deals, searchQuery, contacts]);

  // Group deals by stage
  const dealsByStage = useMemo(() => {
    return pipelineStages.reduce((acc, stage) => {
      acc[stage.id] = filteredDeals.filter(deal => deal.stage === stage.id);
      return acc;
    }, {} as Record<string, Deal[]>);
  }, [filteredDeals]);

  // Calculate pipeline metrics using dealStats
  const pipelineMetrics = useMemo(() => {
    return {
      totalDeals: dealStats.pipeline,
      totalValue: dealStats.totalValue,
      weightedValue: dealStats.totalValue * 0.7, // Simple weighted calculation
      wonDeals: dealStats.won,
      wonValue: dealStats.totalValue * (dealStats.won / dealStats.totalDeals),
      averageDealSize: dealStats.totalDeals > 0 ? dealStats.totalValue / dealStats.totalDeals : 0
    };
  }, [dealStats]);

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    
    if (source.droppableId === destination.droppableId) return;

    // Find the deal to update
    const dealToUpdate = deals.find(deal => deal.id === draggableId);
    if (!dealToUpdate) return;

    // Update the deal with new stage
    const updatedDeal = { 
      ...dealToUpdate, 
      stage: destination.droppableId as Deal['stage']
    };

    updateDealMutation.mutate(updatedDeal, {
      onSuccess: () => {
        toast({
          title: "Deal updated",
          description: `Deal moved to ${destination.droppableId}`,
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to update deal stage",
          variant: "destructive",
        });
      }
    });
  };

  const handleAddDeal = () => {
    setEditingDeal(undefined);
    setIsFormOpen(true);
  };

  const handleEditDeal = (deal: Deal) => {
    setEditingDeal(deal);
    setIsFormOpen(true);
  };

  const handleViewDeal = (deal: Deal) => {
    setSelectedDeal(deal);
  };

  const handleDeleteDeal = (dealId: string) => {
    deleteDealMutation.mutate(dealId, {
      onSuccess: () => {
        toast({
          title: "Deal deleted",
          description: "The deal has been deleted successfully.",
        });
      },
      onError: () => {
        toast({
          title: "Error", 
          description: "Failed to delete deal",
          variant: "destructive",
        });
      }
    });
  };

  const handleFormSubmit = (data: Partial<Deal>) => {
    if (data.id) {
      // Update existing deal
      updateDealMutation.mutate(data as Deal, {
        onSuccess: () => {
          setIsFormOpen(false);
          toast({
            title: "Deal updated",
            description: "The deal has been updated successfully.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to update deal",
            variant: "destructive",
          });
        }
      });
    } else {
      // Add new deal
      addDealMutation.mutate(data as any, {
        onSuccess: () => {
          setIsFormOpen(false);
          toast({
            title: "Deal created",
            description: "The deal has been created successfully.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to create deal",
            variant: "destructive",
          });
        }
      });
    }
  };

  const getStageInfo = (stageId: string) => {
    return pipelineStages.find(stage => stage.id === stageId) || pipelineStages[0];
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No date';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading deals...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500 p-8">Error loading deals: {error.message}</div>;
  }

  // Show deal details if selected
  if (selectedDeal) {
    return (
      <DealDetails
        deal={selectedDeal}
        onEdit={() => handleEditDeal(selectedDeal)}
        onDelete={() => handleDeleteDeal(selectedDeal.id)}
        onClose={() => setSelectedDeal(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div>
          <h2 className="text-2xl font-bold">Deal Pipeline</h2>
          <p className="text-muted-foreground">Track and manage your sales opportunities</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>

          <Select value={viewMode} onValueChange={(value: 'pipeline' | 'list') => setViewMode(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pipeline">Pipeline</SelectItem>
              <SelectItem value="list">List</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleAddDeal}>
            <Plus className="h-4 w-4 mr-2" />
            Add Deal
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Deals</p>
                <p className="text-2xl font-bold">{pipelineMetrics.totalDeals}</p>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pipeline Value</p>
                <p className="text-2xl font-bold">{formatCurrency(pipelineMetrics.totalValue)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Weighted Value</p>
                <p className="text-2xl font-bold">{formatCurrency(pipelineMetrics.weightedValue)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Won This Month</p>
                <p className="text-2xl font-bold">{formatCurrency(pipelineMetrics.wonValue)}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline View */}
      {viewMode === 'pipeline' && (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {pipelineStages.map((stage) => (
              <div key={stage.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                    <h3 className="font-medium">{stage.name}</h3>
                  </div>
                  <Badge variant="secondary">
                    {dealsByStage[stage.id]?.length || 0}
                  </Badge>
                </div>

                <Droppable droppableId={stage.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[200px] space-y-3 rounded-lg border-2 border-dashed p-3 transition-colors ${
                        snapshot.isDraggingOver 
                          ? 'border-primary bg-primary/5' 
                          : 'border-muted'
                      }`}
                    >
                      {dealsByStage[stage.id]?.map((deal, index) => (
                        <Draggable key={deal.id} draggableId={deal.id} index={index}>
                          {(provided, snapshot) => (
                            <Card
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`cursor-pointer transition-shadow hover:shadow-md ${
                                snapshot.isDragging ? 'shadow-lg' : ''
                              }`}
                            >
                              <CardContent className="p-4">
                                <div className="space-y-3">
                                  <div className="flex items-start justify-between">
                                    <h4 className="font-medium text-sm leading-tight">{deal.name}</h4>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                          <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                       <DropdownMenuItem onClick={() => handleViewDeal(deal)}>
                                          <Eye className="h-4 w-4 mr-2" />
                                          View Details
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleEditDeal(deal)}>
                                          <Edit className="h-4 w-4 mr-2" />
                                          Edit Deal
                                        </DropdownMenuItem>
                                        <DropdownMenuItem 
                                          className="text-destructive"
                                          onClick={() => handleDeleteDeal(deal.id)}
                                        >
                                          <Trash2 className="h-4 w-4 mr-2" />
                                          Delete
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>

                                  <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">
                                      {contacts.find(c => c.id === deal.contact_id)?.company || 'No company'}
                                    </p>
                                    <p className="text-sm font-semibold text-green-600">
                                      {formatCurrency(deal.value)}
                                    </p>
                                  </div>

                                  <div className="flex items-center justify-between text-xs">
                                    <span className="text-muted-foreground">
                                      {formatDate(deal.expected_close_date)}
                                    </span>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <Card>
          <CardHeader>
            <CardTitle>Deals List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredDeals.map((deal) => (
                <div key={deal.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-3 h-3 rounded-full ${getStageInfo(deal.stage).color}`} />
                    
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium truncate">{deal.name}</h4>
                          <Badge variant="outline">{getStageInfo(deal.stage).name}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {contacts.find(c => c.id === deal.contact_id)?.company || 'No company'} • {contacts.find(c => c.id === deal.contact_id)?.name || 'No contact'}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-semibold text-green-600">{formatCurrency(deal.value)}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(deal.expected_close_date)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">
                          Created: {formatDate(deal.created_at)}
                        </p>
                      </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleViewDeal(deal)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEditDeal(deal)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Deal
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive"
                      onClick={() => handleDeleteDeal(deal.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        )}

        {isFormOpen && (
          <DealForm
            deal={editingDeal}
            contacts={contacts}
            onSubmit={handleFormSubmit}
            onClose={() => setIsFormOpen(false)}
            isSubmitting={addDealMutation.isPending || updateDealMutation.isPending}
          />
        )}
      </div>
    );
  };

  export default DealPipeline;