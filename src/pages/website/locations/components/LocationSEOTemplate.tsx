import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  MapPin, 
  Building2, 
  Users, 
  Phone, 
  Mail, 
  ArrowRight,
  CheckCircle2,
  Star,
  Globe,
  Briefcase
} from "lucide-react";
import { Header } from "@/components/website/Header";
import Footer from "@/components/layout/Footer";
import { SITE_URL, ORGANIZATION_INFO } from "@/config/urls";

interface LocationService {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

interface LocationTestimonial {
  name: string;
  company: string;
  quote: string;
  rating: number;
}

interface LocationSEOTemplateProps {
  city: string;
  state: string;
  heroDescription: string;
  services: LocationService[];
  testimonials: LocationTestimonial[];
  neighborhoods: string[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  heroImage?: string;
  localBenefits: string[];
  coordinates: { lat: number; lng: number };
}

const LocationSEOTemplate = ({
  city,
  state,
  heroDescription,
  services,
  testimonials,
  neighborhoods,
  metaTitle,
  metaDescription,
  metaKeywords,
  heroImage,
  localBenefits,
  coordinates,
}: LocationSEOTemplateProps) => {
  const locationSlug = city.toLowerCase().replace(/\s+/g, '-');
  const locationUrl = `${SITE_URL}/locations/${locationSlug}`;
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": `WorkCentral ${city}`,
    "description": metaDescription,
    "url": locationUrl,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": city,
      "addressRegion": state,
      "addressCountry": "NG"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": coordinates.lat,
      "longitude": coordinates.lng
    },
    "areaServed": {
      "@type": "City",
      "name": city
    },
    "serviceArea": neighborhoods.map(n => ({
      "@type": "Place",
      "name": n
    })),
    "priceRange": "₦₦",
    "openingHours": "Mo-Fr 08:00-18:00",
    "telephone": ORGANIZATION_INFO.phone,
    "email": ORGANIZATION_INFO.email
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <meta name="keywords" content={metaKeywords.join(", ")} />
        <link rel="canonical" href={locationUrl} />
        
        {/* Open Graph */}
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={locationUrl} />
        
        {/* Geo Tags for Local SEO */}
        <meta name="geo.region" content={`NG-${state.substring(0, 2).toUpperCase()}`} />
        <meta name="geo.placename" content={`${city}, Nigeria`} />
        <meta name="geo.position" content={`${coordinates.lat};${coordinates.lng}`} />
        <meta name="ICBM" content={`${coordinates.lat}, ${coordinates.lng}`} />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <Header />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <MapPin className="h-4 w-4" />
              <span className="text-sm font-medium">{city}, {state}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Business Solutions in <span className="text-primary">{city}</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {heroDescription}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/contact">
                  Get Started in {city}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/services/virtual-office">
                  View Virtual Office Plans
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services in This Location */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Services in {city}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Complete business setup and support services tailored for {city} businesses
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-border/50">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{service.title}</h3>
                  <p className="text-muted-foreground mb-4">{service.description}</p>
                  <Link 
                    to={service.href} 
                    className="text-primary font-medium inline-flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    Learn More <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Local Benefits */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Why Choose WorkCentral in {city}?
              </h2>
              <p className="text-muted-foreground mb-8">
                We understand the unique business landscape of {city}. Our local expertise combined with 
                world-class infrastructure helps your business thrive in Nigeria's competitive market.
              </p>
              
              <div className="space-y-4">
                {localBenefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <span className="text-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-primary/5 rounded-xl p-6 text-center">
                <Globe className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground">10K+</div>
                <div className="text-sm text-muted-foreground">Businesses Served</div>
              </div>
              <div className="bg-primary/5 rounded-xl p-6 text-center">
                <Building2 className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground">50+</div>
                <div className="text-sm text-muted-foreground">Office Locations</div>
              </div>
              <div className="bg-primary/5 rounded-xl p-6 text-center">
                <Users className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground">500+</div>
                <div className="text-sm text-muted-foreground">Active Members</div>
              </div>
              <div className="bg-primary/5 rounded-xl p-6 text-center">
                <Star className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground">4.9</div>
                <div className="text-sm text-muted-foreground">Client Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Areas We Serve */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Areas We Serve in {city}
            </h2>
            <p className="text-muted-foreground">
              Our services are available across these major neighborhoods and business districts
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {neighborhoods.map((area, index) => (
              <div 
                key={index}
                className="bg-background border border-border/50 rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-primary/5 hover:border-primary/30 transition-colors"
              >
                {area}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                What {city} Businesses Say
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="border-border/50">
                  <CardContent className="p-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="text-muted-foreground mb-4 italic">"{testimonial.quote}"</p>
                    <div>
                      <div className="font-semibold text-foreground">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.company}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Grow Your Business in {city}?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses across {city} who trust WorkCentral for their 
            business setup, virtual office, and professional services needs.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/contact">
                Contact Us Today
                <Phone className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
              <a href={`mailto:${ORGANIZATION_INFO.email}`}>
                <Mail className="mr-2 h-4 w-4" />
                {ORGANIZATION_INFO.email}
              </a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LocationSEOTemplate;
