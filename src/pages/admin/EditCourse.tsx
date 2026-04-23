
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, Link } from 'react-router-dom';
import CourseForm from '@/components/admin/CourseForm';
import { Course } from '@/types/lms';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const EditCourse: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const handleSuccess = (course: Course) => {
    navigate('/app/admin/courses');
  };

  if (!courseId) {
    return <div>Course ID is required</div>;
  }

  return (
    <>
      <Helmet>
        <title>Edit Course | LMS Admin</title>
      </Helmet>

      <div className="mb-6">
        <Link to="/app/admin/courses">
          <Button variant="ghost" className="pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Courses
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Edit Course</h1>
      </div>

      <CourseForm courseId={courseId} onSuccess={handleSuccess} />
    </>
  );
};

export default EditCourse;
