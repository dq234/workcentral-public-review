/**
 * LMSCoursesLearn - Instructor Course Console using learn_* tables
 * Replaces legacy LMSCourses for /internal/lms/courses
 */

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2, 
  Users,
  Globe,
  Star,
  StarOff,
  BookOpen,
  GraduationCap,
  ExternalLink,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { 
  useMyLearnCoursesAdmin,
  useCreateLearnCourse,
  usePublishLearnCourse,
  useFeatureLearnCourse,
  useDeleteLearnCourse,
  useLearnAdminStats
} from '@/hooks/learn/useLearnCoursesAdmin';
import { LearnAdminCourse, LearnCourseCreate } from '@/services/learnAdminCourseService';
import { formatDistanceToNow } from 'date-fns';

// Stat Card Component
const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  description?: string;
}> = ({ title, value, icon, description }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </CardContent>
  </Card>
);

// Course Row Component
const CourseRow: React.FC<{
  course: LearnAdminCourse;
  onPublishToggle: () => void;
  onFeatureToggle: () => void;
  onDelete: () => void;
  isPublishing: boolean;
}> = ({ course, onPublishToggle, onFeatureToggle, onDelete, isPublishing }) => {
  const formatPrice = (price: number, currency: string) => {
    if (price === 0) return 'Free';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency || 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
      {/* Thumbnail */}
      <div className="w-20 h-14 rounded-md bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden flex-shrink-0">
        {course.cover_image_url ? (
          <img 
            src={course.cover_image_url} 
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <BookOpen className="h-6 w-6 text-primary/50" />
        )}
      </div>

      {/* Course Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium truncate">{course.title}</h3>
          {course.featured && (
            <Star className="h-4 w-4 text-amber-500 fill-amber-500 flex-shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{course.category || 'Uncategorized'}</span>
          <span>•</span>
          <span>{course.level || 'All levels'}</span>
          <span>•</span>
          <span>Updated {formatDistanceToNow(new Date(course.updated_at), { addSuffix: true })}</span>
        </div>
      </div>

      {/* Status Badge */}
      <Badge variant={course.is_published ? 'default' : 'secondary'} className="flex-shrink-0">
        {course.is_published ? (
          <>
            <CheckCircle className="h-3 w-3 mr-1" />
            Published
          </>
        ) : (
          <>
            <XCircle className="h-3 w-3 mr-1" />
            Draft
          </>
        )}
      </Badge>

      {/* Price */}
      <div className="text-right flex-shrink-0 w-24">
        <span className="font-medium">{formatPrice(course.price, course.currency)}</span>
      </div>

      {/* Enrollments */}
      <div className="flex items-center gap-1 text-muted-foreground flex-shrink-0 w-20">
        <Users className="h-4 w-4" />
        <span>{course.total_enrollments}</span>
      </div>

      {/* Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="flex-shrink-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {course.is_published && (
            <DropdownMenuItem asChild>
              <Link to={`/learn/courses/${course.slug}`} target="_blank">
                <Globe className="h-4 w-4 mr-2" />
                View on Public Catalog
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link to={`/student/courses/${course.id}`} target="_blank">
              <Eye className="h-4 w-4 mr-2" />
              Preview as Student
              <ExternalLink className="h-3 w-3 ml-auto" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onPublishToggle} disabled={isPublishing}>
            {course.is_published ? (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Unpublish
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Publish
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onFeatureToggle}>
            {course.featured ? (
              <>
                <StarOff className="h-4 w-4 mr-2" />
                Remove Featured
              </>
            ) : (
              <>
                <Star className="h-4 w-4 mr-2" />
                Mark as Featured
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive" onClick={onDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Course
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

// Create Course Dialog
const CreateCourseDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ open, onOpenChange }) => {
  const createCourse = useCreateLearnCourse();
  const [formData, setFormData] = useState<LearnCourseCreate>({
    title: '',
    short_description: '',
    category: '',
    level: 'beginner',
    price: 0,
    currency: 'NGN',
    featured: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    await createCourse.mutateAsync(formData);
    onOpenChange(false);
    setFormData({
      title: '',
      short_description: '',
      category: '',
      level: 'beginner',
      price: 0,
      currency: 'NGN',
      featured: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Course</DialogTitle>
          <DialogDescription>
            Create a new course. It will start as a draft until you publish it.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Course Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Introduction to Sales Fundamentals"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="short_description">Short Description</Label>
            <Textarea
              id="short_description"
              value={formData.short_description}
              onChange={(e) => setFormData(prev => ({ ...prev, short_description: e.target.value }))}
              placeholder="A brief overview of what students will learn..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Leadership">Leadership</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Personal Development">Personal Development</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">Level</Label>
              <Select 
                value={formData.level} 
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, level: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))}
                placeholder="0 for free"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select 
                value={formData.currency} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NGN">NGN (₦)</SelectItem>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="featured"
              checked={formData.featured}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, featured: checked }))}
            />
            <Label htmlFor="featured">Mark as Featured</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createCourse.isPending}>
              {createCourse.isPending ? 'Creating...' : 'Create Course'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Main Component
export const LMSCoursesLearn: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const { data: courses, isLoading } = useMyLearnCoursesAdmin();
  const { stats } = useLearnAdminStats();
  const publishCourse = usePublishLearnCourse();
  const featureCourse = useFeatureLearnCourse();
  const deleteCourse = useDeleteLearnCourse();

  // Filter courses based on tab and search
  const filteredCourses = useMemo(() => {
    if (!courses) return [];

    let filtered = [...courses];

    // Filter by tab
    if (activeTab === 'published') {
      filtered = filtered.filter(c => c.is_published);
    } else if (activeTab === 'drafts') {
      filtered = filtered.filter(c => !c.is_published);
    }

    // Filter by search
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(c => 
        c.title.toLowerCase().includes(search) ||
        c.category?.toLowerCase().includes(search) ||
        c.short_description?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }, [courses, activeTab, searchTerm]);

  const handlePublishToggle = (course: LearnAdminCourse) => {
    publishCourse.mutate({ courseId: course.id, isPublished: !course.is_published });
  };

  const handleFeatureToggle = (course: LearnAdminCourse) => {
    featureCourse.mutate({ courseId: course.id, isFeatured: !course.featured });
  };

  const handleDelete = (courseId: string) => {
    if (confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      deleteCourse.mutate(courseId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Course Management</h1>
          <p className="text-muted-foreground">
            Manage your courses on the learn_* platform
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Course
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Courses" 
          value={stats.totalCourses} 
          icon={<BookOpen className="h-4 w-4 text-muted-foreground" />}
        />
        <StatCard 
          title="Published" 
          value={stats.publishedCourses} 
          icon={<Globe className="h-4 w-4 text-green-500" />}
          description="Live on catalog"
        />
        <StatCard 
          title="Drafts" 
          value={stats.draftCourses} 
          icon={<Edit className="h-4 w-4 text-muted-foreground" />}
          description="In development"
        />
        <StatCard 
          title="Total Students" 
          value={stats.totalEnrollments} 
          icon={<GraduationCap className="h-4 w-4 text-primary" />}
          description="Enrolled across all courses"
        />
      </div>

      {/* Tabs and Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all">All ({stats.totalCourses})</TabsTrigger>
            <TabsTrigger value="published">Published ({stats.publishedCourses})</TabsTrigger>
            <TabsTrigger value="drafts">Drafts ({stats.draftCourses})</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 max-w-sm flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        <TabsContent value={activeTab} className="space-y-4">
          {isLoading ? (
            // Loading skeleton
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                  <Skeleton className="w-20 h-14 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            // Empty state
            <Card className="p-12 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <BookOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">
                {searchTerm ? 'No courses found' : 'No courses yet'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm 
                  ? 'Try adjusting your search terms' 
                  : 'Create your first course to get started'
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Course
                </Button>
              )}
            </Card>
          ) : (
            // Course list
            <div className="space-y-3">
              {filteredCourses.map(course => (
                <CourseRow
                  key={course.id}
                  course={course}
                  onPublishToggle={() => handlePublishToggle(course)}
                  onFeatureToggle={() => handleFeatureToggle(course)}
                  onDelete={() => handleDelete(course.id)}
                  isPublishing={publishCourse.isPending}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Course Dialog */}
      <CreateCourseDialog 
        open={showCreateDialog} 
        onOpenChange={setShowCreateDialog} 
      />
    </div>
  );
};

export default LMSCoursesLearn;
