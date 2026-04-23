
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, Users, Video, Award } from 'lucide-react';

const TrainingManagement: React.FC = () => {
  const { toast } = useToast();

  const handleCreateCourse = () => {
    toast({
      title: "Course Created",
      description: "Your training course has been created successfully.",
    });
  };

  const handleEnrollStudents = () => {
    toast({
      title: "Students Enrolled",
      description: "Students have been enrolled in the training program.",
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Training Management</h1>
        <p className="text-muted-foreground">
          Create and manage training programs for your team
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-green-600">+2 this month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Course Creation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <button 
              onClick={handleCreateCourse}
              className="w-full p-4 border rounded-lg hover:bg-gray-50"
            >
              Create New Course
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Student Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <button 
              onClick={handleEnrollStudents}
              className="w-full p-4 border rounded-lg hover:bg-gray-50"
            >
              Enroll Students
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TrainingManagement;
