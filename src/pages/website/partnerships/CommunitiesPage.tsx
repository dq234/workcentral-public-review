import React from "react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Users, Heart, Calendar, Megaphone } from "lucide-react";

const CommunitiesPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Community Partners
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Join hands with WorkCentral to build stronger business communities. 
              Partner with us to provide value to your members and grow together.
            </p>
            <Button size="lg" className="mr-4">
              Partner With Us
            </Button>
            <Button variant="outline" size="lg">
              Explore Benefits
            </Button>
          </div>
        </div>
      </section>

      {/* Partner Types Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Community Partnership Types
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Business Associations</h3>
              <p className="text-muted-foreground">
                Chambers of Commerce, Trade Associations, and Professional Bodies.
              </p>
            </div>
            
            <div className="text-center">
              <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">NGOs & Non-Profits</h3>
              <p className="text-muted-foreground">
                Organizations supporting entrepreneurship and business development.
              </p>
            </div>
            
            <div className="text-center">
              <Calendar className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Event Organizers</h3>
              <p className="text-muted-foreground">
                Conference planners, meetup organizers, and business event coordinators.
              </p>
            </div>
            
            <div className="text-center">
              <Megaphone className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Media & Influencers</h3>
              <p className="text-muted-foreground">
                Business media, podcasters, and industry thought leaders.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Partnership Benefits */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Partnership Benefits
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-4">For Your Community</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Exclusive member discounts on all WorkCentral services</li>
                  <li>• Priority booking for events and meeting rooms</li>
                  <li>• Access to business networking events and workshops</li>
                  <li>• Professional development opportunities</li>
                  <li>• Business mentorship and advisory services</li>
                  <li>• Access to funding and investment opportunities</li>
                </ul>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-4">For Your Organization</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Revenue sharing on member referrals</li>
                  <li>• Co-branded marketing and promotional opportunities</li>
                  <li>• Free venue space for community events</li>
                  <li>• Joint content creation and thought leadership</li>
                  <li>• Enhanced member value proposition</li>
                  <li>• Strategic partnership recognition and PR</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Partnership Programs */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Partnership Programs
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-primary mb-3">Community Advocate</h3>
                <div className="text-lg font-semibold mb-4">Free Program</div>
                <ul className="space-y-2 text-muted-foreground mb-6">
                  <li>• 10% member discount codes</li>
                  <li>• Quarterly networking events</li>
                  <li>• Basic co-marketing support</li>
                  <li>• Community newsletter inclusion</li>
                </ul>
                <Button variant="outline" className="w-full">
                  Join as Advocate
                </Button>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm border-2 border-primary">
                <h3 className="text-2xl font-bold text-primary mb-3">Strategic Partner</h3>
                <div className="text-lg font-semibold mb-4">Revenue Share</div>
                <ul className="space-y-2 text-muted-foreground mb-6">
                  <li>• 15% member discount codes</li>
                  <li>• 5% commission on referrals</li>
                  <li>• Monthly co-hosted events</li>
                  <li>• Joint marketing campaigns</li>
                  <li>• Dedicated account manager</li>
                </ul>
                <Button className="w-full">
                  Become Strategic Partner
                </Button>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-primary mb-3">Premier Alliance</h3>
                <div className="text-lg font-semibold mb-4">Custom Terms</div>
                <ul className="space-y-2 text-muted-foreground mb-6">
                  <li>• 20% member discount codes</li>
                  <li>• 8% commission on referrals</li>
                  <li>• Co-branded space allocation</li>
                  <li>• Executive partnership benefits</li>
                  <li>• Custom integration support</li>
                </ul>
                <Button variant="outline" className="w-full">
                  Discuss Premier Terms
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Success Stories */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Partner Success Stories
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Lagos Chamber of Commerce</h3>
                <p className="text-muted-foreground mb-4">
                  "Our partnership with WorkCentral has provided immense value to our 2,500+ members. 
                  The exclusive discounts and networking opportunities have strengthened our member 
                  engagement by 40%."
                </p>
                <div className="text-sm text-primary font-semibold">
                  - Dr. Michael Olawale-Cole, Director General
                </div>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Tech Women Nigeria</h3>
                <p className="text-muted-foreground mb-4">
                  "WorkCentral's support for our monthly meetups and workshops has been phenomenal. 
                  Our members now have access to professional workspaces and business support services 
                  that are helping them scale their ventures."
                </p>
                <div className="text-sm text-primary font-semibold">
                  - Chioma Ugwu, Founder
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Application Process */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            How to Partner With Us
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">1</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">Submit Application</h3>
                <p className="text-muted-foreground text-sm">
                  Complete our partnership application form with your organization details.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">2</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">Partnership Review</h3>
                <p className="text-muted-foreground text-sm">
                  Our team reviews your application and schedules a discovery call.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">3</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">Agreement Setup</h3>
                <p className="text-muted-foreground text-sm">
                  We customize the partnership terms and finalize the agreement.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">4</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">Launch Partnership</h3>
                <p className="text-muted-foreground text-sm">
                  Begin enjoying partnership benefits and growing together.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CommunitiesPage;