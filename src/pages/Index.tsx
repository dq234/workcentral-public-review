
import React, { useEffect } from "react";
import { useOptimizedAuth } from "@/hooks/useOptimizedAuth";
import { OnboardingWizard } from "./workspaces/onboarding/OnboardingWizard";
import { toast } from "sonner";
import { OptimizedLoadingPage } from "@/components/loading/OptimizedLoadingPage";
import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { ComprehensiveSEO } from "@/components/seo/ComprehensiveSEO";
import { Link } from "react-router-dom";
import HeroSection from "@/pages/website/sections/HeroSection";


const Index = () => {
  const { 
    user, 
    activeWorkspace, 
    isFullyLoaded, 
    isAuthenticated, 
    hasActiveWorkspace, 
    isSetupComplete,
    authLoading,
    workspaceLoading
  } = useOptimizedAuth();

  useEffect(() => {
    console.log("Auth state:", isAuthenticated ? "Authenticated" : "Not Authenticated");
    console.log("Workspace state:", hasActiveWorkspace ? "Active" : "None");
  }, [isAuthenticated, hasActiveWorkspace]);

  // Show appropriate loading states
  if (authLoading) {
    return <OptimizedLoadingPage type="auth" />;
  }

  if (workspaceLoading && isAuthenticated) {
    return <OptimizedLoadingPage type="workspace" />;
  }

  // Show onboarding wizard if setup is not completed
  if (isAuthenticated && hasActiveWorkspace && !isSetupComplete) {
    return (
      <ErrorBoundary>
        <OnboardingWizard 
          onComplete={() => {
            toast.success("Workspace setup completed!");
            window.location.reload();
          }} 
        />
      </ErrorBoundary>
    );
  }

  // For authenticated users with completed setup, show the dashboard
  if (isAuthenticated && isSetupComplete) {
    return (
      <ErrorBoundary>
        <ComprehensiveSEO
          title="WorkCentral Dashboard - Manage Your Business Operations"
          description="Access your complete business management dashboard. Manage virtual offices, meeting rooms, business setup services, and digital tools from one unified platform."
          keywords={[
            "business dashboard",
            "workspace management",
            "business operations nigeria",
            "virtual office dashboard",
            "meeting room booking"
          ]}
          noIndex={true}
        />
        <div className="container mx-auto px-4 py-8 dark:bg-gray-900 transition-colors min-h-screen">
          <div className="flex justify-end mb-4">
            <ThemeToggle />
          </div>
          <DashboardOverview />
        </div>
      </ErrorBoundary>
    );
  }

  // For non-authenticated users - SEO-optimized landing page
  return (
    <ErrorBoundary>
      <ComprehensiveSEO
        title="WorkCentral Nigeria - Complete Business Setup & Workspace Solutions | #1 in Lagos, Abuja"
        description="Transform your business with Nigeria's leading workspace solutions platform. Get instant company registration, virtual offices, meeting rooms & digital tools. Trusted by 10,000+ businesses across Lagos, Abuja & Nigeria."
        keywords={[
          "business registration nigeria",
          "company setup lagos",
          "virtual office nigeria", 
          "meeting rooms abuja",
          "workspace solutions nigeria",
          "CAC registration online",
          "business formation nigeria",
          "coworking space lagos",
          "office space rental nigeria",
          "business address lagos"
        ]}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "WorkCentral",
          "url": "https://workcentral.ng",
          "logo": "https://workcentral.ng/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png",
          "description": "Nigeria's leading business setup and workspace solutions platform",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Lagos",
            "addressRegion": "Lagos State", 
            "addressCountry": "NG"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": 6.5244,
            "longitude": 3.3792
          },
          "areaServed": ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan", "Nigeria"],
          "services": [
            "Business Registration",
            "Virtual Office Services",
            "Meeting Room Rental", 
            "Coworking Spaces",
            "Digital Business Tools"
          ],
          "offers": {
            "@type": "Offer",
            "description": "Complete business setup and workspace solutions",
            "areaServed": "Nigeria"
          }
        }}
      />
      
      <div className="container mx-auto px-4 py-8 dark:bg-gray-900 transition-colors min-h-screen animate-fade-in">
        <div className="flex justify-end mb-4 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <ThemeToggle />
        </div>
        
        <div className="space-y-12">
          {/* Hero Section */}
          <HeroSection />

          {/* Key Services Section - SEO optimized */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8 py-16">
            <article className="text-center p-6 rounded-lg border border-border hover:shadow-lg transition-shadow">
              <div className="bg-blue-100 dark:bg-blue-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold mb-3">Business Registration Nigeria</h2>
              <p className="text-muted-foreground mb-4">
                Complete CAC business registration and company incorporation with all required documentation. 
                Get your RC number, TIN, and business certificates in 24 hours.
              </p>
              <Link to="/business-setup" className="text-primary hover:underline font-medium">
                Register Your Business →
              </Link>
            </article>

            <article className="text-center p-6 rounded-lg border border-border hover:shadow-lg transition-shadow">
              <div className="bg-green-100 dark:bg-green-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold mb-3">Virtual Office Lagos & Abuja</h2>
              <p className="text-muted-foreground mb-4">
                Professional business address without physical space. Mail handling, virtual phone numbers, 
                and reception services across premium locations in Lagos and Abuja.
              </p>
              <Link to="/virtual-office" className="text-primary hover:underline font-medium">
                Get Virtual Office →
              </Link>
            </article>

            <article className="text-center p-6 rounded-lg border border-border hover:shadow-lg transition-shadow">
              <div className="bg-purple-100 dark:bg-purple-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold mb-3">Meeting Rooms & Coworking</h2>
              <p className="text-muted-foreground mb-4">
                Book meeting rooms, conference facilities, and coworking spaces across Nigeria. 
                Professional environments for meetings, training, and collaborative work.
              </p>
              <Link to="/book" className="text-primary hover:underline font-medium">
                Book Workspace →
              </Link>
            </article>
          </section>

          {/* Why Choose WorkCentral - SEO Content */}
          <section className="py-16 bg-muted/50 rounded-lg">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose WorkCentral Nigeria?</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Nigeria's most trusted business setup and workspace solutions platform
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">10,000+</div>
                <div className="text-sm text-muted-foreground">Businesses Registered</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">24hrs</div>
                <div className="text-sm text-muted-foreground">Company Registration</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">15+</div>
                <div className="text-sm text-muted-foreground">Premium Locations</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">99.9%</div>
                <div className="text-sm text-muted-foreground">Service Uptime</div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="text-center py-16">
            <h2 className="text-3xl font-bold mb-6">Ready to Start Your Business in Nigeria?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto text-muted-foreground">
              Join thousands of successful businesses that chose WorkCentral for their business setup and workspace needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/business-setup"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-flex items-center justify-center"
              >
                Start Business Registration
              </Link>
              <Link 
                to="/contact"
                className="border border-border hover:bg-accent px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-flex items-center justify-center"
              >
                Talk to Our Experts
              </Link>
              <Link 
                to="/signature-onboard"
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-flex items-center justify-center"
              >
                Get Signature Solution →
              </Link>
            </div>
          </section>
        </div>
        
      </div>
    </ErrorBoundary>
  );
};

export default Index;
