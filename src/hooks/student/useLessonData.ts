
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { lmsService } from '@/services/lmsService';
import { supabase } from '@/integrations/supabase/client';
import { useAnalytics } from '@/hooks/useAnalytics';

interface Resource {
  id: number;
  name: string;
  type: string;
}

interface Lesson {
  id: string;
  title: string;
  type: string;
  content: string;
  videoUrl: string;
  duration: string;
  courseId: string;
  order: number;
  resources: Resource[];
}

export const useLessonData = (courseId: string | undefined, lessonId: string | undefined) => {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [progressRowId, setProgressRowId] = useState<string | null>(null);
  const { logEvent } = useAnalytics();

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const fetchLessonData = async () => {
      try {
        if (!courseId || !lessonId) return;
        setLoading(true);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          toast.error('You must be signed in to view lessons');
          setLoading(false);
          return;
        }

        // Load lesson from DB
        const data: any = await lmsService.getLessonById(lessonId);
        const mapped: Lesson = {
          id: data.id,
          title: data.title,
          type: data.lesson_type || 'video',
          content: data.content || '',
          videoUrl: data.media_url || '',
          duration: data.duration ? `${data.duration} minutes` : '',
          courseId: data?.course_sections?.courses?.id || courseId,
          order: data.position || 1,
          resources: [],
        };
        setLesson(mapped);

        // Find enrollment for user+course
        const { data: enrollment } = await supabase
          .from('enrollments')
          .select('id')
          .eq('user_id', user.id)
          .eq('course_id', mapped.courseId)
          .maybeSingle();

        // Get or create progress row
        const { data: progressRow, error: progressErr } = await supabase
          .from('lesson_progress')
          .select('*')
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId)
          .maybeSingle();

        if (progressErr && (progressErr as any).code !== 'PGRST116') {
          console.error('Error fetching progress', progressErr);
        }

        if (!progressRow) {
          const { data: inserted, error: insertErr } = await supabase
            .from('lesson_progress')
            .insert({
              user_id: user.id,
              lesson_id: lessonId,
              enrollment_id: enrollment?.id || null,
              status: 'in_progress',
              progress_percentage: 0,
              viewed_at: new Date().toISOString(),
            } as any)
            .select()
            .single();
          if (insertErr) {
            console.error('Error creating progress', insertErr);
          } else if (inserted) {
            setProgressRowId(inserted.id);
            setProgress(inserted.progress_percentage ?? 0);
          }
        } else {
          setProgressRowId(progressRow.id);
          setProgress(progressRow.progress_percentage ?? 0);
        }

        // Subscribe to realtime updates for this lesson progress
        channel = supabase
          .channel(`lesson-progress-${lessonId}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'lesson_progress',
              filter: `lesson_id=eq.${lessonId}`,
            },
            (payload) => {
              const row = (payload as any).new as any;
              if (!row) return;
              supabase.auth.getUser().then(({ data: { user: u } }) => {
                if (u && row.user_id === u.id) {
                  setProgress(row.progress_percentage ?? 0);
                }
              });
            }
          )
          .subscribe();

        setLoading(false);
      } catch (error) {
        console.error('Error fetching lesson:', error);
        toast.error('Failed to load lesson');
        setLoading(false);
      }
    };

    fetchLessonData();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [courseId, lessonId]);

  const handleMarkComplete = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !lessonId) return;

      const { error } = await supabase
        .from('lesson_progress')
        .update({
          status: 'completed',
          progress_percentage: 100,
          completed_at: new Date().toISOString(),
        } as any)
        .eq('user_id', user.id)
        .eq('lesson_id', lessonId);

      if (error) {
        console.error('Failed to mark complete', error);
        toast.error('Could not mark as complete');
        return;
      }

      setProgress(100);
      toast.success('Lesson marked as complete!');
      logEvent('lesson_completed', { lesson_id: lessonId });
    } catch (e) {
      console.error(e);
      toast.error('Could not mark as complete');
    }
  }, [lessonId, logEvent]);

  const navigateToPreviousLesson = () => {
    // In a real app, you'd navigate to the actual previous lesson
    toast.info('Navigating to previous lesson');
  };

  const navigateToNextLesson = () => {
    // In a real app, you'd navigate to the actual next lesson
    toast.info('Navigating to next lesson');
  };

  return {
    lesson,
    loading,
    progress,
    handleMarkComplete,
    navigateToPreviousLesson,
    navigateToNextLesson,
    setProgress,
  };
};
