
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    name: "Sarah Johnson",
    company: "Tech Innovators Ltd",
    text: "Workcentral made starting my business incredibly simple. The AI-powered setup process saved me weeks of work."
  },
  {
    name: "Michael Chang",
    company: "Digital Solutions Co",
    text: "The community and networking opportunities at Workcentral have been invaluable for our business growth."
  },
  {
    name: "Lisa Martinez",
    company: "Creative Studios",
    text: "The virtual office solution is perfect for our remote team. Professional address and mail handling make everything easier."
  },
  {
    name: "David Wilson",
    company: "Future Finance",
    text: "The AI-powered tools and automated compliance features have transformed how we manage our business operations."
  },
  {
    name: "Emma Rodriguez",
    company: "Global Ventures",
    text: "Outstanding support and a fantastic community. Workcentral has been instrumental in our international expansion."
  }
];

const TestimonialsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsToShow = 3;
  const maxIndex = testimonials.length - itemsToShow;

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
    <section className="section-padding">
      <div className="container mx-auto">
        <h2 className="heading-2 text-center mb-12">What Our Clients Say</h2>
        <div className="relative">
          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * (100 / itemsToShow)}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div 
                  key={index}
                  className="w-full md:w-1/3 flex-shrink-0 px-4"
                >
                  <div className="glass-card p-8 h-full">
                    <p className="text-lg mb-4 italic">"{testimonial.text}"</p>
                    <div>
                      <p className="font-bold">{testimonial.name}</p>
                      <p className="text-muted-foreground">{testimonial.company}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Navigation Buttons */}
          <div className="flex justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={prevSlide}
              disabled={currentIndex === 0}
              className="rounded-full"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={nextSlide}
              disabled={currentIndex === maxIndex}
              className="rounded-full"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
