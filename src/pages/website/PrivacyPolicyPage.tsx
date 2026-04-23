
import React from 'react';
import { Separator } from "@/components/ui/separator";

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="container mx-auto py-24 px-4">
      <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
      <Separator className="mb-8" />
      
      <div className="prose max-w-none">
        <p className="text-lg text-muted-foreground mb-6">
          Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Introduction</h2>
          <p className="mb-4">
            At Workcentral, we respect your privacy and are committed to protecting your personal data. 
            This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, 
            use our services, or interact with us in any way.
          </p>
          <p>
            Please read this Privacy Policy carefully. If you do not agree with the terms of this Privacy Policy, 
            please do not access the site or use our services.
          </p>
        </section>
        
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Information We Collect</h2>
          <p className="mb-4">
            We collect information that you provide directly to us, information we obtain automatically when you use our services, 
            and information from third parties and other sources.
          </p>
          <h3 className="text-xl font-medium mt-6 mb-3">Personal Information</h3>
          <p className="mb-4">
            We may collect personal information that can identify you, such as your name, email address, postal address, 
            phone number, and other information you provide when you:
          </p>
          <ul className="list-disc pl-8 mb-6">
            <li>Register for an account</li>
            <li>Fill out a form</li>
            <li>Sign up for our newsletter</li>
            <li>Request information about our services</li>
            <li>Participate in surveys or promotions</li>
            <li>Contact our customer service</li>
          </ul>
        </section>
        
        {/* Additional policy sections would go here */}
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
