
import React from "react";
import { Button } from "@/components/ui/button";

const FranchiseRequirements: React.FC = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">
          Requirements & Process
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-semibold mb-4">Ideal Franchisee Profile</h3>
            <ul className="space-y-2">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-brand-yellow rounded-full mr-3"></div>
                <p>Strong business acumen and entrepreneurial spirit</p>
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-brand-yellow rounded-full mr-3"></div>
                <p>Financial capacity to meet investment requirements</p>
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-brand-yellow rounded-full mr-3"></div>
                <p>Experience in property management or service industries</p>
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-brand-yellow rounded-full mr-3"></div>
                <p>Strong network within local business community</p>
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-brand-yellow rounded-full mr-3"></div>
                <p>Commitment to Workcentral's vision and values</p>
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-brand-yellow rounded-full mr-3"></div>
                <p>Ability to manage a team and day-to-day operations</p>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-4">Application Process</h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-brand-yellow/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">1</span>
                </div>
                <div>
                  <p className="font-medium">Initial Inquiry</p>
                  <p className="text-sm text-muted-foreground">Complete our franchise information request form</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-8 h-8 bg-brand-yellow/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">2</span>
                </div>
                <div>
                  <p className="font-medium">Preliminary Discussion</p>
                  <p className="text-sm text-muted-foreground">Initial call to discuss your interest and qualifications</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-8 h-8 bg-brand-yellow/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">3</span>
                </div>
                <div>
                  <p className="font-medium">Formal Application</p>
                  <p className="text-sm text-muted-foreground">Submit detailed application and financial disclosure</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-8 h-8 bg-brand-yellow/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">4</span>
                </div>
                <div>
                  <p className="font-medium">Discovery Day</p>
                  <p className="text-sm text-muted-foreground">Visit our headquarters to meet the team and learn more</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-8 h-8 bg-brand-yellow/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">5</span>
                </div>
                <div>
                  <p className="font-medium">Agreement & Training</p>
                  <p className="text-sm text-muted-foreground">Sign franchise agreement and begin comprehensive training</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <Button size="lg">
            Get Started Today
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FranchiseRequirements;
