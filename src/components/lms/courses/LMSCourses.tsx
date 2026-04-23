import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2, 
  Users, 
  BookOpen, 
  Star,
  TrendingUp,
  Clock,
  DollarSign,
  PlayCircle
} from 'lucide-react';
import { useCoursesData } from '@/hooks/lms/useCoursesData';
import { CourseCard } from './CourseCard';
import { CourseCreateDialog } from './CourseCreateDialog';
import { CourseFilters } from './CourseFilters';
import { CoursesTable } from './CoursesTable';
import { CourseStats } from './CourseStats';

export const LMSCourses: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  
  const {
    courses,
    loading,
    stats,
    filters,
    setFilters,
    searchTerm,
    setSearchTerm,
    handleCreateCourse,
    handleUpdateCourse,
    handleDeleteCourse,
    handleBulkAction
  } = useCoursesData();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, search: searchTerm }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Courses</h1>
          <p className="text-muted-foreground">
            Manage your course catalog and track performance
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Course
        </Button>
      </div>

      {/* Stats Overview */}
      <CourseStats stats={stats} loading={loading} />

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="published">Published ({stats.publishedCourses})</TabsTrigger>
          <TabsTrigger value="draft">Drafts ({stats.draftCourses})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>All Courses</CardTitle>
                  <CardDescription>
                    {courses.length} courses • {stats.totalEnrollments} total enrollments
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <CourseFilters 
                    filters={filters} 
                    onFiltersChange={setFilters}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Search and Filters */}
              <form onSubmit={handleSearch} className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button type="submit" variant="outline">
                  Search
                </Button>
              </form>

              {/* Course Content */}
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <div className="aspect-video bg-muted rounded-t-lg" />
                        <CardContent className="p-4 space-y-2">
                          <div className="h-4 bg-muted rounded w-3/4" />
                          <div className="h-3 bg-muted rounded w-1/2" />
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    courses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        onEdit={handleUpdateCourse}
                        onDelete={handleDeleteCourse}
                      />
                    ))
                  )}
                </div>
              ) : (
                <CoursesTable
                  courses={courses}
                  loading={loading}
                  onEdit={handleUpdateCourse}
                  onDelete={handleDeleteCourse}
                  onBulkAction={handleBulkAction}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="published" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Published Courses</CardTitle>
              <CardDescription>
                Live courses available to students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses
                  .filter(course => course.status === 'published')
                  .map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onEdit={handleUpdateCourse}
                      onDelete={handleDeleteCourse}
                    />
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="draft" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Draft Courses</CardTitle>
              <CardDescription>
                Courses in development
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses
                  .filter(course => course.status === 'draft')
                  .map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onEdit={handleUpdateCourse}
                      onDelete={handleDeleteCourse}
                    />
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  +12% from last month
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.avgCompletionRate}%</div>
                <p className="text-xs text-muted-foreground">
                  +3% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.avgRating}</div>
                <p className="text-xs text-muted-foreground">
                  Across all courses
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Course Dialog */}
      <CourseCreateDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCourseCreated={handleCreateCourse}
      />
    </div>
  );
};