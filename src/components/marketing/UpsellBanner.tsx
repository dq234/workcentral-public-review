import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Star, ArrowRight, Sparkles } from 'lucide-react';

interface UpsellBannerProps {
  currentService: string;
  className?: string;
}

const UpsellBanner: React.FC<UpsellBannerProps> = ({ currentService, className = "" }) => {
  const upsellOffers = {
    'virtual-office': {
      title: "Get More with Premium Virtual Office",
      subtitle: "Includes 4 hours of meeting room credits + priority mail handling monthly",
      savings: "Best value plan",
      cta: "View Premium Plan",
      link: "/services/virtual-office/subscribe?plan=premium&billing=monthly",
      highlight: "Recommended"
    },
    'physical-office': {
      title: "All-Inclusive Workspace Solution",
      subtitle: "Add Virtual Office services to expand your business presence to multiple locations",
      savings: "Starting from ₦15,000/month",
      cta: "Add Virtual Address",
      link: "/services/virtual-office?upgrade=true",
      highlight: "Limited Time"
    },
    'meeting-rooms': {
      title: "Unlimited Meeting Access Package",
      subtitle: "Get a private office with unlimited meeting room access for less than 10 bookings/month",
      savings: "Save up to 60%",
      cta: "Explore Offices",
      link: "/services/physical-office?plan=unlimited-meetings",
      highlight: "Best Value"
    },
    'talent-solutions': {
      title: "Workspace + Talent Complete Package",
      subtitle: "Bundle office space with recruitment services for seamless team growth",
      savings: "Free office setup",
      cta: "View Workspace Options",
      link: "/services/physical-office?bundle=talent",
      highlight: "Growth Package"
    },
    'digital-tools': {
      title: "Digital + Physical Workspace Bundle",
      subtitle: "Combine digital tools with virtual or physical office for complete business solution",
      savings: "3 months free tools",
      cta: "Complete Your Setup",
      link: "/bundles?from=digital-tools",
      highlight: "Starter Special"
    },
    'business-setup': {
      title: "Launch Ready Business Package",
      subtitle: "Complete registration + Virtual Office + Digital Tools - everything to start operating",
      savings: "Save ₦75,000",
      cta: "Get Launch Package",
      link: "/bundles/launch-ready",
      highlight: "New Business"
    },
    'hr-services': {
      title: "Complete People & Workspace Solution",
      subtitle: "Bundle HR services with office space for seamless team management",
      savings: "First month free",
      cta: "View Complete Package",
      link: "/bundles?from=hr-services",
      highlight: "Team Growth"
    }
  };

  const offer = upsellOffers[currentService as keyof typeof upsellOffers];
  
  if (!offer) return null;

  return (
    <div className={`bg-gradient-to-r from-primary to-primary/80 text-gray-900 py-4 px-4 ${className}`}>
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-orange-600" />
              <span className="bg-white text-gray-900 px-2 py-1 rounded-full text-xs font-bold shadow-sm">
                {offer.highlight}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900">{offer.title}</h3>
              <p className="text-sm text-gray-700">{offer.subtitle}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-orange-600 font-bold text-lg">{offer.savings}</div>
              <div className="text-xs text-gray-600">Limited time offer</div>
            </div>
            <Button 
              variant="secondary" 
              size="lg" 
              asChild
              className="bg-gray-900 text-white hover:bg-gray-800 whitespace-nowrap shadow-lg"
            >
              <Link to={offer.link} className="flex items-center gap-2">
                {offer.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpsellBanner;