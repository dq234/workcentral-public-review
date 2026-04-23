
import React from 'react';
import { Helmet } from "react-helmet-async";

const PartnershipsReferralPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Referral Program | WorkCentral</title>
        <meta name="description" content="Earn rewards by referring businesses to WorkCentral. Our referral program offers attractive incentives for successful referrals." />
      </Helmet>

      <div className="container mx-auto max-w-4xl py-16 px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Referral Program</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
          <section>
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              Earn attractive rewards by referring businesses to WorkCentral's comprehensive business solutions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">How It Works</h2>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">1</span>
                </div>
                <div>
                  <p className="font-medium">Refer a Business</p>
                  <p className="text-sm text-gray-600">Share WorkCentral with businesses in your network</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">2</span>
                </div>
                <div>
                  <p className="font-medium">They Sign Up</p>
                  <p className="text-sm text-gray-600">Your referral becomes a WorkCentral client</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mr-3 shrink-0">
                  <span className="font-semibold">3</span>
                </div>
                <div>
                  <p className="font-medium">Earn Rewards</p>
                  <p className="text-sm text-gray-600">Receive your referral bonus</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Referral Rewards</h2>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Virtual Office Services: ₦15,000 per successful referral</li>
              <li>Physical Office Spaces: ₦25,000 per successful referral</li>
              <li>Business Setup Services: ₦20,000 per successful referral</li>
              <li>Digital Tools Package: ₦10,000 per successful referral</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PartnershipsReferralPage;
