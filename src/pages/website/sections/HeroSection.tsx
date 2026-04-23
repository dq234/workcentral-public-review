
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowRight } from 'lucide-react';
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import { NetworkAwareImage } from "@/components/performance/NetworkAwareImage";
import HeroAvailabilityChecker from "@/components/hero/HeroAvailabilityChecker";
import AwardBadge from "@/components/shared/AwardBadge";
import heroImage from "@/assets/hero-business-workspace.jpg";

const HeroSection = () => {
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleGoToDashboard = () => {
    redirectToDashboard();
  };

  return (
    <section className="relative bg-gradient-to-b from-primary/10 to-background pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-20 md:pb-24 overflow-hidden">
      {/* Hero Background Image */}
      <div className="absolute inset-0 z-0">
        <NetworkAwareImage
          src={heroImage}
          alt="Modern business workspace in Nigeria with professionals collaborating"
          className="w-full h-full object-cover opacity-40"
          priority={true}
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background/80 to-background/95" />
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-5xl mx-auto animate-fade-in">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight animate-fade-in" style={{ animationDelay: "100ms" }}>
            Nigeria's Premier Workspace & Business Growth Partner
            <span className="block text-primary mt-2 animate-fade-in" style={{ animationDelay: "200ms" }}>Book. Work. Grow.</span>
          </h1>
          
          <p className="text-lg sm:text-xl md:text-2xl mb-6 max-w-4xl mx-auto text-muted-foreground px-4 animate-fade-in" style={{ animationDelay: "250ms" }}>
            Premium private offices, meeting & training rooms, virtual offices, and recruitment solutions. 
            Trusted by <strong>10,000+ businesses</strong> across Lagos, Abuja, and Nigeria.
          </p>

          <div className="mb-8 animate-fade-in" style={{ animationDelay: "300ms" }}>
            <HeroAvailabilityChecker />
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4 mb-8 animate-fade-in" style={{ animationDelay: "300ms" }}>
            {user ? (
              <>
                <Button size="lg" onClick={handleGoToDashboard} className="w-full sm:w-auto text-lg">
                  Access Your Dashboard <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto text-lg">
                  <Link to="/services/meeting-training-rooms">
                    Book a Meeting Room
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" asChild className="w-full sm:w-auto text-lg">
                  <Link to="/book">
                    Book A Space Now <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto text-lg">
                  <Link to="/spaces">
                    Explore Our Spaces
                  </Link>
                </Button>
              </>
            )}
          </div>

          <div className="flex flex-col items-center gap-3 animate-fade-in" style={{ animationDelay: "300ms" }}>
            <AwardBadge variant="inline" />
            <p className="text-sm text-muted-foreground">⭐ Rated 4.9/5 by Nigerian businesses | 🏢 Premium Locations in Lagos & Abuja | 💼 Flexible Terms</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
