import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HelpCircle, Phone, Mail, MessageCircle } from "lucide-react";

const MembershipFAQsPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Membership FAQs
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Find answers to frequently asked questions about WorkCentral memberships, 
              services, and partnership programs.
            </p>
            <Button size="lg" className="mr-4">
              Contact Support
            </Button>
            <Button variant="outline" size="lg">
              Browse Help Center
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* General Membership */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">General Membership</h2>
              <Accordion type="single" collapsible className="space-y-4">
                <AccordionItem value="membership-1" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>What types of memberships does WorkCentral offer?</AccordionTrigger>
                  <AccordionContent>
                    WorkCentral offers several membership types: Virtual Office (Basic, Standard, Premium), 
                    Coworking (Hot Desk, Dedicated Desk, Private Office), and Business Setup services. 
                    Each membership is designed to meet different business needs and growth stages.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="membership-2" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>Can I upgrade or downgrade my membership?</AccordionTrigger>
                  <AccordionContent>
                    Yes, you can change your membership type at any time. Upgrades take effect immediately, 
                    while downgrades take effect at your next billing cycle. Our team will help you 
                    transition smoothly with no service interruption.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="membership-3" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>What's included in my membership fee?</AccordionTrigger>
                  <AccordionContent>
                    Membership fees vary by plan but typically include your chosen workspace access, 
                    business address usage, mail handling, basic utilities (internet, electricity), 
                    access to common areas, and basic administrative support. Premium features like 
                    phone services or additional meeting room hours may incur extra charges.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="membership-4" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>How do I cancel my membership?</AccordionTrigger>
                  <AccordionContent>
                    You can cancel your membership by providing 30 days written notice. Contact our 
                    customer service team or submit a cancellation request through your member portal. 
                    We'll process your cancellation and arrange for the return of any personal items.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Virtual Office */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Virtual Office Services</h2>
              <Accordion type="single" collapsible className="space-y-4">
                <AccordionItem value="virtual-1" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>Can I use my virtual office address for business registration?</AccordionTrigger>
                  <AccordionContent>
                    Yes, all our virtual office addresses are approved for business registration with 
                    the Corporate Affairs Commission (CAC) and other regulatory bodies. We provide 
                    the necessary documentation and support for your registration process.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="virtual-2" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>How does mail handling work?</AccordionTrigger>
                  <AccordionContent>
                    We receive mail on your behalf, scan and digitize important documents, and notify 
                    you via email. You can request mail forwarding to your physical address or pick 
                    up items during business hours. Package handling and storage fees may apply for 
                    large items.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="virtual-3" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>Do you provide phone answering services?</AccordionTrigger>
                  <AccordionContent>
                    Yes, our Standard and Premium virtual office plans include professional phone 
                    answering services. We answer calls in your company name, take messages, and 
                    forward them via email or SMS. Call screening and appointment scheduling services 
                    are also available.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Coworking */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Coworking Spaces</h2>
              <Accordion type="single" collapsible className="space-y-4">
                <AccordionItem value="coworking-1" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>What's the difference between hot desk and dedicated desk?</AccordionTrigger>
                  <AccordionContent>
                    Hot desk membership gives you access to any available desk in our open workspace 
                    on a first-come, first-served basis. Dedicated desk membership reserves a specific 
                    desk for your exclusive use, allowing you to leave personal items and customize 
                    your workspace.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="coworking-2" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>Are meeting rooms included in my coworking membership?</AccordionTrigger>
                  <AccordionContent>
                    Most coworking memberships include a certain number of meeting room hours per month. 
                    Hot desk members typically get 2-4 hours, dedicated desk members get 4-8 hours, 
                    and private office members get 10+ hours. Additional hours can be booked at member rates.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="coworking-3" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>Can I access the space 24/7?</AccordionTrigger>
                  <AccordionContent>
                    Dedicated desk and private office members enjoy 24/7 access to their workspace. 
                    Hot desk members have access during standard business hours (8 AM - 8 PM, Monday to Friday, 
                    and 9 AM - 5 PM on weekends). Extended access can be arranged for additional fees.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Partnership Programs */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Partnership Programs</h2>
              <Accordion type="single" collapsible className="space-y-4">
                <AccordionItem value="partnership-1" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>How do I become a WorkCentral franchise partner?</AccordionTrigger>
                  <AccordionContent>
                    To become a franchise partner, you need a minimum investment of ₦15-25 million, 
                    business experience, and a suitable location. Submit an application, complete our 
                    discovery process, secure financing, and attend our comprehensive training program 
                    before launching your location.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="partnership-2" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>What support do franchise partners receive?</AccordionTrigger>
                  <AccordionContent>
                    Franchise partners receive comprehensive support including site selection assistance, 
                    interior design and setup, staff training, marketing materials, ongoing operational 
                    support, technology systems, and a dedicated franchise development manager.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="partnership-3" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>How does the referral program work?</AccordionTrigger>
                  <AccordionContent>
                    Our referral program rewards you for bringing new customers to WorkCentral. You 
                    receive a unique referral code, earn cash rewards for successful referrals (₦5,000-₦60,000 
                    depending on the service), and continue earning on renewals. Payments are processed 
                    within 7 business days of confirmation.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Billing & Payments */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Billing & Payments</h2>
              <Accordion type="single" collapsible className="space-y-4">
                <AccordionItem value="billing-1" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>What payment methods do you accept?</AccordionTrigger>
                  <AccordionContent>
                    We accept various payment methods including bank transfers, debit cards, credit cards, 
                    mobile money (POS), and corporate checks. Auto-debit can be set up for recurring 
                    monthly payments. International members can pay via wire transfer or international cards.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="billing-2" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>When are membership fees charged?</AccordionTrigger>
                  <AccordionContent>
                    Membership fees are typically charged monthly in advance on your membership start date. 
                    Annual payment options are available with discounts. Additional services like extra 
                    meeting room hours or mail forwarding are billed at the end of each month.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="billing-3" className="bg-card p-4 rounded-lg">
                  <AccordionTrigger>What happens if my payment is late?</AccordionTrigger>
                  <AccordionContent>
                    Late payments incur a 5% late fee after a 5-day grace period. Access to services 
                    may be suspended after 10 days of non-payment. We'll work with you to resolve 
                    payment issues and set up payment plans if needed. Services are restored immediately 
                    upon payment.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-8">Still Have Questions?</h2>
            <p className="text-xl text-muted-foreground mb-12">
              Our support team is here to help. Reach out to us through any of these channels.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <Phone className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">Phone Support</h3>
                <p className="text-muted-foreground mb-4">
                  Speak directly with our support team
                </p>
                <div className="font-semibold">+234 (0) 809 123 4567</div>
                <div className="text-sm text-muted-foreground">Mon-Fri, 8am-8pm</div>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <Mail className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">Email Support</h3>
                <p className="text-muted-foreground mb-4">
                  Get detailed help via email
                </p>
                <div className="font-semibold">support@workcentral.ng</div>
                <div className="text-sm text-muted-foreground">Response within 4 hours</div>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <MessageCircle className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">Live Chat</h3>
                <p className="text-muted-foreground mb-4">
                  Chat with us in real-time
                </p>
                <Button>Start Chat</Button>
                <div className="text-sm text-muted-foreground mt-2">Available 8am-8pm</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MembershipFAQsPage;