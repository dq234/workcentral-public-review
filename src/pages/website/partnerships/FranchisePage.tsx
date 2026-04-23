
import React from "react";
import FranchiseHero from "./components/FranchiseHero";
import FranchiseBenefits from "./components/FranchiseBenefits";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const FranchisePage: React.FC = () => {
  return (
    <div className="min-h-screen">
      <FranchiseHero />
      <FranchiseBenefits />
      
      {/* Franchise Requirements Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Franchise Requirements
          </h2>
          
          <div className="max-w-3xl mx-auto">
            <div className="space-y-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Financial Requirements</h3>
                <p className="text-muted-foreground mb-4">
                  Initial investment ranges from ₦15-25 million, depending on location and size. 
                  This covers the franchise fee, renovation costs, equipment, and initial working capital.
                </p>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  <li>Franchise Fee: ₦5-8 million</li>
                  <li>Minimum Net Worth: ₦25 million</li>
                  <li>Liquid Capital Required: ₦10 million</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Ideal Franchisee Profile</h3>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  <li>Business experience or entrepreneurial background</li>
                  <li>Strong networking and relationship-building skills</li>
                  <li>Passion for supporting businesses and entrepreneurs</li>
                  <li>Commitment to the Workcentral brand values and vision</li>
                  <li>Local market knowledge and community connections</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Location Requirements</h3>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  <li>Premium commercial areas with high business activity</li>
                  <li>Minimum space of 500-800 square meters</li>
                  <li>Easily accessible location with good visibility</li>
                  <li>Proximity to business districts, tech hubs, or commercial centers</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <Separator />
      
      {/* Success Story Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Franchise Success Story
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-card p-8 rounded-lg shadow-sm text-center">
              <div className="mb-6">
                <h3 className="text-2xl font-semibold mb-4">WorkBoulevard</h3>
                <p className="text-lg text-muted-foreground mb-6">
                  Our flagship franchise location demonstrates the success of the Workcentral model. 
                  WorkBoulevard showcases how our proven business framework creates thriving 
                  workspace communities that serve entrepreneurs and businesses.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">500+</div>
                  <p className="text-sm text-muted-foreground">Active Members</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">95%</div>
                  <p className="text-sm text-muted-foreground">Occupancy Rate</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                  <p className="text-sm text-muted-foreground">Access Available</p>
                </div>
              </div>
              
              <Button size="lg" variant="outline" asChild>
                <a href="https://workboulevard.com/" target="_blank" rel="noopener noreferrer">
                  Explore WorkBoulevard
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
      
      <Separator />
      
      {/* Application Process Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Franchise Application Process
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-primary mb-4">01</div>
                <h3 className="text-xl font-semibold mb-3">Initial Application</h3>
                <p className="text-muted-foreground">
                  Submit an initial inquiry through our contact form. Our franchise 
                  development team will reach out to discuss your interest and provide 
                  more information.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-primary mb-4">02</div>
                <h3 className="text-xl font-semibold mb-3">Qualification & Discovery</h3>
                <p className="text-muted-foreground">
                  After the initial screening, qualified candidates will receive our 
                  Franchise Disclosure Document and participate in discovery calls to 
                  learn more about the opportunity.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-primary mb-4">03</div>
                <h3 className="text-xl font-semibold mb-3">Due Diligence & Validation</h3>
                <p className="text-muted-foreground">
                  Visit our headquarters, meet the team, and speak with existing 
                  franchisees. We'll also evaluate potential locations in your target area.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-primary mb-4">04</div>
                <h3 className="text-xl font-semibold mb-3">Approval & Onboarding</h3>
                <p className="text-muted-foreground">
                  After approval, you'll sign the franchise agreement and begin the 
                  comprehensive training program to prepare for your grand opening.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FranchisePage;
