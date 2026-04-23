import React, { useState } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, Search, Filter, X } from 'lucide-react';
import { 
  usePipelineCandidates, 
  PIPELINE_STAGES, 
  PipelineStage,
  PipelineCandidate 
} from '@/hooks/recruitment/usePipelineCandidates';
import PipelineColumn from './PipelineColumn';
import CandidateDetailsSheet from './CandidateDetailsSheet';
import ScheduleInterviewDialog from './ScheduleInterviewDialog';
import AddNoteDialog from './AddNoteDialog';

const PipelineBoard: React.FC = () => {
  const { 
    candidates, 
    isLoading, 
    loadCandidates, 
    updateCandidateStage,
    getCandidatesByStage 
  } = usePipelineCandidates();

  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [selectedCandidate, setSelectedCandidate] = useState<PipelineCandidate | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isInterviewDialogOpen, setIsInterviewDialogOpen] = useState(false);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);

  // Get unique sources for filter
  const sources = [...new Set(candidates.map(c => c.source).filter(Boolean))];

  // Filter candidates
  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = searchQuery === '' || 
      `${candidate.first_name} ${candidate.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.skills?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesSource = sourceFilter === 'all' || candidate.source === sourceFilter;

    return matchesSearch && matchesSource;
  });

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a droppable area
    if (!destination) return;

    // Dropped in same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    // Find the candidate and update their stage
    const candidate = candidates.find(c => c.id === draggableId);
    if (!candidate) return;

    const previousStage = source.droppableId as PipelineStage;
    const newStage = destination.droppableId as PipelineStage;

    updateCandidateStage(draggableId, newStage, previousStage);
  };

  const handleViewDetails = (candidate: PipelineCandidate) => {
    setSelectedCandidate(candidate);
    setIsDetailsOpen(true);
  };

  const handleScheduleInterview = (candidate: PipelineCandidate) => {
    setSelectedCandidate(candidate);
    setIsInterviewDialogOpen(true);
  };

  const handleAddNote = (candidate: PipelineCandidate) => {
    setSelectedCandidate(candidate);
    setIsNoteDialogOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSourceFilter('all');
  };

  const hasActiveFilters = searchQuery !== '' || sourceFilter !== 'all';

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGES.map(stage => (
            <Skeleton key={stage.id} className="min-w-[300px] h-[500px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-1 gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              {sources.map(source => (
                <SelectItem key={source} value={source!}>
                  {source}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="icon" onClick={clearFilters}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <Button variant="outline" size="sm" onClick={loadCandidates}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGES.map(stage => (
            <PipelineColumn
              key={stage.id}
              stage={stage}
              candidates={filteredCandidates.filter(c => c.status === stage.id)}
              onScheduleInterview={handleScheduleInterview}
              onViewDetails={handleViewDetails}
              onAddNote={handleAddNote}
            />
          ))}
        </div>
      </DragDropContext>

      {/* Candidate Details Sheet */}
      <CandidateDetailsSheet
        candidate={selectedCandidate}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />

      {/* Schedule Interview Dialog */}
      <ScheduleInterviewDialog
        candidate={selectedCandidate}
        open={isInterviewDialogOpen}
        onOpenChange={setIsInterviewDialogOpen}
        onSuccess={() => {
          setIsInterviewDialogOpen(false);
          loadCandidates();
        }}
      />

      {/* Add Note Dialog */}
      <AddNoteDialog
        candidate={selectedCandidate}
        open={isNoteDialogOpen}
        onOpenChange={setIsNoteDialogOpen}
        onSuccess={() => {
          setIsNoteDialogOpen(false);
          loadCandidates();
        }}
      />
    </div>
  );
};

export default PipelineBoard;
