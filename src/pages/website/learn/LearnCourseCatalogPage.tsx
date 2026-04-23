import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { 
  GraduationCap, 
  Clock, 
  Star, 
  Search,
  BookOpen,
  TrendingUp,
  Award,
  Users
} from 'lucide-react';
import { LearnCanonical } from '@/components/seo/LearnCanonical';
import { CourseListStructuredData } from '@/components/seo/CourseStructuredData';
import { learnService, LearnCourse } from '@/services/learnService';
import { useQuery } from '@tanstack/react-query';

const LearnCourseCatalogPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('all');
  const [levelFilter, setLevelFilter] = React.useState('all');

  // Fetch published courses from learn_courses table via learnService
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['learn-courses-catalog', categoryFilter, levelFilter, searchQuery],
    queryFn: async () => {
      return learnService.getCourses({
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        level: levelFilter !== 'all' ? levelFilter : undefined,
        search: searchQuery || undefined
      });
    }
  });

  // Fetch available categories
  const { data: categories = [] } = useQuery({
    queryKey: ['learn-course-categories'],
    queryFn: () => learnService.getCategories()
  });

  const CourseCard = ({ course }: { course: LearnCourse }) => (
    <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
      {course.cover_image_url && (
        <div className="aspect-video relative overflow-hidden rounded-t-lg">
          <img 
            src={course.cover_image_url} 
            alt={course.title}
            className="w-full h-full object-cover"
          />
          {course.featured && (
            <Badge className="absolute top-2 right-2 bg-primary">
              <Star className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          )}
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 mb-2">
          {course.level && (
            <Badge variant="outline" className="text-xs capitalize">
              {course.level}
            </Badge>
          )}
          {course.duration_hours && (
            <span className="text-xs text-muted-foreground flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              {course.duration_hours}h
            </span>
          )}
          {course.rating > 0 && (
            <span className="text-xs text-muted-foreground flex items-center">
              <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
              {course.rating.toFixed(1)}
            </span>
          )}
        </div>
        <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {course.short_description || course.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {course.category && (
          <Badge variant="secondary" className="text-xs">
            {course.category}
          </Badge>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="font-bold text-primary">
          {course.price === 0 ? (
            <span className="text-green-600">Free</span>
          ) : (
            <span>{course.currency === 'NGN' ? '₦' : '$'}{course.price?.toLocaleString()}</span>
          )}
        </div>
        <Link to={`/learn/courses/${course.slug}`}>
          <Button size="sm">
            View Course
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );

  const CourseCardSkeleton = () => (
    <Card className="h-full">
      <Skeleton className="aspect-video rounded-t-lg" />
      <CardHeader>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <CardContent>
        <div className="flex gap-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-9 w-24" />
      </CardFooter>
    </Card>
  );

  return (
    <>
      <LearnCanonical
        title="Course Catalog | Recraft Learning Platform"
        description="Browse our comprehensive catalog of professional development courses. AI-powered learning paths for sales, marketing, technology, and business skills."
        keywords={['online courses', 'professional development', 'learning platform', 'skill development', 'career training']}
      />
      
      {courses.length > 0 && (
        <CourseListStructuredData 
          courses={courses.map(c => ({
            id: c.id,
            title: c.title,
            description: c.description || '',
            slug: c.slug,
            price: c.price,
            duration: c.duration_hours,
            difficulty: c.level,
            instructor_name: c.instructor_name,
            thumbnail_url: c.cover_image_url
          }))} 
        />
      )}

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="py-16 px-4 bg-gradient-to-br from-primary/5 to-secondary/5">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4">
                <GraduationCap className="mr-2 h-4 w-4" />
                Recraft Learning
              </Badge>
              <h1 className="text-4xl font-bold mb-6">Course Catalog</h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Discover courses designed to accelerate your career with AI-powered personalized learning
              </p>
            </div>

            {/* Search & Filters */}
            <Card className="max-w-4xl mx-auto shadow-lg">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Search courses..."
                      className="h-12 pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-12 w-full md:w-[180px]">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={levelFilter} onValueChange={setLevelFilter}>
                    <SelectTrigger className="h-12 w-full md:w-[150px]">
                      <SelectValue placeholder="Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <BookOpen className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-primary">{courses.length}+</div>
                <div className="text-sm text-muted-foreground">Courses</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <Users className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-primary">500+</div>
                <div className="text-sm text-muted-foreground">Students</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <Award className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-primary">95%</div>
                <div className="text-sm text-muted-foreground">Completion Rate</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <TrendingUp className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-primary">4.8</div>
                <div className="text-sm text-muted-foreground">Avg Rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* Courses Grid */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold">
                  {searchQuery || categoryFilter !== 'all' || levelFilter !== 'all' 
                    ? 'Search Results' 
                    : 'All Courses'}
                </h2>
                <p className="text-muted-foreground">
                  {isLoading ? 'Loading...' : `${courses.length} courses found`}
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <CourseCardSkeleton key={i} />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <Card className="p-12 text-center">
                <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No courses found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search criteria or check back later for new courses.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                    setLevelFilter('all');
                  }}
                >
                  Clear filters
                </Button>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default LearnCourseCatalogPage;
