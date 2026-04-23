
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Clock, 
  Users, 
  Star, 
  Search, 
  Filter,
  Play,
  BookOpen,
  Award,
  ArrowRight,
  GraduationCap,
  Zap,
  Globe
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import heroImage from "@/assets/courses-hero.jpg";

const PublicCourseCatalog: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();
  
  const params = new URLSearchParams(location.search);
  const initialCategory = params.get('category') || 'all';
  const initialLevel = params.get('level') || 'all';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedLevel, setSelectedLevel] = useState(initialLevel);

  const handleGetStarted = () => {
    if (user) {
      redirectToDashboard();
    } else {
      navigate("/auth?signup=true&platform=learn");
    }
  };

  // Mock data - in real implementation, this would come from APIs
  const courses = [
    {
      id: '1',
      title: 'Complete React Development Bootcamp',
      description: 'Master React from basics to advanced concepts including hooks, context, and state management.',
      instructor: 'Sarah Johnson',
      price: 99.99,
      originalPrice: 199.99,
      currency: 'USD',
      rating: 4.8,
      students: 1234,
      duration: 42,
      difficulty: 'Intermediate',
      category: 'Development',
      thumbnail: '/api/placeholder/400/250',
      features: ['24/7 Support', 'Certificate', 'Lifetime Access'],
      lastUpdated: '2024-01-10'
    },
    {
      id: '2',
      title: 'UI/UX Design Masterclass',
      description: 'Learn modern UI/UX design principles and create beautiful, user-friendly interfaces.',
      instructor: 'Mike Chen',
      price: 79.99,
      originalPrice: 149.99,
      currency: 'USD',
      rating: 4.9,
      students: 856,
      duration: 36,
      difficulty: 'Beginner',
      category: 'Design',
      thumbnail: '/api/placeholder/400/250',
      features: ['Design Resources', 'Certificate', '30 Projects'],
      lastUpdated: '2024-01-08'
    },
    {
      id: 'sales-fundamentals',
      title: 'Sales Fundamentals',
      description: 'Prospecting, discovery, objections, and closing basics under Recraft Learn.',
      instructor: 'Recraft Faculty',
      price: 0,
      currency: 'USD',
      rating: 4.8,
      students: 0,
      duration: 12,
      difficulty: 'Beginner',
      category: 'Sales',
      level: 'fundamentals',
      route: '/learn/sales/fundamentals',
      thumbnail: '/assets/images/ea5fa02f-7460-4241-bf03-ece3d90b2424.png',
      features: ['Live', 'Templates', 'Role-plays'],
      lastUpdated: '2025-01-01'
    },
    {
      id: 'sales-advanced',
      title: 'Sales Advanced',
      description: 'Complex deals, multi-threading, advanced negotiation, forecasting.',
      instructor: 'Recraft Faculty',
      price: 0,
      currency: 'USD',
      rating: 4.9,
      students: 0,
      duration: 24,
      difficulty: 'Intermediate',
      category: 'Sales',
      level: 'advanced',
      route: '/learn/sales/advanced',
      thumbnail: '/assets/images/ea5fa02f-7460-4241-bf03-ece3d90b2424.png',
      features: ['Live', 'Playbooks', 'Case studies'],
      lastUpdated: '2025-01-01'
    },
    {
      id: 'sales-mastery',
      title: 'Sales Mastery',
      description: 'Enterprise strategy, leadership, forecasting governance, coaching.',
      instructor: 'Recraft Faculty',
      price: 0,
      currency: 'USD',
      rating: 5.0,
      students: 0,
      duration: 36,
      difficulty: 'Advanced',
      category: 'Sales',
      level: 'mastery',
      route: '/learn/sales/mastery',
      thumbnail: '/assets/images/ea5fa02f-7460-4241-bf03-ece3d90b2424.png',
      features: ['Live', 'Leadership', 'Coaching'],
      lastUpdated: '2025-01-01'
    }
  ];

  const categories = ['all', 'Sales', 'Development', 'Design', 'Marketing', 'Business', 'Data Science'];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || (course as any).level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const handleViewCourse = (courseId: string) => {
    navigate(`/courses/${courseId}`);
  };

  const handlePurchaseCourse = (courseId: string) => {
    navigate(`/checkout/course/${courseId}`);
  };

  return (
    <>
      <Helmet>
        <title>Course Catalog | Recraft Learning Platform</title>
        <meta name="description" content="Discover and enroll in professional courses to advance your career" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <motion.section 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative min-h-[80vh] flex items-center pt-16 bg-gradient-to-b from-gray-900 via-gray-900 to-primary/10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-left"
              >
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                >
                  <Badge variant="secondary" className="mb-6 bg-white/20 text-white backdrop-blur-sm border-white/20">
                    <GraduationCap className="mr-2 h-4 w-4" />
                    Professional Courses
                  </Badge>
                </motion.div>
                
                <motion.h1 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight"
                >
                  Learn with <span className="text-secondary">Recraft</span>
                </motion.h1>
                
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="text-xl text-gray-300 mb-8"
                >
                  Advance your career with expert-led courses in technology, design, and business. 
                  Learn from industry professionals and get certified.
                </motion.p>

                {/* Stats Badges */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.0, duration: 0.6 }}
                  className="flex flex-wrap gap-4 mb-8"
                >
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      50+ Courses
                    </span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      500+ Students
                    </span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Certified Programs
                    </span>
                  </div>
                </motion.div>

                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.6 }}
                  className="flex flex-col md:flex-row gap-4 justify-start max-w-2xl"
                >
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search courses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-gray-300"
                    />
                  </div>
                  <Button 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 text-lg hover-scale"
                    onClick={handleGetStarted}
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    {user ? "Go to Dashboard" : "Start Learning"}
                  </Button>
                </motion.div>

                {/* Trust Indicators */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.4, duration: 0.6 }}
                  className="flex items-center gap-6 mt-8 text-gray-300"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    <span className="text-sm">Online Learning</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    <span className="text-sm">Industry Certified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span className="text-sm">Expert Instructors</span>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="lg:block hidden"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg blur-3xl" />
                  <img 
                    src={heroImage}
                    alt="Professional Course Learning Environment" 
                    className="relative rounded-lg shadow-2xl"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Course Catalog */}
        <section className="py-16">
          <div className="container mx-auto px-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-6 justify-center">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  onClick={() => {
                    setSelectedCategory(category);
                    const sp = new URLSearchParams(location.search);
                    if (category === 'all') {
                      sp.delete('category');
                    } else {
                      sp.set('category', category);
                    }
                    if (category !== 'Sales') {
                      setSelectedLevel('all');
                      sp.delete('level');
                    }
                    navigate({ search: `?${sp.toString()}` });
                  }}
                  className="capitalize"
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Level Filter (Sales only) */}
            {selectedCategory === 'Sales' && (
              <div className="flex flex-wrap gap-2 mb-8 justify-center">
                {['all','fundamentals','advanced','mastery'].map((level) => (
                  <Button
                    key={level}
                    variant={selectedLevel === level ? 'default' : 'outline'}
                    onClick={() => {
                      setSelectedLevel(level);
                      const sp = new URLSearchParams(location.search);
                      if (level === 'all') {
                        sp.delete('level');
                      } else {
                        sp.set('level', level);
                      }
                      navigate({ search: `?${sp.toString()}` });
                    }}
                    className="capitalize"
                  >
                    {level}
                  </Button>
                ))}
              </div>
            )}

            {/* Course Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover-scale h-full">
                    <div className="aspect-video bg-muted relative">
                      <img 
                        src={course.thumbnail} 
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          onClick={() => handleViewCourse(course.id)}
                          className="bg-white/20 backdrop-blur-sm hover-scale"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Preview
                        </Button>
                      </div>
                    </div>
                  
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary">{course.category}</Badge>
                      <Badge variant="outline">{course.difficulty}</Badge>
                    </div>
                    <CardTitle className="text-lg leading-tight">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
                      {course.description}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      <div className="text-sm text-muted-foreground">
                        by {course.instructor}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>{course.rating}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{course.students.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{course.duration}h</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {course.features.map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-primary">
                            ${course.price}
                          </span>
                          {course.originalPrice && (
                            <span className="text-sm text-muted-foreground line-through">
                              ${course.originalPrice}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewCourse(course.id)}>
                            View
                          </Button>
                          <Button size="sm" onClick={() => handlePurchaseCourse(course.id)}>
                            Enroll <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {filteredCourses.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No courses found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-primary text-primary-foreground py-16">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Start Learning?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of students advancing their careers with Recraft
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary">
                <Award className="h-5 w-5 mr-2" />
                Browse Certificates
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent">
                <Users className="h-5 w-5 mr-2" />
                For Teams
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default PublicCourseCatalog;
