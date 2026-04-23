
import React from 'react';
import officeImage from '@/assets/office-location.jpg';

const StorySection = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Our Journey</h2>
            <p className="text-lg mb-4 text-muted-foreground">
              Workcentral was founded with a vision to revolutionize how businesses operate in Nigeria. 
              What began as a modest coworking space has evolved into a comprehensive ecosystem of business services.
            </p>
            <p className="text-lg mb-4 text-muted-foreground">
              Through economic challenges and rapid technological change, we've remained committed to our mission: 
              removing barriers to entrepreneurship and providing the resources businesses need to thrive.
            </p>
            <p className="text-lg text-muted-foreground">
              Today, we proudly serve thousands of businesses across Nigeria, from ambitious startups 
              to established enterprises, all seeking flexible, professional solutions to power their growth.
            </p>
          </div>
          <div className="relative h-80 rounded-lg overflow-hidden shadow-xl">
            <img 
              src={officeImage} 
              alt="WorkCentral Office Location in Lagos, Nigeria"
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default StorySection;
