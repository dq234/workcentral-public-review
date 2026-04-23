
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Star } from 'lucide-react';

interface Testimonial {
  id: string;
  name: string;
  company: string;
  position: string;
  content: string;
  rating: number;
  location: string;
  service: string;
  date: string;
}

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  serviceName: string;
  title?: string;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  testimonials,
  serviceName,
  title = "What Our Clients Say"
}) => {
  const testimonialSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": `${serviceName} Testimonials`,
    "itemListElement": testimonials.map((testimonial, index) => ({
      "@type": "Review",
      "position": index + 1,
      "author": {
        "@type": "Person",
        "name": testimonial.name
      },
      "reviewBody": testimonial.content,
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": testimonial.rating,
        "bestRating": 5
      },
      "datePublished": testimonial.date,
      "itemReviewed": {
        "@type": "Service",
        "name": serviceName,
        "provider": {
          "@type": "Organization",
          "name": "WorkCentral"
        }
      }
    }))
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(testimonialSchema)}
        </script>
      </Helmet>
      
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-2">{title}</h2>
            <p className="text-center text-muted-foreground mb-12">
              See why businesses trust WorkCentral for their {serviceName} needs
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial) => (
                <div 
                  key={testimonial.id}
                  className="bg-white p-6 rounded-lg shadow-lg border border-gray-100"
                >
                  <div className="flex items-center mb-4">
                    {renderStars(testimonial.rating)}
                  </div>
                  
                  <blockquote className="text-muted-foreground mb-4 italic">
                    "{testimonial.content}"
                  </blockquote>
                  
                  <div className="border-t pt-4">
                    <div className="font-semibold text-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.position} at {testimonial.company}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {testimonial.location} • {testimonial.service}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default TestimonialsSection;
