
import React from 'react';
import { useLocation } from 'react-router-dom';
import ContactForm from './components/contact/ContactForm';
import ContactInfo from './components/contact/ContactInfo';
import DemoExpectations from './components/contact/DemoExpectations';
import ContactHero from './components/contact/ContactHero';

const ContactPage: React.FC = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const type = searchParams.get('type');
  const isDemoRequest = type === 'demo';
  
  return (
    <div>
      <ContactHero />
      <div className="container mx-auto py-24 px-4">
        {isDemoRequest && (
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Schedule a Demo</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              See our platform in action with a personalized demo tailored to your business needs.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ContactForm isDemoRequest={isDemoRequest} />
          </div>

          <div className="space-y-6">
            <ContactInfo />

            {isDemoRequest && <DemoExpectations />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
