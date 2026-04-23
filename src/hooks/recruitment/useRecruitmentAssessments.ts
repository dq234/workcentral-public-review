import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AssessmentQuestion {
  id: string;
  question: string;
  type: 'multiple_choice' | 'text' | 'code' | 'video';
  options?: string[];
  correctAnswer?: string;
  points: number;
}

export interface RecruitmentAssessment {
  id: string;
  application_id: string;
  assessment_type: 'technical' | 'behavioral' | 'skills' | 'cognitive';
  title: string;
  description?: string;
  questions: AssessmentQuestion[];
  status: 'pending' | 'in_progress' | 'completed' | 'graded' | 'cancelled';
  score?: number;
  max_score: number;
  feedback?: string;
  due_date?: string;
  completed_at?: string;
  graded_at?: string;
  graded_by?: string;
  candidate_answers?: Record<string, any>;
  time_limit_minutes?: number;
  created_at: string;
  updated_at: string;
  // Joined data
  candidate?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  job?: {
    id: string;
    title: string;
  };
}

export interface AssessmentTemplate {
  id: string;
  name: string;
  type: 'technical' | 'behavioral' | 'skills' | 'cognitive';
  description: string;
  questions: AssessmentQuestion[];
  time_limit_minutes: number;
}

export const defaultAssessmentTemplates: AssessmentTemplate[] = [
  {
    id: 'tech-general',
    name: 'General Technical Assessment',
    type: 'technical',
    description: 'Evaluate general technical knowledge and problem-solving skills',
    time_limit_minutes: 60,
    questions: [
      {
        id: 'q1',
        question: 'Explain the difference between REST and GraphQL APIs.',
        type: 'text',
        points: 10
      },
      {
        id: 'q2',
        question: 'What is the time complexity of binary search?',
        type: 'multiple_choice',
        options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'],
        correctAnswer: 'O(log n)',
        points: 5
      },
      {
        id: 'q3',
        question: 'Write a function to reverse a string without using built-in methods.',
        type: 'code',
        points: 15
      }
    ]
  },
  {
    id: 'behavioral',
    name: 'Behavioral Assessment',
    type: 'behavioral',
    description: 'Evaluate soft skills, teamwork, and cultural fit',
    time_limit_minutes: 45,
    questions: [
      {
        id: 'q1',
        question: 'Describe a situation where you had to deal with a difficult team member. How did you handle it?',
        type: 'text',
        points: 10
      },
      {
        id: 'q2',
        question: 'Tell us about a time when you had to meet a tight deadline. What was your approach?',
        type: 'text',
        points: 10
      },
      {
        id: 'q3',
        question: 'How do you prioritize tasks when you have multiple urgent deadlines?',
        type: 'text',
        points: 10
      }
    ]
  },
  {
    id: 'skills-react',
    name: 'React Developer Skills',
    type: 'skills',
    description: 'Evaluate React.js specific knowledge and experience',
    time_limit_minutes: 90,
    questions: [
      {
        id: 'q1',
        question: 'Explain the virtual DOM and how React uses it for performance optimization.',
        type: 'text',
        points: 10
      },
      {
        id: 'q2',
        question: 'What are React hooks? Name at least 5 built-in hooks.',
        type: 'text',
        points: 10
      },
      {
        id: 'q3',
        question: 'Create a custom hook that manages form state with validation.',
        type: 'code',
        points: 20
      }
    ]
  },
  {
    id: 'cognitive',
    name: 'Cognitive Ability Test',
    type: 'cognitive',
    description: 'Evaluate logical reasoning and problem-solving abilities',
    time_limit_minutes: 30,
    questions: [
      {
        id: 'q1',
        question: 'If all roses are flowers, and some flowers fade quickly, which statement is definitely true?',
        type: 'multiple_choice',
        options: [
          'All roses fade quickly',
          'Some roses fade quickly',
          'No roses fade quickly',
          'None of the above can be determined'
        ],
        correctAnswer: 'None of the above can be determined',
        points: 5
      },
      {
        id: 'q2',
        question: 'Complete the pattern: 2, 6, 18, 54, ?',
        type: 'multiple_choice',
        options: ['108', '162', '216', '324'],
        correctAnswer: '162',
        points: 5
      }
    ]
  }
];

export function useRecruitmentAssessments() {
  const [assessments, setAssessments] = useState<RecruitmentAssessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { toast } = useToast();

  // Since we don't have a dedicated assessments table, we'll use assessment_surveys
  // and link them to recruitment applications
  const fetchAssessments = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('Not authenticated');

      // Fetch from assessment_surveys with recruitment context
      const { data, error: fetchError } = await supabase
        .from('assessment_surveys')
        .select('*')
        .eq('survey_type', 'recruitment')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Transform to our assessment format
      const transformedAssessments: RecruitmentAssessment[] = (data || []).map(survey => {
        const surveyData = survey.survey_data as Record<string, any> || {};
        return {
          id: survey.id,
          application_id: surveyData.application_id || '',
          assessment_type: surveyData.assessment_type || 'skills',
          title: surveyData.title || 'Assessment',
          description: surveyData.description,
          questions: surveyData.questions || [],
          status: survey.completion_status === 'completed' ? 'completed' : 
                  survey.completion_status === 'in_progress' ? 'in_progress' : 'pending',
          score: surveyData.score,
          max_score: surveyData.max_score || 100,
          feedback: surveyData.feedback,
          due_date: surveyData.due_date,
          completed_at: survey.completed_at,
          graded_at: surveyData.graded_at,
          graded_by: surveyData.graded_by,
          candidate_answers: surveyData.answers,
          time_limit_minutes: surveyData.time_limit_minutes,
          created_at: survey.created_at,
          updated_at: survey.updated_at,
          candidate: surveyData.candidate,
          job: surveyData.job
        };
      });

      setAssessments(transformedAssessments);
    } catch (err) {
      console.error('Error fetching assessments:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssessments();
  }, [fetchAssessments]);

  const createAssessment = async (
    applicationId: string,
    template: AssessmentTemplate,
    dueDate?: string,
    candidateInfo?: { id: string; first_name: string; last_name: string; email: string },
    jobInfo?: { id: string; title: string }
  ) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('Not authenticated');

      const surveyData = {
        application_id: applicationId,
        assessment_type: template.type,
        title: template.name,
        description: template.description,
        questions: template.questions as unknown,
        max_score: template.questions.reduce((sum, q) => sum + q.points, 0),
        time_limit_minutes: template.time_limit_minutes,
        due_date: dueDate,
        candidate: candidateInfo,
        job: jobInfo
      };

      const { data, error } = await supabase
        .from('assessment_surveys')
        .insert({
          survey_type: 'recruitment',
          survey_data: surveyData as any,
          completion_status: 'not_started',
          completion_percentage: 0
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Assessment Created',
        description: `${template.name} has been assigned successfully.`
      });

      await fetchAssessments();
      return data;
    } catch (err) {
      console.error('Error creating assessment:', err);
      toast({
        title: 'Error',
        description: 'Failed to create assessment.',
        variant: 'destructive'
      });
      throw err;
    }
  };

  const gradeAssessment = async (
    assessmentId: string,
    score: number,
    feedback: string
  ) => {
    try {
      const assessment = assessments.find(a => a.id === assessmentId);
      if (!assessment) throw new Error('Assessment not found');

      const { data: user } = await supabase.auth.getUser();
      
      const updatedSurveyData = {
        ...assessment,
        score,
        feedback,
        graded_at: new Date().toISOString(),
        graded_by: user.user?.id
      };

      const { error } = await supabase
        .from('assessment_surveys')
        .update({
          survey_data: updatedSurveyData as any,
          completion_status: 'completed'
        })
        .eq('id', assessmentId);

      if (error) throw error;

      toast({
        title: 'Assessment Graded',
        description: `Score: ${score}/${assessment.max_score}`
      });

      await fetchAssessments();
    } catch (err) {
      console.error('Error grading assessment:', err);
      toast({
        title: 'Error',
        description: 'Failed to grade assessment.',
        variant: 'destructive'
      });
      throw err;
    }
  };

  const cancelAssessment = async (assessmentId: string) => {
    try {
      const assessment = assessments.find(a => a.id === assessmentId);
      if (!assessment) throw new Error('Assessment not found');

      const updatedSurveyData = {
        ...assessment,
        status: 'cancelled'
      };

      const { error } = await supabase
        .from('assessment_surveys')
        .update({
          survey_data: updatedSurveyData as any,
          completion_status: 'not_started'
        })
        .eq('id', assessmentId);

      if (error) throw error;

      toast({
        title: 'Assessment Cancelled',
        description: 'The assessment has been cancelled.'
      });

      await fetchAssessments();
    } catch (err) {
      console.error('Error cancelling assessment:', err);
      toast({
        title: 'Error',
        description: 'Failed to cancel assessment.',
        variant: 'destructive'
      });
      throw err;
    }
  };

  const getStats = () => {
    const pending = assessments.filter(a => a.status === 'pending').length;
    const inProgress = assessments.filter(a => a.status === 'in_progress').length;
    const completed = assessments.filter(a => a.status === 'completed').length;
    const graded = assessments.filter(a => a.status === 'graded').length;
    
    const gradedAssessments = assessments.filter(a => a.score !== undefined);
    const avgScore = gradedAssessments.length > 0
      ? Math.round(gradedAssessments.reduce((sum, a) => sum + (a.score || 0), 0) / gradedAssessments.length)
      : 0;
    
    const passRate = gradedAssessments.length > 0
      ? Math.round((gradedAssessments.filter(a => (a.score || 0) >= (a.max_score * 0.7)).length / gradedAssessments.length) * 100)
      : 0;

    return { pending, inProgress, completed, graded, avgScore, passRate };
  };

  return {
    assessments,
    isLoading,
    error,
    templates: defaultAssessmentTemplates,
    createAssessment,
    gradeAssessment,
    cancelAssessment,
    getStats,
    refresh: fetchAssessments
  };
}
