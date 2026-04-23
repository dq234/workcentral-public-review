
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Move, Save } from 'lucide-react';
import { AssessmentQuestion } from '@/types/lms-enhanced';

interface QuestionFormData {
  question_text: string;
  question_type: AssessmentQuestion['question_type'];
  options?: string[];
  correct_answer?: any;
  points: number;
  explanation?: string;
}

const AssessmentBuilder: React.FC = () => {
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [assessmentDescription, setAssessmentDescription] = useState('');
  const [timeLimit, setTimeLimit] = useState<number>(60);
  const [passingScore, setPassingScore] = useState<number>(70);
  const [questions, setQuestions] = useState<QuestionFormData[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionFormData>({
    question_text: '',
    question_type: 'multiple_choice',
    options: ['', '', '', ''],
    points: 1,
    explanation: ''
  });

  const questionTypes = [
    { value: 'multiple_choice', label: 'Multiple Choice' },
    { value: 'true_false', label: 'True/False' },
    { value: 'short_answer', label: 'Short Answer' },
    { value: 'essay', label: 'Essay' },
    { value: 'code', label: 'Code' },
    { value: 'file_upload', label: 'File Upload' }
  ];

  const addQuestion = () => {
    if (currentQuestion.question_text.trim()) {
      setQuestions([...questions, { ...currentQuestion }]);
      setCurrentQuestion({
        question_text: '',
        question_type: 'multiple_choice',
        options: ['', '', '', ''],
        points: 1,
        explanation: ''
      });
    }
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...(currentQuestion.options || [])];
    newOptions[index] = value;
    setCurrentQuestion({ ...currentQuestion, options: newOptions });
  };

  const renderQuestionForm = () => {
    switch (currentQuestion.question_type) {
      case 'multiple_choice':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Options</Label>
              {(currentQuestion.options || []).map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentQuestion({
                      ...currentQuestion,
                      correct_answer: index
                    })}
                    className={currentQuestion.correct_answer === index ? 'bg-green-100' : ''}
                  >
                    {currentQuestion.correct_answer === index ? '✓' : 'Set Correct'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );
        
      case 'true_false':
        return (
          <div className="space-y-2">
            <Label>Correct Answer</Label>
            <Select onValueChange={(value) => setCurrentQuestion({
              ...currentQuestion,
              correct_answer: value === 'true'
            })}>
              <SelectTrigger>
                <SelectValue placeholder="Select correct answer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">True</SelectItem>
                <SelectItem value="false">False</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );
        
      case 'short_answer':
        return (
          <div className="space-y-2">
            <Label>Sample Answer (for grading reference)</Label>
            <Textarea
              placeholder="Enter expected answer or keywords"
              value={currentQuestion.correct_answer || ''}
              onChange={(e) => setCurrentQuestion({
                ...currentQuestion,
                correct_answer: e.target.value
              })}
            />
          </div>
        );
        
      default:
        return (
          <div className="text-muted-foreground">
            Question type configuration will be available soon.
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Assessment Builder</h2>
        <p className="text-muted-foreground">
          Create quizzes and assignments for your courses
        </p>
      </div>

      {/* Assessment Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Assessment Title</Label>
              <Input
                id="title"
                value={assessmentTitle}
                onChange={(e) => setAssessmentTitle(e.target.value)}
                placeholder="Enter assessment title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
              <Input
                id="timeLimit"
                type="number"
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={assessmentDescription}
              onChange={(e) => setAssessmentDescription(e.target.value)}
              placeholder="Enter assessment description"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="passingScore">Passing Score (%)</Label>
            <Input
              id="passingScore"
              type="number"
              min="0"
              max="100"
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Question Builder */}
      <Card>
        <CardHeader>
          <CardTitle>Add Question</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Question Type</Label>
              <Select
                value={currentQuestion.question_type}
                onValueChange={(value: AssessmentQuestion['question_type']) =>
                  setCurrentQuestion({ ...currentQuestion, question_type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {questionTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="points">Points</Label>
              <Input
                id="points"
                type="number"
                min="1"
                value={currentQuestion.points}
                onChange={(e) => setCurrentQuestion({
                  ...currentQuestion,
                  points: Number(e.target.value)
                })}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="questionText">Question Text</Label>
            <Textarea
              id="questionText"
              value={currentQuestion.question_text}
              onChange={(e) => setCurrentQuestion({
                ...currentQuestion,
                question_text: e.target.value
              })}
              placeholder="Enter your question"
            />
          </div>
          
          {renderQuestionForm()}
          
          <div className="space-y-2">
            <Label htmlFor="explanation">Explanation (optional)</Label>
            <Textarea
              id="explanation"
              value={currentQuestion.explanation}
              onChange={(e) => setCurrentQuestion({
                ...currentQuestion,
                explanation: e.target.value
              })}
              placeholder="Explain the correct answer"
            />
          </div>
          
          <Button onClick={addQuestion} disabled={!currentQuestion.question_text.trim()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </CardContent>
      </Card>

      {/* Questions List */}
      {questions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Questions ({questions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {questions.map((question, index) => (
                <div key={index} className="flex items-start justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">
                        {questionTypes.find(t => t.value === question.question_type)?.label}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {question.points} point{question.points !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="font-medium">{question.question_text}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm">
                      <Move className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeQuestion(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Assessment */}
      <div className="flex gap-3">
        <Button size="lg">
          <Save className="h-4 w-4 mr-2" />
          Save Assessment
        </Button>
        <Button variant="outline" size="lg">
          Preview
        </Button>
      </div>
    </div>
  );
};

export default AssessmentBuilder;
