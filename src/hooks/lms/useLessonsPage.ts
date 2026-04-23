
import { useState, useEffect, useCallback } from 'react';
import { Lesson, LessonType } from '@/types/lms';
import { toast } from 'sonner';

export const useLessonsPage = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedLessonType, setSelectedLessonType] = useState<LessonType | null>(null);
  const [sections, setSections] = useState<{ id: string, title: string, course_title: string }[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // No LMS sections/lessons tables in generated types yet — return empty
        setSections([]);
        setLessons([]);
      } catch (error) {
        console.error('Error fetching LMS data:', error);
        toast.error('Failed to load lesson data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter lessons based on search term, selected section, and lesson type
  const filteredLessons = lessons.filter(lesson => {
    const matchesSearch = searchTerm === '' || 
      lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (lesson.description && lesson.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesSection = selectedSectionId === null || lesson.section_id === selectedSectionId;
    
    const matchesType = selectedLessonType === null || lesson.lesson_type === selectedLessonType;
    
    return matchesSearch && matchesSection && matchesType;
  });

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Check if any filters are active
  const hasActiveFilters = searchTerm !== '' || selectedSectionId !== null || selectedLessonType !== null;

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedSectionId(null);
    setSelectedLessonType(null);
  }, []);

  return {
    lessons: filteredLessons,
    loading,
    searchTerm,
    setSearchTerm,
    selectedSectionId,
    setSelectedSectionId,
    selectedLessonType,
    setSelectedLessonType,
    sections,
    formatDate,
    hasActiveFilters,
    clearFilters
  };
};

export default useLessonsPage;
