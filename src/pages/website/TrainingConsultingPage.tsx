
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BookOpen, 
  Check, 
  BriefcaseBusiness, 
  TrendingUp, 
  Users, 
  Lightbulb, 
  Brain, 
  Bot, 
  GraduationCap,
  BarChart
} from 'lucide-react';
import AIFeaturesSection from './training-consulting/AIFeaturesSection';
import PlatformOverviewSection from './training-consulting/PlatformOverviewSection';
import CourseCategoriesSection from './training-consulting/CourseCategoriesSection';

const TrainingConsultingPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background pt-16 pb-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
            Recraft: AI-Powered Training & Consulting
          </h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto text-muted-foreground">
            Next-generation learning platform with AI-driven personalization, business consulting integration, and interactive mentorship.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" asChild>
              <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                <BookOpen className="mr-2 h-5 w-5" /> Access Learning Portal
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/contact">
                Request Custom Training
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Platform Overview Section */}
      <PlatformOverviewSection />

      {/* AI Features Section */}
      <AIFeaturesSection />

      {/* Services Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Comprehensive Services</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              From personalized training to strategic business consulting, we offer a complete suite of services to help your organization thrive.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Business Consulting */}
            <Card className="transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BriefcaseBusiness className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Business Consulting</CardTitle>
                <CardDescription>
                  AI-powered business insights and strategic guidance to optimize operations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>AI-generated consulting frameworks</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Business process optimization</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Strategic planning and execution</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Performance tracking dashboards</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/contact">
                    Request Consultation
                  </Link>
                </Button>
              </CardFooter>
            </Card>
            
            {/* Professional Development */}
            <Card className="transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Professional Development</CardTitle>
                <CardDescription>
                  Personalized learning paths and skill development programs.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>AI-powered skill gap analysis</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Technical & soft skills training</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Industry-recognized certifications</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Interactive learning experiences</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                  <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                    Explore Programs
                  </a>
                </Button>
              </CardFooter>
            </Card>
            
            {/* Leadership Training */}
            <Card className="transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Leadership Development</CardTitle>
                <CardDescription>
                  Develop effective leaders with AI-enhanced coaching and mentorship.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Executive coaching & mentorship</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Team building & management</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Decision-making frameworks</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Strategic leadership vision</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/contact">
                    Learn More
                  </Link>
                </Button>
              </CardFooter>
            </Card>
            
            {/* Corporate Training */}
            <Card className="transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BarChart className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Corporate Training</CardTitle>
                <CardDescription>
                  Customized enterprise training solutions with HR integration.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Workforce upskilling programs</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Onboarding automation</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>Compliance & certification tracking</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="h-4 w-4 text-primary mr-2" />
                    <span>White-labeled training platform</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/contact">
                    Request Demo
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Course Categories Section */}
      <CourseCategoriesSection />

      {/* Learning Platform Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="md:w-1/2">
              <h2 className="text-3xl font-bold mb-6">Our AI-Powered Learning Platform</h2>
              <p className="text-lg mb-6 text-muted-foreground">
                Experience our next-generation learning management system designed to revolutionize training and professional development.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <div className="mr-3 mt-1">
                    <Check className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <strong>Personalized Learning Paths</strong>
                    <p className="text-muted-foreground">AI tailors courses to your specific needs and career goals</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="mr-3 mt-1">
                    <Check className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <strong>Interactive AI Tutors</strong>
                    <p className="text-muted-foreground">Get real-time assistance and feedback from AI-powered mentors</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="mr-3 mt-1">
                    <Check className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <strong>Industry-Recognized Certifications</strong>
                    <p className="text-muted-foreground">Earn blockchain-verified credentials to advance your career</p>
                  </div>
                </li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild>
                  <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                    Access Learning Portal
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/contact">
                    Request Custom Training
                  </Link>
                </Button>
              </div>
            </div>
            <div className="md:w-1/2 mt-8 md:mt-0">
              <div className="rounded-lg border bg-card shadow-sm overflow-hidden">
                <div className="p-1 bg-primary/10">
                  <div className="flex items-center px-3 py-2">
                    <div className="flex space-x-2">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="mx-auto text-sm text-muted-foreground">learning.recraft.ng</div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="h-8 bg-muted rounded-md w-3/4"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded-md"></div>
                      <div className="h-4 bg-muted rounded-md w-5/6"></div>
                    </div>
                    <div className="flex gap-3">
                      <div className="h-10 bg-primary/20 rounded-md w-1/3"></div>
                      <div className="h-10 bg-primary/10 rounded-md w-1/3"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <div className="h-10 bg-muted rounded-md w-1/4"></div>
                        <div className="h-10 bg-muted rounded-md w-1/4"></div>
                      </div>
                      <div className="flex justify-between">
                        <div className="h-10 bg-muted rounded-md w-1/4"></div>
                        <div className="h-10 bg-muted rounded-md w-1/4"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TrainingConsultingPage;
