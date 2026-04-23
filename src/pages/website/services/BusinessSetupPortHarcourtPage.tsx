
import React from 'react';
import { Helmet } from 'react-helmet-async';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';

const BusinessSetupPortHarcourtPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <Helmet>
        <title>Business Setup Port Harcourt | Company Registration Services | WorkCentral</title>
        <meta name="description" content="Professional business setup services in Port Harcourt. Expert company registration, CAC documentation, and business formation support." />
      </Helmet>

      <EnhancedBreadcrumbSEO
        items={[
          { name: 'Home', href: '/' },
          { name: 'Services', href: '/services' },
          { name: 'Business Setup Port Harcourt', href: '/business-setup-port-harcourt' }
        ]}
      />

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Business Setup Services in Port Harcourt
              </h1>
              <p className="text-xl mb-8">
                Expert company registration and business formation services in Port Harcourt, Nigeria
              </p>
            </div>
          </div>
        </section>

        {/* Content sections would go here */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Our Business Setup Services</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-card p-6 rounded-lg">
                  <h3 className="text-xl font-semibold mb-4">Company Registration</h3>
                  <p className="text-muted-foreground">
                    Complete CAC registration services for limited liability companies in Port Harcourt.
                  </p>
                </div>
                <div className="bg-card p-6 rounded-lg">
                  <h3 className="text-xl font-semibold mb-4">Business Documentation</h3>
                  <p className="text-muted-foreground">
                    Professional preparation of all required business documents and certificates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </WebsiteLayout>
  );
};

export default BusinessSetupPortHarcourtPage;
