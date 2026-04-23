import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Loader2, Clock, ArrowLeft, ArrowRight, CheckCircle2, XCircle, Trophy, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[] | null;
  question_type: string | null;
  points: number | null;
  position: number | null;
}

interface Assessment {
  id: string;
  title: string;
  description: string | null;
  course_id: string | null;
  lesson_id: string | null;
  time_limit_minutes: number | null;
  passing_score: number | null;
  max_attempts: number | null;
  shuffle_questions: boolean | null;
  show_answers_after: boolean | null;
}

interface GradeResult {
  attemptId: string;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  status: string;
  passingScore: number;
  timeTakenSeconds: number;
  totalQuestions: number;
  gradedAnswers?: Record<string, {
    userAnswer: string | string[];
    isCorrect: boolean;
    points: number;
    maxPoints: number;
  }>;
  questions?: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: string;
    points: number;
  }>;
}

const AssessmentPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const [searchParams] = useSearchParams();
  const enrollmentId = searchParams.get('enrollment');
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [startedAt] = useState(new Date().toISOString());
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);

  // Fetch assessment details
  const { data: assessment, isLoading: assessmentLoading, error: assessmentError } = useQuery({
    queryKey: ['assessment', assessmentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('learn_assessments')
        .select('*')
        .eq('id', assessmentId)
        .single();
      
      if (error) throw error;
      return data as Assessment;
    },
    enabled: !!assessmentId && !!user
  });

  // Fetch questions (without correct answers)
  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ['assessment-questions', assessmentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('learn_assessment_questions')
        .select('id, question, options, question_type, points, position')
        .eq('assessment_id', assessmentId)
        .order('position', { ascending: true });
      
      if (error) throw error;
      
      // Shuffle if required
      let sortedQuestions = data as AssessmentQuestion[];
      if (assessment?.shuffle_questions) {
        sortedQuestions = [...sortedQuestions].sort(() => Math.random() - 0.5);
      }
      
      return sortedQuestions;
    },
    enabled: !!assessmentId && !!assessment && !!user
  });

  // Check previous attempts
  const { data: previousAttempts } = useQuery({
    queryKey: ['assessment-attempts', assessmentId, user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('learn_assessment_attempts')
        .select('id, score, max_score, percentage, status, submitted_at')
        .eq('assessment_id', assessmentId)
        .eq('user_id', user!.id)
        .order('submitted_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!assessmentId && !!user
  });

  // Timer effect
  useEffect(() => {
    if (assessment?.time_limit_minutes && !result) {
      setTimeRemaining(assessment.time_limit_minutes * 60);

      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            if (prev === 1) {
              handleSubmit();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [assessment?.time_limit_minutes, result]);

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('learn-grade-assessment', {
        body: {
          assessmentId,
          enrollmentId,
          answers,
          startedAt
        }
      });

      if (error) throw error;
      return data as GradeResult;
    },
    onSuccess: (data) => {
      setResult(data);
      if (data.passed) {
        toast.success('Congratulations! You passed the assessment!');
      } else {
        toast.info(`You scored ${data.percentage}%. The passing score is ${data.passingScore}%.`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit assessment');
    }
  });

  const handleSubmit = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    submitMutation.mutate();
  };

  const handleAnswerChange = (questionId: string, value: string | string[]) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleMultiSelectChange = (questionId: string, option: string, checked: boolean) => {
    setAnswers(prev => {
      const current = (prev[questionId] as string[]) || [];
      if (checked) {
        return { ...prev, [questionId]: [...current, option] };
      } else {
        return { ...prev, [questionId]: current.filter(o => o !== option) };
      }
    });
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Loading state
  if (authLoading || assessmentLoading || questionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Error state
  if (assessmentError || !assessment) {
    return (
      <div className="container max-w-3xl mx-auto py-12 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-semibold mb-2">Assessment Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The assessment you're looking for doesn't exist or you don't have access to it.
            </p>
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Max attempts reached
  const attemptsUsed = previousAttempts?.length || 0;
  const maxAttemptsReached = assessment.max_attempts && attemptsUsed >= assessment.max_attempts;

  if (maxAttemptsReached && !result) {
    const bestAttempt = previousAttempts?.reduce((best, attempt) => 
      (attempt.percentage || 0) > (best?.percentage || 0) ? attempt : best
    , previousAttempts[0]);

    return (
      <div className="container max-w-3xl mx-auto py-12 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Maximum Attempts Reached</h2>
            <p className="text-muted-foreground mb-4">
              You've used all {assessment.max_attempts} attempts for this assessment.
            </p>
            {bestAttempt && (
              <div className="mb-6">
                <Badge variant={bestAttempt.status === 'passed' ? 'default' : 'secondary'} className="text-lg px-4 py-1">
                  Best Score: {bestAttempt.percentage}%
                </Badge>
              </div>
            )}
            <Button onClick={() => navigate(-1)}>Return to Course</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Result screen
  if (result) {
    return (
      <div className="container max-w-3xl mx-auto py-12 px-4">
        <Card>
          <CardHeader className="text-center">
            {result.passed ? (
              <Trophy className="h-16 w-16 mx-auto text-amber-500 mb-4" />
            ) : (
              <XCircle className="h-16 w-16 mx-auto text-destructive mb-4" />
            )}
            <CardTitle className="text-2xl">
              {result.passed ? 'Congratulations!' : 'Assessment Complete'}
            </CardTitle>
            <CardDescription>
              {result.passed 
                ? 'You passed the assessment!' 
                : `You need ${result.passingScore}% to pass. Keep learning and try again!`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-3xl font-bold text-primary">{result.percentage}%</div>
                <div className="text-sm text-muted-foreground">Your Score</div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-3xl font-bold">{result.score}/{result.maxScore}</div>
                <div className="text-sm text-muted-foreground">Points</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Time Taken</span>
                <span>{Math.floor(result.timeTakenSeconds / 60)}m {result.timeTakenSeconds % 60}s</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Questions</span>
                <span>{result.totalQuestions}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Status</span>
                <Badge variant={result.passed ? 'default' : 'destructive'}>
                  {result.passed ? 'PASSED' : 'FAILED'}
                </Badge>
              </div>
            </div>

            {/* Show answers review if enabled */}
            {result.gradedAnswers && result.questions && (
              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold">Answer Review</h3>
                {result.questions.map((q, idx) => {
                  const graded = result.gradedAnswers![q.id];
                  return (
                    <div key={q.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex items-start gap-2">
                        {graded.isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{idx + 1}. {q.question}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Your answer: {Array.isArray(graded.userAnswer) 
                              ? graded.userAnswer.join(', ') 
                              : graded.userAnswer || 'No answer'}
                          </p>
                          {!graded.isCorrect && (
                            <p className="text-sm text-green-600 mt-1">
                              Correct: {Array.isArray(q.correctAnswer) 
                                ? q.correctAnswer.join(', ') 
                                : q.correctAnswer}
                            </p>
                          )}
                        </div>
                        <Badge variant="outline">{graded.points}/{graded.maxPoints}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Course
            </Button>
            {!maxAttemptsReached && !result.passed && (
              <Button onClick={() => {
                setResult(null);
                setAnswers({});
                setCurrentQuestionIndex(0);
                setIsSubmitting(false);
              }}>
                Try Again
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Quiz UI
  if (!questions || questions.length === 0) {
    return (
      <div className="container max-w-3xl mx-auto py-12 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Questions Available</h2>
            <p className="text-muted-foreground mb-6">
              This assessment doesn't have any questions yet.
            </p>
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div className="container max-w-3xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">{assessment.title}</h1>
            {assessment.description && (
              <p className="text-muted-foreground mt-1">{assessment.description}</p>
            )}
          </div>
          {timeRemaining !== null && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              timeRemaining < 60 ? 'bg-red-100 text-red-700' : 'bg-muted'
            }`}>
              <Clock className="h-5 w-5" />
              <span className="font-mono text-lg font-semibold">
                {formatTime(timeRemaining)}
              </span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span>{answeredCount} answered</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Question Card */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">
              {currentQuestionIndex + 1}. {currentQuestion.question}
            </CardTitle>
            <Badge variant="outline">{currentQuestion.points || 1} pts</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {currentQuestion.question_type === 'multiple_select' ? (
            <div className="space-y-3">
              {(currentQuestion.options || []).map((option, idx) => (
                <div key={idx} className="flex items-center space-x-3">
                  <Checkbox
                    id={`option-${idx}`}
                    checked={((answers[currentQuestion.id] as string[]) || []).includes(option)}
                    onCheckedChange={(checked) => 
                      handleMultiSelectChange(currentQuestion.id, option, checked as boolean)
                    }
                  />
                  <Label htmlFor={`option-${idx}`} className="cursor-pointer flex-1">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          ) : (
            <RadioGroup
              value={answers[currentQuestion.id] as string || ''}
              onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
              className="space-y-3"
            >
              {(currentQuestion.options || []).map((option, idx) => (
                <div key={idx} className="flex items-center space-x-3">
                  <RadioGroupItem value={option} id={`option-${idx}`} />
                  <Label htmlFor={`option-${idx}`} className="cursor-pointer flex-1">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
          disabled={currentQuestionIndex === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <div className="flex gap-2">
          {questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQuestionIndex(idx)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                idx === currentQuestionIndex
                  ? 'bg-primary text-primary-foreground'
                  : answers[questions[idx].id]
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted hover:bg-muted/80'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex < questions.length - 1 ? (
          <Button
            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
          >
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || submitMutation.isPending}
            className="min-w-[120px]"
          >
            {isSubmitting || submitMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Submit
              </>
            )}
          </Button>
        )}
      </div>

      {/* Quick submit button if all answered */}
      {answeredCount === questions.length && currentQuestionIndex < questions.length - 1 && (
        <div className="mt-6 text-center">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || submitMutation.isPending}
            size="lg"
          >
            {isSubmitting || submitMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Submit All Answers
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default AssessmentPage;