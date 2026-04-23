import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { enrollmentService } from '@/services/enrollmentService';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle, Loader2 } from 'lucide-react';

interface EnrollButtonProps {
  courseId: string;
}

export const EnrollButton: React.FC<EnrollButtonProps> = ({ courseId }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (user) {
      checkEnrollmentStatus();
    } else {
      setChecking(false);
    }
  }, [user, courseId]);

  const checkEnrollmentStatus = async () => {
    try {
      const { isEnrolled: enrolled, enrollment: enrollmentData } = await enrollmentService.checkEnrollment(courseId);
      setIsEnrolled(enrolled);
      setEnrollment(enrollmentData);
    } catch (error) {
      console.error('Error checking enrollment:', error);
    } finally {
      setChecking(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      // Store the current course page as the return destination
      const returnTo = `/courses`;
      sessionStorage.setItem('auth_redirect', returnTo);
      navigate('/auth', { state: { from: { pathname: returnTo } } });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await enrollmentService.enrollInCourse(courseId);
      
      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast.info('You are already enrolled in this course');
          await checkEnrollmentStatus();
        } else {
          toast.error('Failed to enroll in course');
        }
        return;
      }

      toast.success('Successfully enrolled in course!');
      setIsEnrolled(true);
      setEnrollment(data);
      
      // Navigate to course
      navigate(`/student/courses/${courseId}`);
    } catch (error) {
      toast.error('Failed to enroll in course');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCourse = () => {
    navigate(`/student/courses/${courseId}`);
  };

  if (checking) {
    return (
      <Button size="sm" disabled className="mt-4">
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        Checking...
      </Button>
    );
  }

  if (isEnrolled) {
    return (
      <Button 
        size="sm" 
        className="mt-4" 
        onClick={handleViewCourse}
        variant="outline"
      >
        <CheckCircle className="h-4 w-4 mr-2" />
        View Course
        {enrollment && enrollment.progress_percentage > 0 && (
          <span className="ml-2 text-sm">({enrollment.progress_percentage}%)</span>
        )}
      </Button>
    );
  }

  return (
    <Button 
      size="sm" 
      className="mt-4" 
      onClick={handleEnroll}
      disabled={loading}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          Enrolling...
        </>
      ) : (
        'Enroll Now'
      )}
    </Button>
  );
};