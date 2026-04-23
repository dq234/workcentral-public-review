import React from 'react';
import SocialMediaClientSurvey from '../app/tools/marketing/SocialMediaClientSurvey';

const SocialMediaSurvey: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Social Media Discovery Survey
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Help us understand your business and social media goals so we can create the perfect strategy for you.
          </p>
        </div>
        
        <SocialMediaClientSurvey />
        
        <div className="text-center mt-12 text-sm text-muted-foreground">
          <p>
            Questions? Contact us at{" "}
            <a href="mailto:bookings@workcentral.io" className="text-primary hover:underline">
              bookings@workcentral.io
            </a>{" "}
            or call{" "}
            <a href="tel:+2347043303377" className="text-primary hover:underline">
              +234 7043303377
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaSurvey;