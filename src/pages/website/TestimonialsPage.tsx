
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Star, Quote, Building, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const TestimonialsPage = () => {
  const testimonials = [
    {
      name: "Adebayo Johnson",
      company: "TechStart Lagos",
      role: "CEO & Founder",
      image: "/api/placeholder/80/80",
      rating: 5,
      content: "WorkCentral's virtual office service has been instrumental in establishing our business presence in Lagos. The professional address and mail handling service is top-notch.",
      service: "Virtual Office"
    },
    {
      name: "Sarah Okafor", 
      company: "Digital Marketing Pro",
      role: "Managing Director",
      image: "/api/placeholder/80/80",
      rating: 5,
      content: "The meeting rooms are perfect for client presentations. Professional setup, great location, and the booking process is seamless. Highly recommended!",
      service: "Meeting Rooms"
    },
    {
      name: "Michael Chen",
      company: "InnovateLab",
      role: "Operations Manager", 
      image: "/api/placeholder/80/80",
      rating: 5,
      content: "Having a physical office at WorkCentral has transformed our productivity. The facilities are excellent and the support team is always helpful.",
      service: "Physical Office"
    },
    {
      name: "Grace Nnenna",
      company: "Consulting Plus",
      role: "Principal Consultant",
      image: "/api/placeholder/80/80", 
      rating: 5,
      content: "The business setup service saved us months of paperwork and confusion. Professional, efficient, and they handled everything from CAC registration to tax setup.",
      service: "Business Setup"
    },
    {
      name: "David Okonkwo",
      company: "E-commerce Solutions",
      role: "Founder",
      image: "/api/placeholder/80/80",
      rating: 5,
      content: "As a growing e-commerce business, the virtual office gives us credibility with a prestigious address, while keeping our overhead costs manageable.",
      service: "Virtual Office"
    },
    {
      name: "Linda Ezekiel",
      company: "Creative Agency Ltd",
      role: "Creative Director",
      image: "/api/placeholder/80/80",
      rating: 5,
      content: "Our team loves the collaborative environment. The office space is modern, well-equipped, and in a prime location. It's perfect for our creative work.",
      service: "Physical Office"
    }
  ];

  const stats = [
    { number: "500+", label: "Happy Clients" },
    { number: "50+", label: "Companies Launched" },
    { number: "98%", label: "Client Satisfaction" },
    { number: "24/7", label: "Support Available" }
  ];

  return (
    <>
      <Helmet>
        <title>Client Testimonials & Success Stories | WorkCentral</title>
        <meta name="description" content="Read success stories from WorkCentral clients. See how our workspace solutions and business services have helped companies grow across Nigeria." />
        <meta name="keywords" content="WorkCentral reviews, client testimonials, business success stories, workspace solutions Nigeria" />
        <link rel="canonical" href="https://workcentral.io/testimonials" />
        <meta property="og:title" content="Client Testimonials & Success Stories - WorkCentral" />
        <meta property="og:description" content="Read success stories from WorkCentral clients across Nigeria." />
        <meta property="og:url" content="https://workcentral.io/testimonials" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-teal-600 to-teal-800 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Client Success Stories
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Discover how WorkCentral has helped businesses across Nigeria establish, 
                grow, and succeed with our workspace solutions.
              </p>
              <div className="flex items-center justify-center gap-6 mb-8">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-lg font-semibold">4.9/5 Average Rating</span>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {stats.map((stat, index) => (
                <div key={index}>
                  <div className="text-3xl md:text-4xl font-bold text-teal-600 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Grid */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">What Our Clients Say</h2>
              <p className="text-lg text-gray-600">
                Real stories from real businesses that chose WorkCentral
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <img 
                        src={testimonial.image} 
                        alt={testimonial.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{testimonial.name}</h3>
                        <p className="text-sm text-gray-600">{testimonial.role}</p>
                        <p className="text-sm text-teal-600 font-medium">{testimonial.company}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>

                    <div className="relative mb-4">
                      <Quote className="h-8 w-8 text-gray-300 absolute -top-2 -left-2" />
                      <p className="text-gray-700 italic pl-6">{testimonial.content}</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full">
                        {testimonial.service}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Video Testimonials Section */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Video Testimonials</h2>
              <p className="text-lg text-gray-600">
                Hear directly from our clients about their WorkCentral experience
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-600">Click to play video</p>
                  </div>
                </div>
                <h3 className="font-semibold mb-1">TechStart Lagos Success Story</h3>
                <p className="text-sm text-gray-600">How virtual office helped a startup grow</p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-600">Click to play video</p>
                  </div>
                </div>
                <h3 className="font-semibold mb-1">Creative Agency Transformation</h3>
                <p className="text-sm text-gray-600">From home office to professional workspace</p>
              </div>
            </div>
          </div>
        </section>

        {/* Case Studies Preview */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Detailed Case Studies</h2>
              <p className="text-lg text-gray-600">
                In-depth looks at how our services transformed businesses
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Building className="h-8 w-8 text-teal-600" />
                    <div>
                      <h3 className="font-semibold">E-commerce Startup Growth</h3>
                      <p className="text-sm text-gray-600">From idea to ₦50M revenue</p>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4">
                    Learn how an e-commerce startup used our virtual office and business 
                    setup services to establish credibility and scale rapidly.
                  </p>
                  <Button variant="outline" className="w-full">
                    Read Full Case Study
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Users className="h-8 w-8 text-teal-600" />
                    <div>
                      <h3 className="font-semibold">Consulting Firm Expansion</h3>
                      <p className="text-sm text-gray-600">Scaling across 3 cities</p>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4">
                    Discover how a consulting firm used our network to establish 
                    presence in Lagos, Abuja, and Port Harcourt simultaneously.
                  </p>
                  <Button variant="outline" className="w-full">
                    Read Full Case Study
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-teal-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Write Your Success Story?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join hundreds of successful businesses that chose WorkCentral for their workspace needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contact">Start Your Journey</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-teal-600" asChild>
                <Link to="/services">Explore Services</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default TestimonialsPage;
