
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { lmsService } from '@/services/lmsService';
import { Lesson, LessonType, LessonFormValues } from '@/types/lms';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

// Form schema for lesson
export const lessonFormSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters long" }),
  description: z.string().optional(),
  section_id: z.string().uuid({ message: "Please select a valid section" }),
  lesson_type: z.enum(["video", "text", "quiz", "assignment", "resource", "workshop"] as const),
  position: z.coerce.number().int().positive(),
  is_free: z.boolean().default(false),
  duration: z.coerce.number().int().optional(),
});

export const useLesson = (lessonId?: string) => {
  const [isLoading, setIsLoading] = useState(false);
  const [sections, setSections] = useState<{ id: string, title: string, course_title: string }[]>([]);
  const [contentData, setContentData] = useState<any>({});
  const navigate = useNavigate();
  
  const isEditMode = !!lessonId;
  
  // Initialize form with default values
  const form = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: "",
      description: "",
      section_id: "",
      lesson_type: "text",
      position: 1,
      is_free: false,
      duration: 0,
    },
  });

  // Fetch course sections and lesson data if editing
  useEffect(() => {
    const fetchSections = async () => {
      try {
        // No LMS sections table in generated types yet — return empty
        setSections([]);
      } catch (error) {
        console.error('Error fetching sections:', error);
        toast.error('Failed to load course sections');
      }
    };
    
    fetchSections();
    
    // If editing an existing lesson, fetch its data via lmsService
    if (isEditMode && lessonId) {
      const fetchLessonData = async () => {
        setIsLoading(true);
        try {
          // lmsService handles fetching from the correct table
          const lessonData = await lmsService.getLessonById(lessonId);
          
          if (lessonData) {
            form.reset({
              title: lessonData.title || '',
              description: lessonData.description || '',
              section_id: lessonData.section_id || '',
              lesson_type: (lessonData.lesson_type as LessonType) || 'text',
              position: lessonData.position || 1,
              is_free: lessonData.is_free || false,
              duration: lessonData.duration || 0,
            });
            
            if (lessonData.lesson_type === 'video') {
              setContentData({ media_url: lessonData.media_url });
            } else if (lessonData.lesson_type === 'text') {
              setContentData({ content: lessonData.content });
            }
          }
        } catch (error) {
          console.error('Error fetching lesson:', error);
          toast.error('Failed to load lesson data');
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchLessonData();
    }
  }, [lessonId, form]);

  // Handle form submission
  const onSubmit = async (values: LessonFormValues) => {
    setIsLoading(true);
    
    try {
      const lessonData = {
        ...values,
        ...contentData
      };
      
      if (isEditMode && lessonId) {
        await lmsService.updateLesson(lessonId, lessonData);
        toast.success('Lesson updated successfully');
      } else {
        await lmsService.createLesson(lessonData);
        toast.success('Lesson created successfully');
      }
      
      navigate('/app/admin/lessons');
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast.error('Failed to save lesson');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle content data changes from specific editors
  const handleContentChange = (data: any) => {
    setContentData((prev: any) => ({...prev, ...data}));
  };

  return {
    form,
    isLoading,
    sections,
    contentData,
    isEditMode,
    onSubmit,
    handleContentChange
  };
};
