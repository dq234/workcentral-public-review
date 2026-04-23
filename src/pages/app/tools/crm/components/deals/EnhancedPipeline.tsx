import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Plus, 
  DollarSign, 
  Calendar, 
  User, 
  Building2,
  MoreHorizontal,
  TrendingUp,
  Target
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PipelineStage {
  id: string;
  name: string;
  color: string;
  deals: PipelineDeal[];
  value: number;
  count: number;
}

interface PipelineDeal {
  id: string;
  title: string;
  value: number;
  probability: number;
  contact: {
    name: string;
    company: string;
    avatar?: string;
  };
  expectedCloseDate: string;
  daysInStage: number;
}

const EnhancedPipeline: React.FC = () => {
  const [stages, setStages] = useState<PipelineStage[]>([
    {
      id: 'prospecting',
      name: 'Prospecting',
      color: 'bg-slate-100 text-slate-800 border-slate-200',
      value: 45000,
      count: 3,
      deals: [
        {
          id: 'deal-1',
          title: 'HR Management System',
          value: 45000,
          probability: 20,
          contact: { name: 'Alice Johnson', company: 'Tech Solutions', avatar: '' },
          expectedCloseDate: '2024-03-15',
          daysInStage: 5
        }
      ]
    },
    {
      id: 'qualification',
      name: 'Qualification',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      value: 120000,
      count: 2,
      deals: [
        {
          id: 'deal-2',
          title: 'Financial Analytics Suite',
          value: 120000,
          probability: 40,
          contact: { name: 'Bob Smith', company: 'Global Finance', avatar: '' },
          expectedCloseDate: '2024-03-20',
          daysInStage: 12
        }
      ]
    },
    {
      id: 'proposal',
      name: 'Proposal',
      color: 'bg-amber-100 text-amber-800 border-amber-200',
      value: 85000,
      count: 1,
      deals: [
        {
          id: 'deal-3',
          title: 'Cloud Migration Project',
          value: 85000,
          probability: 60,
          contact: { name: 'Carol Davis', company: 'Innovation Labs', avatar: '' },
          expectedCloseDate: '2024-02-28',
          daysInStage: 8
        }
      ]
    },
    {
      id: 'negotiation',
      name: 'Negotiation',
      color: 'bg-purple-100 text-purple-800 border-purple-200',
      value: 150000,
      count: 1,
      deals: [
        {
          id: 'deal-4',
          title: 'Enterprise License',
          value: 150000,
          probability: 80,
          contact: { name: 'David Wilson', company: 'Enterprise Corp', avatar: '' },
          expectedCloseDate: '2024-02-15',
          daysInStage: 15
        }
      ]
    },
    {
      id: 'closed_won',
      name: 'Closed Won',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      value: 95000,
      count: 2,
      deals: [
        {
          id: 'deal-5',
          title: 'Marketing Platform',
          value: 95000,
          probability: 100,
          contact: { name: 'Eva Garcia', company: 'Creative Agency', avatar: '' },
          expectedCloseDate: '2024-01-30',
          daysInStage: 2
        }
      ]
    }
  ]);

  const onDragEnd = (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const start = stages.find(stage => stage.id === source.droppableId);
    const finish = stages.find(stage => stage.id === destination.droppableId);

    if (!start || !finish) return;

    if (start === finish) {
      const newDeals = Array.from(start.deals);
      const [movedDeal] = newDeals.splice(source.index, 1);
      newDeals.splice(destination.index, 0, movedDeal);

      const newStage = {
        ...start,
        deals: newDeals,
      };

      setStages(stages.map(stage => stage.id === newStage.id ? newStage : stage));
    } else {
      const startDeals = Array.from(start.deals);
      const [movedDeal] = startDeals.splice(source.index, 1);
      const newStart = {
        ...start,
        deals: startDeals,
        count: startDeals.length,
        value: startDeals.reduce((sum, deal) => sum + deal.value, 0)
      };

      const finishDeals = Array.from(finish.deals);
      finishDeals.splice(destination.index, 0, movedDeal);
      const newFinish = {
        ...finish,
        deals: finishDeals,
        count: finishDeals.length,
        value: finishDeals.reduce((sum, deal) => sum + deal.value, 0)
      };

      setStages(stages.map(stage => {
        if (stage.id === newStart.id) return newStart;
        if (stage.id === newFinish.id) return newFinish;
        return stage;
      }));
    }
  };

  const totalPipelineValue = stages.reduce((sum, stage) => sum + stage.value, 0);
  const totalDeals = stages.reduce((sum, stage) => sum + stage.count, 0);

  return (
    <div className="space-y-6">
      {/* Pipeline Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Pipeline</p>
                <p className="text-2xl font-bold">${totalPipelineValue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Deals</p>
                <p className="text-2xl font-bold">{totalDeals}</p>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Deal Size</p>
                <p className="text-2xl font-bold">${Math.round(totalPipelineValue / totalDeals).toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[600px]">
          {stages.map((stage) => (
            <Card key={stage.id} className="flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-medium">{stage.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className={stage.color}>
                        {stage.count} deals
                      </Badge>
                      <span className="text-sm font-medium">${stage.value.toLocaleString()}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>

              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <CardContent
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={`flex-1 space-y-3 transition-colors ${
                      snapshot.isDraggingOver ? 'bg-accent/50' : ''
                    }`}
                  >
                    {stage.deals.map((deal, index) => (
                      <Draggable key={deal.id} draggableId={deal.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`p-4 bg-background border rounded-lg shadow-sm hover:shadow-md transition-all cursor-grab ${
                              snapshot.isDragging ? 'shadow-lg rotate-3' : ''
                            }`}
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between">
                                <h4 className="font-medium text-sm line-clamp-2">{deal.title}</h4>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-6 w-6">
                                      <MoreHorizontal className="h-3 w-3" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem>View Details</DropdownMenuItem>
                                    <DropdownMenuItem>Edit Deal</DropdownMenuItem>
                                    <DropdownMenuItem>Log Activity</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-lg font-bold">${deal.value.toLocaleString()}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {deal.probability}%
                                  </Badge>
                                </div>

                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Avatar className="h-5 w-5">
                                    <AvatarImage src={deal.contact.avatar} />
                                    <AvatarFallback className="text-[10px]">
                                      {deal.contact.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="truncate">{deal.contact.name}</span>
                                </div>

                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Building2 className="h-3 w-3" />
                                  <span className="truncate">{deal.contact.company}</span>
                                </div>

                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  <span>Close: {deal.expectedCloseDate}</span>
                                </div>

                                <div className="text-xs text-muted-foreground">
                                  {deal.daysInStage} days in stage
                                </div>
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
    </div>
  );
};

export default EnhancedPipeline;