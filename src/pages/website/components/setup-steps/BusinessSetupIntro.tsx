
import React from 'react';

const BusinessSetupIntro = () => {
  return (
    <>
      <h1 className="heading-1 text-center mb-4">Start Your Business</h1>
      
      <div className="bg-slate-50 p-6 rounded-lg mb-8 text-center">
        <h2 className="text-xl font-semibold mb-3 text-bizavest-blue">Why Choose Our Business Setup Advisory?</h2>
        <p className="text-muted-foreground mb-4">
          We simplify the complex process of preparing your business for registration with our comprehensive advisory solution. From business planning to documentation preparation, we guide you through everything so you can focus on what matters most - running your business.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-3 bg-white rounded shadow-sm">
            <p className="font-medium">Fast & Efficient</p>
            <p className="text-muted-foreground">Complete preparation in days, not months</p>
          </div>
          <div className="p-3 bg-white rounded shadow-sm">
            <p className="font-medium">Compliance Ready</p>
            <p className="text-muted-foreground">All legal requirements guidance provided</p>
          </div>
          <div className="p-3 bg-white rounded shadow-sm">
            <p className="font-medium">Ongoing Support</p>
            <p className="text-muted-foreground">Expert guidance every step of the way</p>
          </div>
        </div>
      </div>
      
      <p className="text-muted-foreground text-center mb-8 text-lg">
        Complete the following steps to prepare your business for registration
      </p>
    </>
  );
};

export default BusinessSetupIntro;
