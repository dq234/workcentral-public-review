import { Helmet } from "react-helmet-async";
import { ProfileHeader } from "@/components/corporate/ProfileHeader";
import { ServicePortfolio } from "@/components/corporate/ServicePortfolio";
import { TractionMetrics } from "@/components/corporate/TractionMetrics";
import { LocationsMap } from "@/components/corporate/LocationsMap";
import { ClientShowcase } from "@/components/corporate/ClientShowcase";
import { OurPeople } from "@/components/corporate/OurPeople";
import { DownloadSection } from "@/components/corporate/DownloadSection";

const CorporateProfile = () => {
  return (
    <>
      <Helmet>
        <title>Corporate Profile | WorkCentral - Africa's Leading Business Solutions Provider</title>
        <meta 
          name="description" 
          content="WorkCentral corporate profile: 10+ years serving 150+ clients across Nigeria with workspace solutions, business setup, and AI-powered digital tools. Est. 2015." 
        />
        <meta property="og:title" content="WorkCentral Corporate Profile" />
        <meta property="og:description" content="Your Complete Business Solution Partner since 2015" />
        <meta property="og:type" content="website" />
      </Helmet>

      <div className="container mx-auto px-4 py-12 space-y-16">
        {/* Header with Company Overview */}
        <ProfileHeader />

        {/* Service Portfolio */}
        <ServicePortfolio />

        {/* Traction & Metrics */}
        <TractionMetrics />

        {/* Global Locations */}
        <LocationsMap />

        {/* Client Showcase */}
        <ClientShowcase />

        {/* Our People */}
        <OurPeople />

        {/* Download Section */}
        <DownloadSection />

        {/* Contact CTA */}
        <div className="text-center py-12 space-y-4">
          <h2 className="text-3xl font-bold">Ready to Transform Your Business?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join 150+ businesses that trust West Africa's Workspace Solutions Company of the Year for their workspace, business setup, and digital transformation needs.
          </p>
          <div className="flex flex-wrap gap-4 justify-center pt-4">
            <a href="/business-setup" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-8">
              Start Your Business
            </a>
            <a href="/contact" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-8">
              Contact Sales
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default CorporateProfile;
