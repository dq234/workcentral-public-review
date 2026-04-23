import React from "react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Users, DollarSign, Award, BarChart3 } from "lucide-react";

const AgentsPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              WorkCentral Agent Program
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Become a WorkCentral agent and earn attractive commissions by referring businesses 
              to our premium workspace solutions.
            </p>
            <Button size="lg" className="mr-4">
              Apply Now
            </Button>
            <Button variant="outline" size="lg">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Agent Benefits
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <DollarSign className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">High Commissions</h3>
              <p className="text-muted-foreground">
                Earn up to 15% commission on all successful referrals with recurring revenue potential.
              </p>
            </div>
            
            <div className="text-center">
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Dedicated Support</h3>
              <p className="text-muted-foreground">
                Get full sales and marketing support from our experienced business development team.
              </p>
            </div>
            
            <div className="text-center">
              <Award className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Premium Brand</h3>
              <p className="text-muted-foreground">
                Represent Nigeria's leading workspace provider with a proven track record of success.
              </p>
            </div>
            
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Performance Tracking</h3>
              <p className="text-muted-foreground">
                Access real-time analytics and performance dashboards to track your earnings and growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Commission Structure */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Commission Structure
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-primary mb-3">Virtual Office</h3>
                <div className="text-3xl font-bold mb-2">10%</div>
                <p className="text-muted-foreground mb-4">Commission on annual contracts</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Basic: ₦30,000-60,000/year</li>
                  <li>• Standard: ₦60,000-120,000/year</li>
                  <li>• Premium: ₦120,000-200,000/year</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm border-2 border-primary">
                <h3 className="text-2xl font-bold text-primary mb-3">Coworking</h3>
                <div className="text-3xl font-bold mb-2">12%</div>
                <p className="text-muted-foreground mb-4">Commission on annual memberships</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Hot Desk: ₦300,000-600,000/year</li>
                  <li>• Dedicated Desk: ₦600,000-900,000/year</li>
                  <li>• Private Office: ₦1,200,000+/year</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-primary mb-3">Business Setup</h3>
                <div className="text-3xl font-bold mb-2">15%</div>
                <p className="text-muted-foreground mb-4">Commission on service packages</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Basic Setup: ₦200,000-400,000</li>
                  <li>• Premium Setup: ₦400,000-800,000</li>
                  <li>• Enterprise Setup: ₦800,000+</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Requirements Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Agent Requirements
          </h2>
          
          <div className="max-w-3xl mx-auto">
            <div className="space-y-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Professional Background</h3>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  <li>Minimum 2 years experience in sales, real estate, or business development</li>
                  <li>Strong network of business contacts and potential clients</li>
                  <li>Proven track record in B2B sales or client relationship management</li>
                  <li>Understanding of Nigerian business landscape and regulations</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Skills & Competencies</h3>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  <li>Excellent communication and presentation skills</li>
                  <li>Self-motivated with strong entrepreneurial mindset</li>
                  <li>Ability to work independently and manage time effectively</li>
                  <li>Basic computer literacy and CRM system experience</li>
                  <li>Fluency in English and local languages (advantage)</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Application Process</h3>
                <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                  <li>Submit online application with CV and cover letter</li>
                  <li>Complete initial phone screening with our recruitment team</li>
                  <li>Attend virtual product training and assessment session</li>
                  <li>Sign agent agreement and complete onboarding process</li>
                  <li>Begin earning commissions on qualified referrals</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AgentsPage;