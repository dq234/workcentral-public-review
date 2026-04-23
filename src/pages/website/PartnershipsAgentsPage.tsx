
import React from 'react';
import { Helmet } from "react-helmet-async";

const PartnershipsAgentsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Agent Partnerships | WorkCentral</title>
        <meta name="description" content="Partner with WorkCentral as an agent and earn commissions by referring businesses to our comprehensive business solutions." />
      </Helmet>

      <div className="container mx-auto max-w-4xl py-16 px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Agent Partnership Program</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
          <section>
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              Join our agent network and earn attractive commissions by referring businesses to WorkCentral's 
              comprehensive suite of business solutions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Benefits of Being Our Agent</h2>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Competitive commission structure</li>
              <li>Comprehensive training and support</li>
              <li>Marketing materials and resources</li>
              <li>Ongoing account management support</li>
              <li>Performance bonuses and incentives</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-700">
              Interested in becoming a WorkCentral agent? Contact us today to learn more about our partnership opportunities.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PartnershipsAgentsPage;
