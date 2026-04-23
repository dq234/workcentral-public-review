import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Plus, Search, Filter, DollarSign, Calendar, User, Building, 
  TrendingUp, Target, Award, ChevronRight, MoreHorizontal 
} from 'lucide-react';
import { Deal, Stage } from '../types';
import { useSalesforceData } from '../hooks/useSalesforceData';

interface DealPipelineProps {
  deals?: Deal[];
  stages?: Stage[];
  onUpdateDeal?: (id: string, updates: Partial<Deal>) => void;
  onCreateDeal?: (deal: Partial<Deal>) => void;
  onMoveDeal?: (dealId: string, newStage: string) => void;
}

const DealPipeline: React.FC<DealPipelineProps> = ({
  deals: propDeals = [],
  stages = [],
  onUpdateDeal,
  onCreateDeal,
  onMoveDeal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState('all');
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('pipeline');

  // Use real data from the database
  const { deals: dbDeals, isLoadingDeals } = useSalesforceData();
  
  // Use database deals, falling back to prop deals only if DB is empty
  const currentDeals = dbDeals.length > 0 ? dbDeals : propDeals;
  
  // Default pipeline stages (used when no stages passed as props)
  const defaultStages: Stage[] = [
    { id: '1', name: 'Prospecting', order: 1, probability: 10, type: 'deal', isActive: true, color: '#3B82F6' },
    { id: '2', name: 'Qualification', order: 2, probability: 25, type: 'deal', isActive: true, color: '#8B5CF6' },
    { id: '3', name: 'Proposal', order: 3, probability: 50, type: 'deal', isActive: true, color: '#F59E0B' },
    { id: '4', name: 'Negotiation', order: 4, probability: 75, type: 'deal', isActive: true, color: '#EF4444' },
    { id: '5', name: 'Closed Won', order: 5, probability: 100, type: 'deal', isActive: true, color: '#10B981' }
  ];
  const currentStages = stages.length > 0 ? stages : defaultStages;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStageDeals = (stageName: string) => {
    return currentDeals.filter(deal => deal.stage === stageName);
  };

  const getStageValue = (stageName: string) => {
    return getStageDeals(stageName).reduce((sum, deal) => sum + deal.value, 0);
  };

  const getTotalPipelineValue = () => {
    return currentDeals.filter(deal => deal.status === 'open').reduce((sum, deal) => sum + deal.value, 0);
  };

  const getWeightedPipelineValue = () => {
    return currentDeals
      .filter(deal => deal.status === 'open')
      .reduce((sum, deal) => sum + (deal.value * deal.probability / 100), 0);
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const { draggableId, destination } = result;
    const dealId = draggableId;
    const newStage = destination.droppableId;
    
    if (onMoveDeal) {
      onMoveDeal(dealId, newStage);
    }
  };

  const getDaysUntilClose = (closeDate: string) => {
    const today = new Date();
    const close = new Date(closeDate);
    const diffTime = close.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const pipelineStats = {
    totalValue: getTotalPipelineValue(),
    weightedValue: getWeightedPipelineValue(),
    totalDeals: currentDeals.filter(deal => deal.status === 'open').length,
    avgDealSize: getTotalPipelineValue() / currentDeals.filter(deal => deal.status === 'open').length || 0
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pipeline Value</p>
                <p className="text-2xl font-bold">{formatCurrency(pipelineStats.totalValue)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Weighted Value</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(pipelineStats.weightedValue)}</p>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Deals</p>
                <p className="text-2xl font-bold text-purple-600">{pipelineStats.totalDeals}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(pipelineStats.avgDealSize)}</p>
              </div>
              <Award className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Deal Pipeline
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search deals..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
              <Select value={viewMode} onValueChange={(value: 'pipeline' | 'list') => setViewMode(value)}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pipeline">Pipeline</SelectItem>
                  <SelectItem value="list">List View</SelectItem>
                </SelectContent>
              </Select>
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Deal
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Pipeline View */}
      {viewMode === 'pipeline' ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 min-h-[600px]">
            {currentStages.map((stage) => (
              <Card key={stage.id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-sm font-medium" style={{ color: stage.color }}>
                        {stage.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {getStageDeals(stage.name).length} deals • {formatCurrency(getStageValue(stage.name))}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {stage.probability}%
                    </Badge>
                  </div>
                  <Progress value={stage.probability} className="h-1" />
                </CardHeader>
                
                <Droppable droppableId={stage.name}>
                  {(provided) => (
                    <CardContent
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="flex-1 space-y-3 pt-0"
                    >
                      {getStageDeals(stage.name).map((deal, index) => (
                        <Draggable key={deal.id} draggableId={deal.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="bg-card border rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow"
                              onClick={() => setSelectedDeal(deal)}
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-medium text-sm line-clamp-2">{deal.name}</h4>
                                  <MoreHorizontal className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <span className="text-lg font-bold text-green-600">
                                    {formatCurrency(deal.value)}
                                  </span>
                                  <Badge variant="outline" className="text-xs">
                                    {deal.probability}%
                                  </Badge>
                                </div>
                                
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    {getDaysUntilClose(deal.expectedCloseDate)} days
                                  </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-5 w-5">
                                    <AvatarFallback className="text-xs">
                                      {deal.ownerId.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-xs text-muted-foreground">
                                    {deal.ownerId}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </CardContent>
                  )}
                </Droppable>
              </Card>
            ))}
          </div>
        </DragDropContext>
      ) : (
        /* List View */
        <Card>
          <CardContent className="p-0">
            <div className="space-y-0">
              {currentDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="border-b last:border-b-0 p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedDeal(deal)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{deal.name}</h4>
                      <p className="text-sm text-muted-foreground truncate">
                        {deal.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {deal.ownerId}
                        </span>
                        <span className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          {deal.accountId}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(deal.expectedCloseDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          {formatCurrency(deal.value)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {deal.probability}% probability
                        </p>
                      </div>
                      
                      <Badge variant="outline">
                        {deal.stage}
                      </Badge>
                      
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Deal Detail Dialog */}
      <Dialog open={!!selectedDeal} onOpenChange={() => setSelectedDeal(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedDeal && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div>
                    <p>{selectedDeal.name}</p>
                    <p className="text-sm font-normal text-muted-foreground">
                      {formatCurrency(selectedDeal.value)} • {selectedDeal.stage}
                    </p>
                  </div>
                  <Badge variant="outline">
                    {selectedDeal.probability}% probability
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium">Expected Close Date</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(selectedDeal.expectedCloseDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Owner</p>
                    <p className="text-sm text-muted-foreground">{selectedDeal.ownerId}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Source</p>
                    <p className="text-sm text-muted-foreground">{selectedDeal.source}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium mb-2">Description</p>
                  <p className="text-sm text-muted-foreground">{selectedDeal.description}</p>
                </div>
                
                {selectedDeal.competitors.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Competitors</p>
                    <div className="flex gap-1 flex-wrap">
                      {selectedDeal.competitors.map((competitor, index) => (
                        <Badge key={index} variant="outline">
                          {competitor}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                <div>
                  <p className="text-sm font-medium mb-2">Next Steps</p>
                  <p className="text-sm text-muted-foreground">{selectedDeal.nextSteps}</p>
                </div>
                
                <div className="flex gap-2">
                  <Button>Edit Deal</Button>
                  <Button variant="outline">Add Activity</Button>
                  <Button variant="outline">Create Quote</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DealPipeline;