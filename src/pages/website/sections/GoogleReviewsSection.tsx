
import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const googleReviews = [
  {
    name: "Johnmark Uzoaga",
    rating: 5,
    date: "June 2022",
    review: "Steady electricity, unlimited internet access, comfortable meeting rooms and training rooms large enough to contain 50 people. Located in one of the finest estates in Surulere. Worth it!"
  },
  {
    name: "Abiodun Ola",
    rating: 5,
    date: "November 2022",
    review: "Fine co-working space for startups. Located in the center of Lagos with easy access, friendly staff, constant electricity and very affordable."
  },
  {
    name: "Joshua Ononose",
    rating: 5,
    date: "August 2022",
    review: "Excellent workspace for staff training. Perfect customer care service too. Will definitely be going back there again."
  },
  {
    name: "Sarumi Ridwan",
    rating: 5,
    date: "February 2023",
    review: "Amazing experience bonding with my team at Workcentral. The environment is clean, calm and very conducive."
  }
];

const GoogleReviewsSection = () => {
  return (
    <section className="section-padding bg-white">
      <div className="container mx-auto">
        <div className="flex items-center justify-center mb-8">
          <img 
            src="/lovable-uploads/google-reviews-logo.png" 
            alt="Google Reviews" 
            className="h-8 mr-3"
            onError={(e) => {
              // Fallback if image doesn't load
              e.currentTarget.style.display = 'none';
            }}
          />
          <h2 className="heading-2 text-center">What Our Customers Say</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {googleReviews.map((review, index) => (
            <div 
              key={index}
              className={cn(
                "glass-card p-6 flex flex-col h-full",
                "transform transition-all duration-300",
                "hover:shadow-lg hover:-translate-y-1"
              )}
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-brand-gray rounded-full flex items-center justify-center mr-3">
                  <span className="text-lg font-bold">{review.name.charAt(0)}</span>
                </div>
                <div>
                  <h4 className="font-medium">{review.name}</h4>
                  <p className="text-xs text-muted-foreground">{review.date}</p>
                </div>
              </div>
              
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i}
                    className={cn(
                      "w-4 h-4 mr-1",
                      i < review.rating ? "fill-brand-yellow text-brand-yellow" : "text-gray-300"
                    )}
                  />
                ))}
              </div>
              
              <p className="text-muted-foreground text-sm flex-grow">"{review.review}"</p>
              
              <div className="flex items-center mt-4">
                <img 
                  src="/lovable-uploads/google-icon.png" 
                  alt="Google" 
                  className="h-5 mr-2"
                  onError={(e) => {
                    // Fallback text if image doesn't load
                    e.currentTarget.outerHTML = '<span class="text-xs font-medium">Posted on Google</span>';
                  }}
                />
                <span className="text-xs">Posted on Google</span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-center mt-10">
          <a 
            href="https://www.google.com/search?q=workcentral+nigeria+reviews" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            View all Google Reviews
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 7l10 10M7 17V7h10"/>
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default GoogleReviewsSection;
