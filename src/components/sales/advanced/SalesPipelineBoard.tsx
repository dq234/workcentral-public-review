import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Phone, 
  Mail,
  Plus,
  MoreHorizontal,
  Target
} from 'lucide-react';
import { useAdvancedSales, Deal, PipelineStage } from '@/hooks/sales/useAdvancedSales';
import { formatCurrency } from '@/utils/currency';

interface SalesPipelineBoardProps {
  workspaceId: string;
}

export const SalesPipelineBoard: React.FC<SalesPipelineBoardProps> = ({ workspaceId }) => {
  const { pipelines, deals, updateDealStage, logActivity, loading } = useAdvancedSales(workspaceId);
  const [selectedPipeline, setSelectedPipeline] = useState(0);

  const currentPipeline = pipelines[selectedPipeline];
  const stages = currentPipeline?.stages || [];

  const getDealsByStage = (stageId: string) => {
    return deals.filter(deal => deal.pipeline_stage_id === stageId);
  };

  const getStageValue = (stageId: string) => {
    return getDealsByStage(stageId).reduce((sum, deal) => sum + deal.value, 0);
  };

  const handleDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination || destination.droppableId === source.droppableId) {
      return;
    }

    try {
      await updateDealStage(draggableId, destination.droppableId);
      
      // Log the activity
      await logActivity({
        type: 'meeting',
        subject: 'Deal moved to new stage',
        description: `Deal moved from ${source.droppableId} to ${destination.droppableId}`,
        deal_id: draggableId,
        scheduled_at: new Date().toISOString(),
        outcome: 'stage_changed'
      });
    } catch (error) {
      console.error('Error moving deal:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pipeline Selector */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {pipelines.map((pipeline, index) => (
            <Button
              key={pipeline.id}
              variant={selectedPipeline === index ? "default" : "outline"}
              onClick={() => setSelectedPipeline(index)}
              className="flex items-center gap-2"
            >
              <Target className="h-4 w-4" />
              {pipeline.name}
            </Button>
          ))}
        </div>
        <Button size="sm" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Deal
        </Button>
      </div>

      {/* Pipeline Stats */}
      {currentPipeline && (
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Total Pipeline</span>
              </div>
              <p className="text-2xl font-bold">
                {formatCurrency(deals.reduce((sum, deal) => sum + deal.value, 0))}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Avg Deal Size</span>
              </div>
              <p className="text-2xl font-bold">
                {formatCurrency(currentPipeline.avg_deal_size)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Sales Cycle</span>
              </div>
              <p className="text-2xl font-bold">
                {currentPipeline.sales_cycle_days} days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Active Deals</span>
              </div>
              <p className="text-2xl font-bold">{deals.length}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Pipeline Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => {
            const stageDeals = getDealsByStage(stage.id);
            const stageValue = getStageValue(stage.id);
            
            return (
              <div key={stage.id} className="flex-shrink-0 w-80">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: stage.color }}
                        />
                        {stage.name}
                      </CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        {stageDeals.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Value: {formatCurrency(stageValue)}</span>
                        <span>{stage.probability}% probability</span>
                      </div>
                      <Progress value={stage.probability} className="h-1" />
                    </div>
                  </CardHeader>
                  
                  <Droppable droppableId={stage.id}>
                    {(provided, snapshot) => (
                      <CardContent
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`space-y-3 min-h-[200px] ${
                          snapshot.isDraggingOver ? 'bg-accent/50' : ''
                        }`}
                      >
                        {stageDeals.map((deal, index) => (
                          <Draggable 
                            key={deal.id} 
                            draggableId={deal.id} 
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`cursor-move transition-shadow ${
                                  snapshot.isDragging ? 'shadow-lg' : 'hover:shadow-md'
                                }`}
                              >
                                <CardContent className="p-3">
                                  <div className="space-y-2">
                                    <div className="flex items-start justify-between">
                                      <h4 className="font-medium text-sm leading-tight">
                                        {deal.title}
                                      </h4>
                                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                        <MoreHorizontal className="h-3 w-3" />
                                      </Button>
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                      <span className="font-semibold text-sm">
                                        {formatCurrency(deal.value)}
                                      </span>
                                      <Badge variant="outline" className="text-xs">
                                        {deal.probability}%
                                      </Badge>
                                    </div>
                                    
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                      <span>
                                        Close: {new Date(deal.expected_close_date).toLocaleDateString()}
                                      </span>
                                      <Avatar className="h-6 w-6">
                                        <AvatarFallback className="text-xs">
                                          {deal.assigned_to?.substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                      </Avatar>
                                    </div>
                                    
                                    <div className="flex gap-1">
                                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                        <Phone className="h-3 w-3" />
                                      </Button>
                                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                        <Mail className="h-3 w-3" />
                                      </Button>
                                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                        <Calendar className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </CardContent>
                    )}
                  </Droppable>
                </Card>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
};