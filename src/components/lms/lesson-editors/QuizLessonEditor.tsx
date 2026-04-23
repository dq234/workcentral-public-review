
import React, { useState } from 'react';
import { 
  Card,
  CardContent, 
  CardFooter 
} from '@/components/ui/card';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Plus, 
  X, 
  Check, 
  Edit, 
  Trash2, 
  MoveUp, 
  MoveDown,
  FileQuestion
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Types for quiz questions
interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOption: string;
  explanation?: string;
}

interface QuizLessonEditorProps {
  initialData?: {
    questions?: QuizQuestion[];
    passingScore?: number;
  };
  onChange: (data: any) => void;
}

const QuizLessonEditor: React.FC<QuizLessonEditorProps> = ({ initialData, onChange }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>(
    initialData?.questions || []
  );
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [passingScore, setPassingScore] = useState<number>(
    initialData?.passingScore || 70
  );
  
  // Create a new question form
  const questionForm = useForm<QuizQuestion>({
    defaultValues: {
      id: '',
      question: '',
      options: [
        { id: '1', text: '' },
        { id: '2', text: '' },
      ],
      correctOption: '',
      explanation: '',
    },
  });
  
  // Initialize or reset the question form
  const initQuestionForm = (question?: QuizQuestion) => {
    if (question) {
      questionForm.reset({
        id: question.id,
        question: question.question,
        options: question.options,
        correctOption: question.correctOption,
        explanation: question.explanation,
      });
      setEditingQuestionId(question.id);
    } else {
      questionForm.reset({
        id: Date.now().toString(),
        question: '',
        options: [
          { id: '1', text: '' },
          { id: '2', text: '' },
        ],
        correctOption: '',
        explanation: '',
      });
      setEditingQuestionId(null);
    }
  };
  
  // Add a new option to the question
  const addOption = () => {
    const options = questionForm.getValues('options');
    const newOptionId = (options.length + 1).toString();
    
    questionForm.setValue('options', [
      ...options,
      { id: newOptionId, text: '' },
    ]);
  };
  
  // Remove an option from the question
  const removeOption = (optionId: string) => {
    const options = questionForm.getValues('options');
    
    if (options.length <= 2) {
      return; // Keep at least 2 options
    }
    
    const filteredOptions = options.filter(opt => opt.id !== optionId);
    questionForm.setValue('options', filteredOptions);
    
    // If removed option was the correct one, reset correctOption
    if (questionForm.getValues('correctOption') === optionId) {
      questionForm.setValue('correctOption', '');
    }
  };
  
  // Save question to the list
  const saveQuestion = (data: QuizQuestion) => {
    // Validate that a correct option is selected
    if (!data.correctOption) {
      questionForm.setError('correctOption', { 
        type: 'manual', 
        message: 'Please select a correct answer' 
      });
      return;
    }
    
    if (editingQuestionId) {
      // Update existing question
      setQuestions(questions.map(q => 
        q.id === editingQuestionId ? data : q
      ));
    } else {
      // Add new question
      setQuestions([...questions, data]);
    }
    
    // Reset form and update parent
    questionForm.reset();
    setEditingQuestionId(null);
    updateParent();
  };
  
  // Edit an existing question
  const editQuestion = (questionId: string) => {
    const question = questions.find(q => q.id === questionId);
    if (question) {
      initQuestionForm(question);
    }
  };
  
  // Delete a question
  const deleteQuestion = (questionId: string) => {
    setQuestions(questions.filter(q => q.id !== questionId));
    if (editingQuestionId === questionId) {
      setEditingQuestionId(null);
      questionForm.reset();
    }
    updateParent();
  };
  
  // Move question position
  const moveQuestion = (questionId: string, direction: 'up' | 'down') => {
    const index = questions.findIndex(q => q.id === questionId);
    if (
      (direction === 'up' && index === 0) || 
      (direction === 'down' && index === questions.length - 1)
    ) {
      return; // Already at the edge
    }
    
    const newQuestions = [...questions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap positions
    [newQuestions[index], newQuestions[targetIndex]] = 
      [newQuestions[targetIndex], newQuestions[index]];
    
    setQuestions(newQuestions);
    updateParent();
  };
  
  // Update passing score
  const handlePassingScoreChange = (value: number) => {
    const score = Math.max(0, Math.min(100, value));
    setPassingScore(score);
    updateParent();
  };
  
  // Update parent component with quiz data
  const updateParent = () => {
    onChange({
      questions,
      passingScore,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Quiz Questions</h3>
        <div className="flex items-center space-x-2">
          <label className="text-sm mr-2">Passing Score:</label>
          <Input
            type="number"
            min="0"
            max="100"
            className="w-20"
            value={passingScore}
            onChange={(e) => handlePassingScoreChange(parseInt(e.target.value) || 0)}
          />
          <span className="text-sm">%</span>
        </div>
      </div>
      
      {/* Question list */}
      {questions.length > 0 ? (
        <div className="space-y-4">
          {questions.map((question, index) => (
            <Card key={question.id} className="relative">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="font-medium mr-2">Question {index + 1}:</span>
                      <span>{question.question}</span>
                    </div>
                    <div className="ml-6 space-y-1">
                      {question.options.map(option => (
                        <div 
                          key={option.id} 
                          className={`flex items-center ${
                            option.id === question.correctOption 
                              ? 'text-green-600 font-medium' 
                              : ''
                          }`}
                        >
                          {option.id === question.correctOption && (
                            <Check className="h-4 w-4 mr-1 text-green-600" />
                          )}
                          <span>{option.text}</span>
                        </div>
                      ))}
                    </div>
                    {question.explanation && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <span className="font-medium">Explanation:</span> {question.explanation}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col space-y-1">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => editQuestion(question.id)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => deleteQuestion(question.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => moveQuestion(question.id, 'up')}
                      disabled={index === 0}
                    >
                      <MoveUp className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => moveQuestion(question.id, 'down')}
                      disabled={index === questions.length - 1}
                    >
                      <MoveDown className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border rounded-md bg-muted/30">
          <FileQuestion className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">No questions added yet</p>
          <Button 
            className="mt-4" 
            onClick={() => initQuestionForm()}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add First Question
          </Button>
        </div>
      )}
      
      {/* Question form */}
      {(editingQuestionId || questionForm.formState.isDirty) && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">
              {editingQuestionId ? 'Edit Question' : 'Add New Question'}
            </h3>
            <Form {...questionForm}>
              <form onSubmit={questionForm.handleSubmit(saveQuestion)} className="space-y-4">
                <FormField
                  control={questionForm.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Question</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter the question..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div>
                  <FormLabel>Options</FormLabel>
                  <div className="space-y-2 mt-2">
                    {questionForm.watch('options').map((option, index) => (
                      <div key={option.id} className="flex items-center gap-2">
                        <FormField
                          control={questionForm.control}
                          name="correctOption"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <RadioGroupItem
                                  value={option.id}
                                  checked={field.value === option.id}
                                  onChange={() => field.onChange(option.id)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={questionForm.control}
                          name={`options.${index}.text`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Input placeholder={`Option ${index + 1}`} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeOption(option.id)}
                          disabled={questionForm.watch('options').length <= 2}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  {questionForm.formState.errors.correctOption && (
                    <p className="text-sm font-medium text-destructive mt-2">
                      {questionForm.formState.errors.correctOption.message}
                    </p>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={addOption}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Option
                  </Button>
                </div>
                
                <FormField
                  control={questionForm.control}
                  name="explanation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Explanation (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Explain why the correct answer is right..." 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        This will be shown after the student answers the question
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      questionForm.reset();
                      setEditingQuestionId(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingQuestionId ? 'Update Question' : 'Add Question'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
      
      {/* Add question button */}
      {!editingQuestionId && !questionForm.formState.isDirty && (
        <div className="flex justify-center">
          <Button onClick={() => initQuestionForm()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </div>
      )}
    </div>
  );
};

export default QuizLessonEditor;
