
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Check, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Award, 
  Clock, 
  Star,
  TrendingUp,
  Target,
  Brain,
  Lightbulb,
  Calendar,
  ChevronRight,
  ExternalLink,
  Play
} from 'lucide-react';
import { useAuth } from "@/hooks/useAuth";

const TrainingConsultingPage = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: <Brain className="h-6 w-6" />,
      title: "AI-Powered Learning",
      description: "Personalized learning paths with AI tutors and adaptive content"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Expert Instructors",
      description: "Industry professionals with real-world experience"
    },
    {
      icon: <Award className="h-6 w-6" />,
      title: "Certified Programs",
      description: "Industry-recognized certifications and credentials"
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: "Flexible Scheduling",
      description: "Self-paced learning with live session options"
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Practical Focus",
      description: "Real-world projects and hands-on experience"
    },
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "Career Growth",
      description: "Skills that directly impact your career advancement"
    }
  ];

  const programs = [
    {
      category: "Business Development",
      courses: [
        "Strategic Planning & Execution",
        "Market Analysis & Research",
        "Financial Planning & Management",
        "Leadership Development"
      ],
      duration: "8-12 weeks",
      level: "Intermediate",
      price: "₦150,000"
    },
    {
      category: "Digital Marketing",
      courses: [
        "Social Media Marketing",
        "Content Strategy & Creation",
        "SEO & SEM Optimization",
        "Email Marketing Automation"
      ],
      duration: "6-8 weeks",
      level: "Beginner",
      price: "₦95,000"
    },
    {
      category: "Technology Skills",
      courses: [
        "Web Development Fundamentals",
        "Data Analysis & Visualization",
        "Digital Tools Mastery",
        "Cybersecurity Basics"
      ],
      duration: "10-14 weeks",
      level: "Beginner to Advanced",
      price: "₦200,000"
    },
    {
      category: "Professional Skills",
      courses: [
        "Project Management",
        "Public Speaking & Presentation",
        "Negotiation & Communication",
        "Time Management & Productivity"
      ],
      duration: "4-6 weeks",
      level: "All Levels",
      price: "₦75,000"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Marketing Manager",
      company: "TechCorp",
      content: "The digital marketing program transformed how I approach campaigns. The AI-powered insights were game-changing.",
      rating: 5
    },
    {
      name: "Michael Chen",
      role: "Startup Founder",
      company: "InnovateLab",
      content: "The business development course gave me the framework I needed to scale my startup successfully.",
      rating: 5
    },
    {
      name: "Aisha Okafor",
      role: "HR Director",
      company: "Global Solutions",
      content: "Professional skills training helped our entire team become more effective. Highly recommend!",
      rating: 5
    }
  ];

  const stats = [
    { number: "5,000+", label: "Students Trained" },
    { number: "95%", label: "Job Placement Rate" },
    { number: "200+", label: "Corporate Clients" },
    { number: "50+", label: "Expert Instructors" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Professional Training & Consulting Services | WorkCentral</title>
        <meta name="description" content="Transform your career with WorkCentral's comprehensive training programs. AI-powered learning, expert instructors, and industry-recognized certifications." />
        <meta name="keywords" content="professional training, business consulting, online courses, career development, certification programs, corporate training" />
      </Helmet>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20">
              🚀 New: AI-Powered Learning Platform
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Transform Your Career with 
              <span className="text-primary"> Expert Training</span>
            </h1>
            <p className="text-xl mb-8 text-muted-foreground max-w-3xl mx-auto">
              Unlock your potential with our comprehensive training programs. From business development to digital skills, 
              we provide the knowledge and certifications you need to excel in today's competitive market.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
              {user ? (
                <>
                  <Button size="lg" asChild className="text-lg px-8 py-6">
                    <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                      <BookOpen className="mr-2 h-5 w-5" />
                      Access Learning Portal
                    </a>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6">
                    <Link to="/app/services/training">
                      View My Courses <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" asChild className="text-lg px-8 py-6">
                    <Link to="/auth?tab=signup">
                      Start Learning Today <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6">
                    <Link to="/contact?type=demo">
                      <Play className="mr-2 h-5 w-5" />
                      Watch Demo
                    </Link>
                  </Button>
                </>
              )}
            </div>

            <div className="flex justify-center items-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>Industry Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>Expert Instructors</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>Flexible Learning</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose Our Training Programs</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Our comprehensive approach combines cutting-edge technology with proven teaching methods 
              to deliver exceptional learning experiences.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="transition-all hover:shadow-lg hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Training Programs Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Training Programs</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Choose from our comprehensive range of training programs designed to boost your career 
              and business success.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {programs.map((program, index) => (
              <Card key={index} className="transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="flex justify-between items-start mb-4">
                    <CardTitle className="text-xl text-primary">{program.category}</CardTitle>
                    <Badge variant="outline">{program.level}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>{program.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      <span className="font-semibold text-primary">{program.price}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {program.courses.map((course, courseIndex) => (
                      <li key={courseIndex} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{course}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="flex gap-3">
                    {user ? (
                      <Button className="flex-1" asChild>
                        <Link to="/app/services/training">
                          Enroll Now <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    ) : (
                      <Button className="flex-1" asChild>
                        <Link to="/auth?tab=signup">
                          Enroll Now <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    <Button variant="outline" asChild>
                      <Link to="/contact">
                        Learn More
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">What Our Students Say</h2>
            <p className="text-lg text-muted-foreground">
              Don't just take our word for it - hear from our successful graduates
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="transition-all hover:shadow-lg">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4 italic">"{testimonial.content}"</p>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Platform Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="lg:w-1/2">
              <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20">
                🤖 AI-Powered Platform
              </Badge>
              <h2 className="text-3xl font-bold mb-6">Experience Next-Generation Learning</h2>
              <p className="text-lg mb-6 text-muted-foreground">
                Our AI-powered learning management system adapts to your learning style, 
                provides personalized recommendations, and tracks your progress in real-time.
              </p>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-1 mt-1">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <strong>Adaptive Learning Paths</strong>
                    <p className="text-muted-foreground">AI analyzes your progress and adjusts content difficulty</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-1 mt-1">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <strong>Interactive AI Tutors</strong>
                    <p className="text-muted-foreground">Get instant help and explanations 24/7</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-1 mt-1">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <strong>Skill Gap Analysis</strong>
                    <p className="text-muted-foreground">Identify areas for improvement and get targeted recommendations</p>
                  </div>
                </li>
              </ul>
              
              <Button size="lg" asChild>
                <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-5 w-5" />
                  Explore Learning Platform
                </a>
              </Button>
            </div>
            
            <div className="lg:w-1/2">
              <div className="relative">
                <div className="bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl p-8">
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold">Digital Marketing Mastery</div>
                        <div className="text-sm text-muted-foreground">Progress: 75% Complete</div>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Module 1: Social Media Strategy</span>
                        <Check className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Module 2: Content Creation</span>
                        <Check className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Module 3: Analytics & Optimization</span>
                        <div className="w-4 h-4 rounded-full bg-primary animate-pulse"></div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-100 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-medium">AI Recommendation</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Based on your performance, consider reviewing video content creation techniques before proceeding.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Career?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of professionals who have advanced their careers through our training programs. 
            Start your journey today!
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            {user ? (
              <>
                <Button size="lg" variant="secondary" asChild className="text-lg px-8 py-6">
                  <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                    Access Learning Portal
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6 bg-transparent border-white text-white hover:bg-white hover:text-primary">
                  <Link to="/contact">
                    Get Custom Training Plan
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" variant="secondary" asChild className="text-lg px-8 py-6">
                  <Link to="/auth?tab=signup">
                    Start Free Trial
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6 bg-transparent border-white text-white hover:bg-white hover:text-primary">
                  <Link to="/contact">
                    Schedule Consultation
                  </Link>
                </Button>
              </>
            )}
          </div>
          
          <div className="mt-8 text-sm opacity-75">
            🎓 Free trial includes access to 3 courses • No credit card required
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>
          
          <div className="max-w-3xl mx-auto space-y-6">
            {[
              {
                question: "How long do the courses take to complete?",
                answer: "Course duration varies from 4-14 weeks depending on the program. All courses are self-paced with optional live sessions."
              },
              {
                question: "Do I get a certificate upon completion?",
                answer: "Yes! All our programs include industry-recognized certificates that you can add to your LinkedIn profile and resume."
              },
              {
                question: "Can I access courses on mobile devices?",
                answer: "Absolutely! Our learning platform is fully responsive and includes dedicated mobile apps for iOS and Android."
              },
              {
                question: "Is there support available during the course?",
                answer: "Yes, you'll have access to AI tutors 24/7, plus scheduled sessions with human instructors and peer support groups."
              },
              {
                question: "What if I'm not satisfied with a course?",
                answer: "We offer a 30-day money-back guarantee. If you're not completely satisfied, we'll provide a full refund."
              }
            ].map((faq, index) => (
              <Card key={index} className="transition-all hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    {faq.question}
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default TrainingConsultingPage;
