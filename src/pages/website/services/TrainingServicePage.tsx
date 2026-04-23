
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, BookOpen, Users, Award, CheckCircle, Star, Clock, Globe, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NetworkAwareImage } from '@/components/performance/NetworkAwareImage';
import trainingHeroImage from '@/assets/training-hero.jpg';
import { useTypewriter } from '@/hooks/useTypewriter';

const TrainingServicePage = () => {
  const navigate = useNavigate();
  const { displayText } = useTypewriter({
    texts: ['Corporate Training Programs', 'Professional Certifications', 'Skills That Drive Results']
  });

  const handleGetStarted = () => {
    navigate('/learn');
  };

  const trainingTypes = [
    {
      icon: BookOpen,
      title: "Corporate Training",
      description: "Customized training programs designed to enhance your team's skills and productivity.",
      features: ["Leadership development", "Technical skills training", "Soft skills enhancement", "Industry-specific programs"]
    },
    {
      icon: Users,
      title: "Professional Workshops",
      description: "Interactive workshops covering essential business and professional skills.",
      features: ["Project management", "Communication skills", "Digital marketing", "Financial literacy"]
    },
    {
      icon: Award,
      title: "Certification Programs",
      description: "Industry-recognized certification courses to advance careers and expertise.",
      features: ["Professional certifications", "Skills assessment", "Career progression", "Continuing education"]
    }
  ];

  const popularCourses = [
    {
      title: "Digital Marketing Mastery",
      duration: "6 weeks",
      level: "Intermediate",
      price: "₦150,000",
      rating: 4.9,
      students: 245
    },
    {
      title: "Project Management Professional",
      duration: "8 weeks",
      level: "Advanced",
      price: "₦200,000",
      rating: 4.8,
      students: 189
    },
    {
      title: "Financial Analysis & Planning",
      duration: "4 weeks",
      level: "Beginner",
      price: "₦120,000",
      rating: 4.7,
      students: 156
    },
    {
      title: "Leadership Excellence Program",
      duration: "12 weeks",
      level: "Advanced",
      price: "₦300,000",
      rating: 4.9,
      students: 98
    }
  ];

  const benefits = [
    {
      icon: Globe,
      title: "Flexible Learning",
      description: "Online, in-person, and hybrid learning options to fit your schedule"
    },
    {
      icon: Award,
      title: "Certified Instructors",
      description: "Learn from industry experts with real-world experience"
    },
    {
      icon: Users,
      title: "Peer Networking",
      description: "Connect with professionals from diverse industries and backgrounds"
    },
    {
      icon: Clock,
      title: "Lifetime Access",
      description: "Access course materials and updates for continued learning"
    }
  ];

  const testimonials = [
    {
      name: "David Okafor",
      title: "Operations Manager",
      company: "LogisticsPlus Nigeria",
      content: "The project management course transformed how I lead my team. Highly practical and immediately applicable.",
      rating: 5
    },
    {
      name: "Funmi Adebayo",
      title: "Marketing Director",
      company: "BrandWorks Agency",
      content: "Excellent training with real-world case studies. The instructors are top-notch professionals.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        {/* Background Image */}
        <div className="absolute inset-0">
          <NetworkAwareImage
            src={trainingHeroImage}
            alt="Professional training environment with business people in modern conference room"
            className="w-full h-full object-cover opacity-40"
            priority={true}
          />
        </div>

        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
        </div>

        {/* Floating Trust Badges */}
        <div className="absolute top-20 right-10 hidden lg:block animate-float">
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-sm font-medium">4.9/5 Rating</span>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="absolute bottom-20 left-10 hidden lg:block animate-float" style={{ animationDelay: '1.5s' }}>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">2,000+ Graduates</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="relative z-10 container mx-auto px-4 pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-20 md:pb-24">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-tight">
                <span className="text-gradient bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  {displayText}
                  <span className="animate-pulse">|</span>
                </span>
              </h1>
            </div>
            
            <div className="animate-fade-in" style={{ animationDelay: '150ms' }}>
              <p className="text-lg text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
                Develop new skills, earn certifications, and accelerate your professional growth 
                with our comprehensive training and development programs. Join thousands of professionals 
                who have transformed their careers through expert-led instruction.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto animate-fade-in" style={{ animationDelay: '200ms' }}>
              {[
                { number: '2,000+', label: 'Graduates', icon: <Users className="h-4 w-4" /> },
                { number: '50+', label: 'Courses', icon: <BookOpen className="h-4 w-4" /> },
                { number: '4.9/5', label: 'Rating', icon: <Star className="h-4 w-4" /> },
              ].map((stat, index) => (
                <Card key={index} className="premium-card border-0">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center mb-2 text-primary">{stat.icon}</div>
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="animate-fade-in" style={{ animationDelay: '250ms' }}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Button 
                  size="lg" 
                  onClick={handleGetStarted}
                  className="premium-button text-lg px-8 py-4 group"
                >
                  Browse Courses <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="text-lg px-8 py-4 border-primary/20 hover:bg-primary/5"
                  onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  View Programs
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Training Types Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Training Solutions
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From individual skill development to enterprise-wide training programs, 
              we offer flexible solutions for every learning need.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trainingTypes.map((type, index) => {
              const IconComponent = type.icon;
              return (
                <div key={index} className="bg-orange-50 p-8 rounded-xl hover:shadow-lg transition-shadow hover-scale">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-6 transition-colors">
                    <IconComponent className="h-6 w-6 text-orange-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{type.title}</h3>
                  <p className="text-gray-600 mb-6">{type.description}</p>
                  <ul className="space-y-2">
                    {type.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-700">
                        <CheckCircle className="h-4 w-4 text-orange-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Courses Section */}
      <section id="courses" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Popular Training Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explore our most in-demand courses designed to give you the skills employers are looking for.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularCourses.map((course, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-shadow hover-scale">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-orange-600 bg-orange-100 px-2 py-1 rounded">
                    {course.level}
                  </span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600">{course.rating}</span>
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.title}</h3>
                
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{course.students}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900">{course.price}</span>
                  <Button size="sm" className="bg-orange-600 hover:bg-orange-700 hover-scale">
                    Enroll Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Training Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience world-class training with practical applications and industry recognition.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <div key={index} className="text-center hover-scale">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 transition-colors hover:bg-orange-200">
                    <IconComponent className="h-8 w-8 text-orange-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Hear from professionals who have transformed their careers through our training programs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-sm">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-gray-600">{testimonial.title}, {testimonial.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-orange-600 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">
              Ready to Advance Your Career?
            </h2>
            <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto">
              Join thousands of professionals who have accelerated their careers through our training programs. 
              Start your learning journey today.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={handleGetStarted}
                className="text-lg px-8 py-4 hover-scale"
              >
                Browse All Courses <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-orange-600 hover-scale"
                onClick={() => window.location.href = 'tel:+2342018880236'}
              >
                Schedule Consultation
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
              <div className="flex flex-col items-center">
                <BookOpen className="h-8 w-8 mb-4 opacity-80" />
                <h3 className="font-semibold mb-2">Expert Curriculum</h3>
                <p className="opacity-80">Industry-relevant content</p>
              </div>
              <div className="flex flex-col items-center">
                <Award className="h-8 w-8 mb-4 opacity-80" />
                <h3 className="font-semibold mb-2">Recognized Certificates</h3>
                <p className="opacity-80">Boost your credentials</p>
              </div>
              <div className="flex flex-col items-center">
                <Users className="h-8 w-8 mb-4 opacity-80" />
                <h3 className="font-semibold mb-2">Career Support</h3>
                <p className="opacity-80">Ongoing mentorship</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TrainingServicePage;
