
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Users, Award, TrendingUp, Clock, Shield } from 'lucide-react';

const CompanyStorySection: React.FC = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-4">Who We Are</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            A team of business experts dedicated to providing comprehensive business solutions that help entrepreneurs succeed.
          </p>
          <div className="mt-6">
            <Button size="lg" className="font-semibold" asChild>
              <Link to="/about">
                Learn More About Our Story
              </Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-12 items-center mt-10">
          <div className="md:w-1/2">
            <h3 className="text-2xl font-bold mb-6">Our Mission</h3>
            <p className="text-lg text-muted-foreground mb-6">
              We're passionate about helping entrepreneurs succeed. 
              Since our founding, we've supported thousands of businesses from formation 
              to growth with our integrated suite of services.
            </p>
            <p className="text-lg text-muted-foreground mb-8">
              Our mission is to simplify the business setup process, providing entrepreneurs 
              with all the tools and support they need in one place.
            </p>
          </div>
          
          <div className="md:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-primary/5 p-6 rounded-lg">
              <Users className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Expert Team</h3>
              <p className="text-muted-foreground">
                Our professionals bring decades of experience in business formation, 
                operations, and growth strategies.
              </p>
            </div>
            
            <div className="bg-primary/5 p-6 rounded-lg">
              <Award className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Proven Results</h3>
              <p className="text-muted-foreground">
                Thousands of successful businesses launched with our comprehensive services.
              </p>
            </div>
            
            <div className="bg-primary/5 p-6 rounded-lg">
              <TrendingUp className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Integrated Solutions</h3>
              <p className="text-muted-foreground">
                From business registration to virtual offices and digital tools, 
                everything is integrated for a seamless experience.
              </p>
            </div>

            <div className="bg-primary/5 p-6 rounded-lg">
              <Shield className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Trusted Partner</h3>
              <p className="text-muted-foreground">
                We're committed to your success with ongoing support and expert guidance at every step.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompanyStorySection;
