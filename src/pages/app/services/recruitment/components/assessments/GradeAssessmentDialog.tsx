import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { RecruitmentAssessment } from '@/hooks/recruitment/useRecruitmentAssessments';

interface GradeAssessmentDialogProps {
  assessment: RecruitmentAssessment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGrade: (assessmentId: string, score: number, feedback: string) => Promise<void>;
}

const GradeAssessmentDialog: React.FC<GradeAssessmentDialogProps> = ({
  assessment,
  open,
  onOpenChange,
  onGrade
}) => {
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (assessment) {
      setScore(assessment.score || Math.round(assessment.max_score * 0.7));
      setFeedback(assessment.feedback || '');
    }
  }, [assessment]);

  const handleSubmit = async () => {
    if (!assessment) return;

    setIsSubmitting(true);
    try {
      await onGrade(assessment.id, score, feedback);
      onOpenChange(false);
    } catch (err) {
      console.error('Error grading assessment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!assessment) return null;

  const scorePercentage = Math.round((score / assessment.max_score) * 100);
  const passed = scorePercentage >= 70;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Grade Assessment</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6 py-4 pr-4">
            {/* Assessment Info */}
            <div className="space-y-2">
              <h3 className="font-semibold">{assessment.title}</h3>
              {assessment.candidate && (
                <p className="text-sm text-muted-foreground">
                  Candidate: {assessment.candidate.first_name} {assessment.candidate.last_name}
                </p>
              )}
              {assessment.job && (
                <p className="text-sm text-muted-foreground">
                  Position: {assessment.job.title}
                </p>
              )}
            </div>

            <Separator />

            {/* Questions & Answers */}
            {assessment.questions.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium">Questions & Responses</h4>
                {assessment.questions.map((question, index) => {
                  const answer = assessment.candidate_answers?.[question.id];
                  const isCorrect = question.correctAnswer && answer === question.correctAnswer;
                  
                  return (
                    <div key={question.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-2">
                          <span className="font-medium text-sm text-muted-foreground">
                            Q{index + 1}.
                          </span>
                          <p className="text-sm">{question.question}</p>
                        </div>
                        <Badge variant="outline">{question.points} pts</Badge>
                      </div>
                      
                      {answer ? (
                        <div className="ml-6 p-3 bg-muted rounded-md">
                          <div className="flex items-start gap-2">
                            {question.correctAnswer ? (
                              isCorrect ? (
                                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                              )
                            ) : (
                              <HelpCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                            )}
                            <div className="text-sm">
                              <p className="font-medium">Answer:</p>
                              <p className="whitespace-pre-wrap">{String(answer)}</p>
                            </div>
                          </div>
                          {question.correctAnswer && !isCorrect && (
                            <p className="text-sm text-green-600 mt-2 ml-6">
                              Correct: {question.correctAnswer}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="ml-6 text-sm text-muted-foreground italic">
                          No answer provided
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <Separator />

            {/* Score Slider */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Score</Label>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
                    {score}
                  </span>
                  <span className="text-muted-foreground">/ {assessment.max_score}</span>
                  <Badge variant={passed ? 'default' : 'destructive'}>
                    {scorePercentage}%
                  </Badge>
                </div>
              </div>
              <Slider
                value={[score]}
                onValueChange={(values) => setScore(values[0])}
                max={assessment.max_score}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0</span>
                <span className="text-yellow-600">Pass: {Math.round(assessment.max_score * 0.7)}</span>
                <span>{assessment.max_score}</span>
              </div>
            </div>

            {/* Feedback */}
            <div className="space-y-2">
              <Label>Feedback</Label>
              <Textarea
                placeholder="Provide feedback for the candidate..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
              />
            </div>
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Grade'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GradeAssessmentDialog;
