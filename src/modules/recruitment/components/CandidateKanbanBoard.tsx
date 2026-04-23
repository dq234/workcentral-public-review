
import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { EnhancedCandidate, PipelineStage, toEnhancedCandidate } from '../types/enhanced';

const CandidateKanbanBoard: React.FC = () => {
  const [candidates, setCandidates] = useState<EnhancedCandidate[]>([]);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidatesAndStages();
  }, []);

  const fetchCandidatesAndStages = async () => {
    try {
      setLoading(true);
      
      // Fetch candidates
      const { data: candidatesData, error: candidatesError } = await supabase
        .from('candidates')
        .select('*')
        .order('created_at', { ascending: false });

      if (candidatesError) throw candidatesError;

      // Convert database candidates to enhanced candidates
      const enhancedCandidates = candidatesData?.map(toEnhancedCandidate) || [];
      setCandidates(enhancedCandidates);

      // Fetch pipeline stages - use candidate_pipeline_stages table
      const { data: stagesData, error: stagesError } = await supabase
        .from('candidate_pipeline_stages')
        .select('*')
        .order('order_index', { ascending: true });

      if (stagesError) {
        console.warn('Pipeline stages not found, using default stages');
        // Use default stages if table doesn't exist
        const defaultStages: PipelineStage[] = [
          { id: 'sourced', name: 'Sourced', order_index: 0, color: '#3B82F6', workspace_id: '', created_at: '', updated_at: '' },
          { id: 'screening', name: 'Screening', order_index: 1, color: '#F59E0B', workspace_id: '', created_at: '', updated_at: '' },
          { id: 'interview', name: 'Interview', order_index: 2, color: '#8B5CF6', workspace_id: '', created_at: '', updated_at: '' },
          { id: 'offer', name: 'Offer', order_index: 3, color: '#10B981', workspace_id: '', created_at: '', updated_at: '' },
          { id: 'hired', name: 'Hired', order_index: 4, color: '#059669', workspace_id: '', created_at: '', updated_at: '' }
        ];
        setStages(defaultStages);
      } else {
        setStages(stagesData || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load candidate data');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    
    if (source.droppableId === destination.droppableId) return;

    const candidateId = draggableId;
    const newStage = destination.droppableId;
    const oldStage = source.droppableId;

    try {
      // Update candidate stage in database
      const { error } = await supabase
        .from('candidates')
        .update({ current_stage: newStage })
        .eq('id', candidateId);

      if (error) throw error;

      // Record stage movement
      await supabase
        .from('candidate_stage_movements')
        .insert({
          candidate_id: candidateId,
          from_stage: oldStage,
          to_stage: newStage,
          notes: `Moved from ${oldStage} to ${newStage}`,
          automation_triggered: false
        });

      // Update local state
      setCandidates(prev => 
        prev.map(candidate => 
          candidate.id === candidateId 
            ? { ...candidate, current_stage: newStage }
            : candidate
        )
      );

      toast.success('Candidate moved successfully');
    } catch (error) {
      console.error('Error updating candidate stage:', error);
      toast.error('Failed to move candidate');
    }
  };

  const getCandidatesByStage = (stageId: string) => {
    return candidates.filter(candidate => candidate.current_stage === stageId);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Candidate Pipeline</h2>
      
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <div key={stage.id} className="min-w-[300px] flex-shrink-0">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between">
                    <span>{stage.name}</span>
                    <Badge variant="secondary">
                      {getCandidatesByStage(stage.id).length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Droppable droppableId={stage.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[200px] space-y-2 ${
                          snapshot.isDraggingOver ? 'bg-blue-50' : ''
                        }`}
                      >
                        {getCandidatesByStage(stage.id).map((candidate, index) => (
                          <Draggable
                            key={candidate.id}
                            draggableId={candidate.id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`cursor-move ${
                                  snapshot.isDragging ? 'shadow-lg' : ''
                                }`}
                              >
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Avatar className="w-8 h-8">
                                      <AvatarImage src={candidate.photo_url} />
                                      <AvatarFallback>
                                        {candidate.first_name?.[0]}{candidate.last_name?.[0]}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="font-medium text-sm">
                                        {candidate.first_name} {candidate.last_name}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {candidate.email}
                                      </p>
                                    </div>
                                  </div>
                                  
                                  {candidate.skills && candidate.skills.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mb-2">
                                      {candidate.skills.slice(0, 3).map((skill, idx) => (
                                        <Badge key={idx} variant="outline" className="text-xs">
                                          {skill}
                                        </Badge>
                                      ))}
                                      {candidate.skills.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                          +{candidate.skills.length - 3}
                                        </Badge>
                                      )}
                                    </div>
                                  )}
                                  
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs text-muted-foreground">
                                      {candidate.experience_years || 0} years exp
                                    </span>
                                    <Button variant="ghost" size="sm">
                                      View
                                    </Button>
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
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

export default CandidateKanbanBoard;
