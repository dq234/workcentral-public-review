
import React from "react";
import { CheckCircle2 } from "lucide-react";

interface InvestmentItemProps {
  title: string;
  description: string;
}

const initialInvestments: InvestmentItemProps[] = [
  {
    title: "Franchise Fee: ₦15,000,000 - ₦25,000,000",
    description: "One-time upfront payment"
  },
  {
    title: "Build-Out Costs: ₦30,000,000 - ₦70,000,000",
    description: "Depends on location size and condition"
  },
  {
    title: "Equipment & Furnishings: ₦15,000,000 - ₦25,000,000",
    description: "Office furniture, technology, fixtures"
  },
  {
    title: "Working Capital: ₦10,000,000 - ₦15,000,000",
    description: "First 6-12 months of operations"
  }
];

const ongoingFees: InvestmentItemProps[] = [
  {
    title: "Royalty Fee: 6% of Gross Revenue",
    description: "Paid monthly"
  },
  {
    title: "Marketing Fee: 2% of Gross Revenue",
    description: "Contributes to national marketing campaigns"
  },
  {
    title: "Technology Fee: ₦300,000 per month",
    description: "Access to proprietary management system"
  }
];

const FranchiseInvestment: React.FC = () => {
  return (
    <section className="py-16 bg-brand-gray/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Investment Information
          </h2>
          
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Initial Investment</h3>
                <ul className="space-y-3">
                  {initialInvestments.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-brand-green mr-2 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4">Ongoing Fees</h3>
                <ul className="space-y-3">
                  {ongoingFees.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-brand-green mr-2 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                
                <div className="mt-6">
                  <p className="text-sm text-muted-foreground">
                    * All figures are estimates and may vary based on location, market conditions, and other factors.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FranchiseInvestment;
