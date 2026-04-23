import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PipelineCandidate, PipelineStageConfig } from '@/hooks/recruitment/usePipelineCandidates';
import PipelineCandidateCard from './PipelineCandidateCard';
import { cn } from '@/lib/utils';

interface PipelineColumnProps {
  stage: PipelineStageConfig;
  candidates: PipelineCandidate[];
  onScheduleInterview?: (candidate: PipelineCandidate) => void;
  onViewDetails?: (candidate: PipelineCandidate) => void;
  onAddNote?: (candidate: PipelineCandidate) => void;
}

const PipelineColumn: React.FC<PipelineColumnProps> = ({
  stage,
  candidates,
  onScheduleInterview,
  onViewDetails,
  onAddNote
}) => {
  return (
    <Card className="flex flex-col min-w-[300px] max-w-[300px] h-full">
      <CardHeader className={cn('py-3 px-4', stage.bgColor, stage.borderColor, 'border-b')}>
        <div className="flex items-center justify-between">
          <CardTitle className={cn('text-sm font-semibold', stage.color)}>
            {stage.title}
          </CardTitle>
          <Badge 
            variant="secondary" 
            className={cn('font-medium', stage.bgColor, stage.color)}
          >
            {candidates.length}
          </Badge>
        </div>
      </CardHeader>
      
      <Droppable droppableId={stage.id}>
        {(provided, snapshot) => (
          <CardContent 
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              'flex-1 p-2 overflow-hidden transition-colors',
              snapshot.isDraggingOver && 'bg-accent/50'
            )}
          >
            <ScrollArea className="h-[calc(100vh-280px)]">
              <div className="pr-2">
                {candidates.length === 0 ? (
                  <div className="flex items-center justify-center h-24 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                    No candidates
                  </div>
                ) : (
                  candidates.map((candidate, index) => (
                    <PipelineCandidateCard
                      key={candidate.id}
                      candidate={candidate}
                      index={index}
                      onScheduleInterview={onScheduleInterview}
                      onViewDetails={onViewDetails}
                      onAddNote={onAddNote}
                    />
                  ))
                )}
                {provided.placeholder}
              </div>
            </ScrollArea>
          </CardContent>
        )}
      </Droppable>
    </Card>
  );
};

export default PipelineColumn;
