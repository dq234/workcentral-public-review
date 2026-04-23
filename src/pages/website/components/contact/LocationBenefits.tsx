
import React from 'react';
import { Building2, Coffee, Car, Wifi, Train, Shield, CreditCard, Utensils } from 'lucide-react';

interface Amenity {
  icon: React.ReactNode;
  label: string;
}

interface Testimonial {
  quote: string;
  author: string;
  company: string;
  location: string;
}

interface LocationBenefitsProps {
  locationId: string;
}

const LocationBenefits: React.FC<LocationBenefitsProps> = ({ locationId }) => {
  // Location-specific benefits data
  const locationData: Record<string, {
    neighborhoodInfo: string;
    amenities: Amenity[];
    testimonials: Testimonial[];
  }> = {
    'alaka': {
      neighborhoodInfo: "Alaka Estate in Surulere is a premium residential area with easy access to major business districts. This central location provides a strategic advantage for businesses looking to connect with partners across Lagos.",
      amenities: [
        { icon: <Wifi className="h-5 w-5" />, label: "High-speed internet (100Mbps)" },
        { icon: <Car className="h-5 w-5" />, label: "Free parking spaces" },
        { icon: <Coffee className="h-5 w-5" />, label: "On-site café" },
        { icon: <Shield className="h-5 w-5" />, label: "24/7 security" },
        { icon: <Train className="h-5 w-5" />, label: "10 min to National Stadium" },
        { icon: <Utensils className="h-5 w-5" />, label: "Nearby restaurants" }
      ],
      testimonials: [
        {
          quote: "The central location makes it easy for my clients to find us, and the professional environment has improved our brand image significantly.",
          author: "Adebayo Johnson",
          company: "Johnson Financial Consultants",
          location: "Alaka Estate"
        }
      ]
    },
    'ilupeju': {
      neighborhoodInfo: "Ilupeju is a thriving commercial neighborhood with a mix of residential and industrial properties. The area is known for its strong business community and proximity to major highways, providing excellent transportation links.",
      amenities: [
        { icon: <Wifi className="h-5 w-5" />, label: "High-speed internet (200Mbps)" },
        { icon: <Car className="h-5 w-5" />, label: "Large parking lot" },
        { icon: <Coffee className="h-5 w-5" />, label: "Premium coffee shop" },
        { icon: <Shield className="h-5 w-5" />, label: "24/7 security & CCTV" },
        { icon: <CreditCard className="h-5 w-5" />, label: "Nearby banks" },
        { icon: <Building2 className="h-5 w-5" />, label: "Conference facilities" }
      ],
      testimonials: [
        {
          quote: "After moving to the Workcentral Ilupeju location, our productivity increased by 30%. The professional environment and available amenities have been game-changers for us.",
          author: "Ngozi Okonkwo",
          company: "TechNova Solutions",
          location: "Ilupeju"
        }
      ]
    },
    'ogunlana': {
      neighborhoodInfo: "Ogunlana Drive is one of Surulere's most prominent commercial streets, lined with businesses and offering excellent visibility. The area has a vibrant atmosphere with numerous retail shops, restaurants, and services.",
      amenities: [
        { icon: <Wifi className="h-5 w-5" />, label: "Enterprise-grade internet" },
        { icon: <Car className="h-5 w-5" />, label: "Reserved parking" },
        { icon: <Utensils className="h-5 w-5" />, label: "Multiple restaurants nearby" },
        { icon: <Shield className="h-5 w-5" />, label: "Advanced security systems" },
        { icon: <Train className="h-5 w-5" />, label: "Transport hub nearby" },
        { icon: <Building2 className="h-5 w-5" />, label: "Meeting spaces" }
      ],
      testimonials: [
        {
          quote: "The strategic location on Ogunlana Drive has given us incredible visibility. Our walk-in customers have increased by 40% since we moved here.",
          author: "Chinedu Eze",
          company: "Ezetech Innovations",
          location: "Ogunlana Drive"
        }
      ]
    },
    'port-harcourt': {
      neighborhoodInfo: "Our Port Harcourt location offers a prime business address in Nigeria's oil and gas hub. The area provides excellent networking opportunities with multinational corporations and local businesses in the energy sector.",
      amenities: [
        { icon: <Wifi className="h-5 w-5" />, label: "Redundant internet connections" },
        { icon: <Car className="h-5 w-5" />, label: "Secure parking facility" },
        { icon: <Shield className="h-5 w-5" />, label: "Enhanced security protocols" },
        { icon: <Building2 className="h-5 w-5" />, label: "Executive meeting rooms" },
        { icon: <Coffee className="h-5 w-5" />, label: "Premium lounge area" },
        { icon: <CreditCard className="h-5 w-5" />, label: "Financial district access" }
      ],
      testimonials: [
        {
          quote: "Having an office at Workcentral Port Harcourt has opened doors to partnerships with oil and gas companies that were previously out of reach.",
          author: "Emmanuel Obi",
          company: "ObiGreen Energy",
          location: "Port Harcourt"
        }
      ]
    }
  };

  const defaultData = {
    neighborhoodInfo: "This Workcentral location provides a professional environment with all the amenities needed for your business to thrive.",
    amenities: [
      { icon: <Wifi className="h-5 w-5" />, label: "High-speed internet" },
      { icon: <Car className="h-5 w-5" />, label: "Parking available" },
      { icon: <Shield className="h-5 w-5" />, label: "Security services" }
    ],
    testimonials: []
  };

  const data = locationData[locationId] || defaultData;

  return (
    <div className="mt-6 space-y-6">
      {/* Neighborhood Information */}
      <div className="bg-muted/30 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-2">Neighborhood Information</h3>
        <p className="text-muted-foreground">{data.neighborhoodInfo}</p>
      </div>
      
      {/* Amenities */}
      <div>
        <h3 className="text-lg font-medium mb-3">Nearby Amenities</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {data.amenities.map((amenity, index) => (
            <div key={index} className="flex items-center gap-2 bg-white p-2 rounded-md shadow-sm">
              <div className="text-primary">{amenity.icon}</div>
              <span className="text-sm">{amenity.label}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Testimonials */}
      {data.testimonials.length > 0 && (
        <div>
          <h3 className="text-lg font-medium mb-3">What Businesses Say</h3>
          <div className="space-y-4">
            {data.testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-4 rounded-lg shadow-sm border border-muted">
                <p className="italic text-muted-foreground mb-2">"{testimonial.quote}"</p>
                <div className="text-sm">
                  <p className="font-medium">{testimonial.author}</p>
                  <p className="text-muted-foreground">{testimonial.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationBenefits;
