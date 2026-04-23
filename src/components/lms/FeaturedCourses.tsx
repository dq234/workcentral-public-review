
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { lmsService } from '@/services/lmsService';
import { Course } from '@/types/lms';
import { useToast } from '@/components/ui/use-toast';
import { Clock, Users, Star } from 'lucide-react';

const FeaturedCourses: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchFeaturedCourses = async () => {
      try {
        setLoading(true);
        const featuredCourses = await lmsService.getCourses({ featured: true, limit: 6 });
        setCourses(featuredCourses);
      } catch (error) {
        console.error('Error fetching featured courses:', error);
        toast({
          title: 'Error',
          description: 'Failed to load featured courses. Please try again later.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedCourses();
  }, [toast]);

  // Format price for display
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(price);
  };

  return (
    <div className="py-10">
      <div className="container mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">Featured Courses</h2>
          <p className="text-muted-foreground">Explore our most popular learning opportunities</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <Card key={index} className="h-96 animate-pulse">
                <div className="h-40 bg-gray-200 rounded-t-lg" />
                <CardHeader className="h-32">
                  <div className="h-6 bg-gray-200 rounded-md w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded-md w-full" />
                </CardHeader>
                <CardContent className="h-12">
                  <div className="h-4 bg-gray-200 rounded-md w-1/2" />
                </CardContent>
                <CardFooter className="h-12">
                  <div className="h-10 bg-gray-200 rounded-md w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="overflow-hidden flex flex-col h-full transition-all duration-200 hover:shadow-lg">
                <div className="relative">
                  <img
                    src={course.thumbnail_url || '/placeholder.svg'}
                    alt={course.title}
                    className="w-full h-40 object-cover"
                  />
                  <Badge className="absolute top-2 right-2" variant="secondary">
                    {course.difficulty}
                  </Badge>
                </div>
                <CardHeader>
                  <CardTitle className="line-clamp-1">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="flex items-center text-sm text-muted-foreground space-x-4">
                    {course.duration && (
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>{course.duration} mins</span>
                      </div>
                    )}
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-500" />
                      <span>4.7</span> {/* This would be populated from reviews */}
                    </div>
                  </div>
                  <div className="mt-4">
                    {course.tags && course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {course.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="border-t pt-4 flex justify-between items-center">
                  <div className="font-bold">{formatPrice(course.price)}</div>
                  <Button size="sm">View Course</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {!loading && courses.length === 0 && (
          <div className="text-center py-10">
            <p className="text-muted-foreground">No featured courses available at the moment.</p>
          </div>
        )}

        {!loading && courses.length > 0 && (
          <div className="text-center mt-10">
            <Button variant="outline" size="lg">
              View All Courses
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeaturedCourses;
