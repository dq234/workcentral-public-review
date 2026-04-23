import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, GripVertical, Save, Eye, Send } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Question {
  id: string;
  title: string;
  description: string;
  type: 'multiple_choice' | 'single_choice' | 'text' | 'textarea' | 'rating' | 'scale' | 'yes_no' | 'date' | 'email' | 'number';
  options?: string[];
  isRequired: boolean;
  orderIndex: number;
}

interface Survey {
  id?: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  questions: Question[];
}

const SurveyBuilder: React.FC = () => {
  const { user } = useAuth();
  const [survey, setSurvey] = useState<Survey>({
    title: '',
    description: '',
    status: 'draft',
    questions: []
  });
  const [isLoading, setIsLoading] = useState(false);

  const questionTypes = [
    { value: 'text', label: 'Text Input' },
    { value: 'textarea', label: 'Long Text' },
    { value: 'single_choice', label: 'Single Choice' },
    { value: 'multiple_choice', label: 'Multiple Choice' },
    { value: 'rating', label: 'Rating (1-5)' },
    { value: 'scale', label: 'Scale (1-10)' },
    { value: 'yes_no', label: 'Yes/No' },
    { value: 'email', label: 'Email' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' }
  ];

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q_${Date.now()}`,
      title: '',
      description: '',
      type: 'text',
      options: [],
      isRequired: false,
      orderIndex: survey.questions.length
    };
    setSurvey(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.map(q => 
        q.id === questionId ? { ...q, ...updates } : q
      )
    }));
  };

  const deleteQuestion = (questionId: string) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId)
    }));
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(survey.questions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order indices
    const updatedQuestions = items.map((item, index) => ({
      ...item,
      orderIndex: index
    }));

    setSurvey(prev => ({
      ...prev,
      questions: updatedQuestions
    }));
  };

  const addOption = (questionId: string) => {
    updateQuestion(questionId, {
      options: [...(survey.questions.find(q => q.id === questionId)?.options || []), '']
    });
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (!question) return;

    const updatedOptions = [...(question.options || [])];
    updatedOptions[optionIndex] = value;
    updateQuestion(questionId, { options: updatedOptions });
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (!question) return;

    const updatedOptions = question.options?.filter((_, index) => index !== optionIndex) || [];
    updateQuestion(questionId, { options: updatedOptions });
  };

  const saveSurvey = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Get user's active workspace
      const { data: profileData } = await supabase
        .from('profiles')
        .select('active_workspace')
        .eq('id', user.id)
        .single();

      if (!profileData?.active_workspace) {
        toast.error('No active workspace found');
        return;
      }

      const surveyData = {
        title: survey.title,
        description: survey.description,
        workspace_id: profileData.active_workspace,
        created_by: user.id,
        status: survey.status,
        settings: {},
        theme: {}
      };

      let surveyId: string;

      if (survey.id) {
        // Update existing survey
        const { data, error } = await supabase
          .from('surveys')
          .update(surveyData)
          .eq('id', survey.id)
          .select()
          .single();

        if (error) throw error;
        surveyId = data.id;
      } else {
        // Create new survey
        const { data, error } = await supabase
          .from('surveys')
          .insert(surveyData)
          .select()
          .single();

        if (error) throw error;
        surveyId = data.id;
        setSurvey(prev => ({ ...prev, id: surveyId }));
      }

      // Delete existing questions
      await supabase
        .from('survey_questions')
        .delete()
        .eq('survey_id', surveyId);

      // Insert questions
      if (survey.questions.length > 0) {
        const questionsData = survey.questions.map(q => ({
          survey_id: surveyId,
          title: q.title,
          description: q.description,
          question_type: q.type,
          options: q.options,
          is_required: q.isRequired,
          order_index: q.orderIndex
        }));

        const { error: questionsError } = await supabase
          .from('survey_questions')
          .insert(questionsData);

        if (questionsError) throw questionsError;
      }

      toast.success('Survey saved successfully!');
    } catch (error) {
      console.error('Error saving survey:', error);
      toast.error('Failed to save survey');
    } finally {
      setIsLoading(false);
    }
  };

  const publishSurvey = async () => {
    await saveSurvey();
    setSurvey(prev => ({ ...prev, status: 'published' }));
    toast.success('Survey published successfully!');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Survey Builder
          </CardTitle>
          <CardDescription>
            Create and customize surveys for your marketing campaigns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="survey-title">Survey Title</Label>
              <Input
                id="survey-title"
                placeholder="Enter survey title"
                value={survey.title}
                onChange={(e) => setSurvey(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="survey-status">Status</Label>
              <Select value={survey.status} onValueChange={(value: any) => setSurvey(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="survey-description">Description</Label>
            <Textarea
              id="survey-description"
              placeholder="Enter survey description"
              value={survey.description}
              onChange={(e) => setSurvey(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={saveSurvey} disabled={isLoading}>
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button onClick={publishSurvey} disabled={isLoading} variant="default">
              <Send className="h-4 w-4 mr-2" />
              Publish
            </Button>
            <Button variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
          <CardDescription>
            Add and organize your survey questions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="questions">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                  {survey.questions.map((question, index) => (
                    <Draggable key={question.id} draggableId={question.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="border rounded-lg p-4 bg-card"
                        >
                          <div className="flex items-start gap-3">
                            <div {...provided.dragHandleProps}>
                              <GripVertical className="h-5 w-5 text-muted-foreground mt-2" />
                            </div>
                            
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">Q{index + 1}</Badge>
                                <Select
                                  value={question.type}
                                  onValueChange={(value: any) => updateQuestion(question.id, { type: value })}
                                >
                                  <SelectTrigger className="w-48">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {questionTypes.map(type => (
                                      <SelectItem key={type.value} value={type.value}>
                                        {type.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <Input
                                  placeholder="Question title"
                                  value={question.title}
                                  onChange={(e) => updateQuestion(question.id, { title: e.target.value })}
                                />
                              </div>

                              <div>
                                <Textarea
                                  placeholder="Question description (optional)"
                                  value={question.description}
                                  onChange={(e) => updateQuestion(question.id, { description: e.target.value })}
                                />
                              </div>

                              {(question.type === 'single_choice' || question.type === 'multiple_choice') && (
                                <div className="space-y-2">
                                  <Label>Options</Label>
                                  {question.options?.map((option, optionIndex) => (
                                    <div key={optionIndex} className="flex items-center gap-2">
                                      <Input
                                        placeholder={`Option ${optionIndex + 1}`}
                                        value={option}
                                        onChange={(e) => updateOption(question.id, optionIndex, e.target.value)}
                                      />
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeOption(question.id, optionIndex)}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  ))}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addOption(question.id)}
                                  >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Option
                                  </Button>
                                </div>
                              )}

                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id={`required-${question.id}`}
                                  checked={question.isRequired}
                                  onChange={(e) => updateQuestion(question.id, { isRequired: e.target.checked })}
                                />
                                <Label htmlFor={`required-${question.id}`}>Required</Label>
                              </div>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteQuestion(question.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          <div className="mt-4">
            <Button onClick={addQuestion} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SurveyBuilder;