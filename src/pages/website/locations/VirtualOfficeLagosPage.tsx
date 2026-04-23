
import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { LocalSEOSchema } from '@/components/seo/LocalSEOSchema';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import UrgencyIndicator from '@/components/conversion/UrgencyIndicators';
import ConversionOptimizer from '@/components/conversion/ConversionOptimizer';
import { MapPin, Clock, Shield } from 'lucide-react';
import { SITE_URL } from '@/config/urls';

const VirtualOfficeLagosPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "Why choose Lagos for your virtual office?",
      answer: "Lagos is Nigeria's commercial capital and Africa's largest economy. A virtual office here gives your business instant credibility and access to the largest market in Africa."
    },
    {
      question: "Can I register my company using a Lagos virtual office address?",
      answer: "Yes, our Lagos virtual office addresses are fully compliant for CAC company registration and meet all regulatory requirements for business licensing."
    },
    {
      question: "What areas in Lagos do you cover?",
      answer: "We provide virtual office services from our three Lagos hubs: Alaka Estate (HQ) in Surulere, Ogunlana Drive in Surulere, and Ilupeju — all well-connected business locations."
    },
    {
      question: "How does mail handling work?",
      answer: "We provide comprehensive mail management including receiving, sorting, scanning, and forwarding services. You can access your mail digitally or arrange for physical forwarding."
    },
    {
      question: "Are meeting rooms included with virtual office packages?",
      answer: "Yes, virtual office clients get access to professional meeting rooms and conference facilities in our Lagos locations on an hourly or daily basis."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Virtual Office Lagos",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    website: `${SITE_URL}/virtual-office-lagos`
  };

  const locations = [
    {
      name: "WorkCentral Alaka Estate Hub (HQ)",
      address: {
        streetAddress: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
        addressLocality: "Lagos",
        addressRegion: "Lagos State",
        addressCountry: "Nigeria"
      },
      geo: {
        latitude: 6.5024,
        longitude: 3.3580
      },
      telephone: "+234 7043303377",
      email: "bookings@workcentral.ng"
    }
  ];

  return (
    <ConversionOptimizer>
      <ComprehensiveSEO
        title="Virtual Office Lagos Nigeria | Business Registration in Lagos | WorkCentral"
        description="Get a prestigious virtual office address in Lagos Nigeria. Professional mail handling, meeting rooms, and business registration support in Africa's business capital. Launch your company in days, not months."
        keywords={[
          "virtual office lagos",
          "business address lagos",
          "virtual office nigeria",
          "business registration in lagos",
          "lagos business center",
          "professional address victoria island",
          "mail handling lagos",
          "virtual office services nigeria",
          "company registration lagos",
          "coworking in lagos"
        ]}
        canonicalUrl={`${SITE_URL}/virtual-office-lagos`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <LocalSEOSchema 
        locations={locations}
        businessName="WorkCentral"
        businessType="Virtual Office Services"
        description="Professional virtual office services in Lagos, Nigeria's commercial capital"
        website={SITE_URL}
        services={["Virtual Office", "Mail Handling", "Meeting Rooms"]}
      />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Locations', href: '/locations' },
            { name: 'Virtual Office Lagos', href: '/virtual-office-lagos' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Hero Section with Enhanced CTAs */}
            <div className="text-center mb-12">
              <div className="flex justify-center mb-4">
                <UrgencyIndicator type="countdown" value={10} />
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Virtual Office Services in Lagos
                <span className="block text-primary mt-2">Nigeria's Business Capital</span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-3xl mx-auto">
                Establish your business in Nigeria's commercial capital with our premium virtual office services in Lagos. <strong>Launch your company in days, not months</strong> - perfect for startups, SMEs, and international corporates.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4 mb-6">
                <EnhancedButton variant="cta" size="xl" className="min-w-[200px]">
                  <MapPin className="h-5 w-5 mr-2" />
                  Book Your Lagos Address
                </EnhancedButton>
                <EnhancedButton variant="outline" size="xl" className="min-w-[200px]">
                  <Clock className="h-5 w-5 mr-2" />
                  Schedule a Tour
                </EnhancedButton>
              </div>
              
              <div className="flex justify-center">
                <UrgencyIndicator type="limited-spots" />
              </div>
            </div>
            
            {/* Trust Indicators */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-12">
              <div className="flex flex-wrap justify-center items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <Shield className="h-4 w-4 text-green-600 mr-1" />
                  CAC Approved
                </div>
                <div className="flex items-center">
                  <Shield className="h-4 w-4 text-green-600 mr-1" />
                  10,000+ Businesses
                </div>
                <div className="flex items-center">
                  <Shield className="h-4 w-4 text-green-600 mr-1" />
                  Same Day Setup
                </div>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-primary">
                <h3 className="text-xl font-semibold mb-4">For Startups & SMEs</h3>
                <p className="text-muted-foreground mb-4">
                  Get a prestigious Lagos business address without the overhead costs. Perfect for startups looking to establish credibility quickly in Nigeria's business capital.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Instant business credibility in Lagos</li>
                  <li>✓ Cost-effective solution from ₦25,000/month</li>
                  <li>✓ Fast setup in 24 hours</li>
                  <li>✓ Business registration in Lagos support</li>
                </ul>
                <div className="mt-4">
                  <EnhancedButton variant="cta" size="lg" className="w-full">
                    Start Your Lagos Business
                  </EnhancedButton>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-secondary">
                <h3 className="text-xl font-semibold mb-4">For International Corporates</h3>
                <p className="text-muted-foreground mb-4">
                  Establish your Nigerian market presence with a premium Lagos address across our Surulere and Ilupeju hubs.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Premium business locations in Lagos</li>
                  <li>✓ Complete mail management service</li>
                  <li>✓ Local business support & compliance</li>
                  <li>✓ Coworking in Lagos access included</li>
                </ul>
                <div className="mt-4">
                  <EnhancedButton variant="outline" size="lg" className="w-full">
                    Expand to Lagos Market
                  </EnhancedButton>
                </div>
              </div>
            </div>

            {/* Enhanced CTA Section */}
            <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-secondary/5 p-8 rounded-xl text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/5 rounded-full translate-y-12 -translate-x-12"></div>
              
              <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-4">Launch Your Lagos Presence Today</h2>
                <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Join thousands of businesses using our virtual office services in Nigeria's business capital. <strong>Special launch offer: 20% off first 3 months</strong>
                </p>
                
                <div className="flex flex-col sm:flex-row justify-center gap-4 mb-6">
                  <EnhancedButton 
                    variant="urgent" 
                    size="xl"
                    className="min-w-[250px]"
                  >
                    Get Started - Launch in Days
                  </EnhancedButton>
                  <EnhancedButton variant="outline" size="xl" className="min-w-[200px]">
                    Call +234 201 888 0236
                  </EnhancedButton>
                </div>
                
                <p className="text-sm text-gray-600">
                  ✓ No setup fees ✓ Cancel anytime ✓ 30-day money-back guarantee
                </p>
              </div>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="virtual-office-lagos" />
        
        <ServiceFAQSection 
          title="Virtual Office Lagos FAQs"
          faqs={faqs}
          serviceName="virtual office in Lagos"
        />
      </div>
    </ConversionOptimizer>
  );
};

export default VirtualOfficeLagosPage;
