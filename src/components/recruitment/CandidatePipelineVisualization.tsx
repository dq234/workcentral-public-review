import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { MoreVertical, User, Mail, Phone, Calendar, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  current_stage: string;
  experience_years: number;
  skills: string[];
  status: string;
  matching_score: number;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

interface PipelineStage {
  id: string;
  name: string;
  color: string;
  candidates: Candidate[];
}

interface CandidatePipelineVisualizationProps {
  projectId: string;
}

export const CandidatePipelineVisualization: React.FC<CandidatePipelineVisualizationProps> = ({ projectId }) => {
  const [stages, setStages] = useState<PipelineStage[]>([
    { id: 'sourced', name: 'Sourced', color: 'bg-blue-500', candidates: [] },
    { id: 'screening', name: 'Screening', color: 'bg-yellow-500', candidates: [] },
    { id: 'interviewing', name: 'Interviewing', color: 'bg-orange-500', candidates: [] },
    { id: 'offer', name: 'Offer Stage', color: 'bg-purple-500', candidates: [] },
    { id: 'hired', name: 'Hired', color: 'bg-green-500', candidates: [] },
    { id: 'rejected', name: 'Not Selected', color: 'bg-red-500', candidates: [] }
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCandidates();
  }, [projectId]);

  const loadCandidates = async () => {
    try {
      // In a real implementation, you would filter by project
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .limit(50);

      if (error) throw error;

      // Distribute candidates across stages based on their status
      const updatedStages = stages.map(stage => ({
        ...stage,
        candidates: (data || []).filter(candidate => 
          candidate.status === stage.id || 
          (stage.id === 'sourced' && !['screening', 'interviewing', 'offer', 'hired', 'rejected'].includes(candidate.status))
        )
      }));

      setStages(updatedStages);
    } catch (error: any) {
      console.error('Error loading candidates:', error);
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const sourceStage = stages.find(stage => stage.id === source.droppableId);
    const destStage = stages.find(stage => stage.id === destination.droppableId);

    if (!sourceStage || !destStage) return;

    const candidate = sourceStage.candidates.find(c => c.id === draggableId);
    if (!candidate) return;

    // Update candidate status in database
    try {
      const { error } = await supabase
        .from('candidates')
        .update({ 
          status: destination.droppableId,
          updated_at: new Date().toISOString()
        })
        .eq('id', draggableId);

      if (error) throw error;

      // Update local state
      const newStages = stages.map(stage => {
        if (stage.id === source.droppableId) {
          return {
            ...stage,
            candidates: stage.candidates.filter(c => c.id !== draggableId)
          };
        }
        if (stage.id === destination.droppableId) {
          const newCandidates = Array.from(stage.candidates);
          newCandidates.splice(destination.index, 0, { ...candidate, status: destination.droppableId });
          return {
            ...stage,
            candidates: newCandidates
          };
        }
        return stage;
      });

      setStages(newStages);
      toast.success(`Candidate moved to ${destStage.name}`);
    } catch (error: any) {
      console.error('Error updating candidate status:', error);
      toast.error('Failed to update candidate status');
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50';
    if (score >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Candidate Pipeline</h2>
          <p className="text-muted-foreground">Drag and drop candidates to update their status</p>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 min-h-screen">
          {stages.map((stage) => (
            <div key={stage.id} className="flex flex-col">
              <div className={`${stage.color} text-white p-3 rounded-t-lg`}>
                <h3 className="font-semibold text-sm">{stage.name}</h3>
                <p className="text-xs opacity-90">{stage.candidates.length} candidates</p>
              </div>

              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={`flex-1 p-2 bg-gray-50 dark:bg-gray-900 ${
                      snapshot.isDraggingOver ? 'bg-gray-100 dark:bg-gray-800' : ''
                    } min-h-[400px] rounded-b-lg`}
                  >
                    <div className="space-y-2">
                      {stage.candidates.map((candidate, index) => (
                        <Draggable key={candidate.id} draggableId={candidate.id} index={index}>
                          {(provided, snapshot) => (
                            <Card
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`cursor-move hover:shadow-md transition-shadow ${
                                snapshot.isDragging ? 'rotate-2 shadow-lg' : ''
                              }`}
                            >
                              <CardContent className="p-3">
                                <div className="space-y-3">
                                  {/* Candidate Header */}
                                  <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-2">
                                      <Avatar className="h-8 w-8">
                                        <AvatarImage src={candidate.avatar_url} />
                                        <AvatarFallback className="text-xs">
                                          {getInitials(candidate.first_name, candidate.last_name)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <p className="font-medium text-sm">
                                          {candidate.first_name} {candidate.last_name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {candidate.current_stage || 'No role specified'}
                                        </p>
                                      </div>
                                    </div>
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                      <MoreVertical className="h-3 w-3" />
                                    </Button>
                                  </div>

                                  {/* Matching Score */}
                                  {candidate.matching_score && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs text-muted-foreground">Match Score</span>
                                      <Badge 
                                        variant="outline" 
                                        className={`text-xs ${getScoreColor(candidate.matching_score)}`}
                                      >
                                        <Star className="h-3 w-3 mr-1" />
                                        {candidate.matching_score}%
                                      </Badge>
                                    </div>
                                  )}

                                  {/* Experience */}
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">Experience</span>
                                    <span className="text-xs">{candidate.experience_years} years</span>
                                  </div>

                                  {/* Skills */}
                                  {candidate.skills && candidate.skills.length > 0 && (
                                    <div>
                                      <span className="text-xs text-muted-foreground block mb-1">Skills</span>
                                      <div className="flex flex-wrap gap-1">
                                        {candidate.skills.slice(0, 3).map((skill, index) => (
                                          <Badge key={index} variant="secondary" className="text-xs px-1 py-0">
                                            {skill}
                                          </Badge>
                                        ))}
                                        {candidate.skills.length > 3 && (
                                          <Badge variant="secondary" className="text-xs px-1 py-0">
                                            +{candidate.skills.length - 3}
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Contact Info */}
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                      <Mail className="h-3 w-3" />
                                      <span className="truncate">{candidate.email}</span>
                                    </div>
                                    {candidate.phone && (
                                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Phone className="h-3 w-3" />
                                        <span>{candidate.phone}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};