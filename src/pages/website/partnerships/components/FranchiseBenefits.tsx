
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface BenefitProps {
  title: string;
  description: string;
}

const benefits: BenefitProps[] = [
  {
    title: "Proven Business Model",
    description: "Join a business with demonstrated success across multiple locations in Nigeria."
  },
  {
    title: "Comprehensive Support",
    description: "Receive ongoing operational support, marketing assistance, and training."
  },
  {
    title: "Strong Brand Recognition",
    description: "Benefit from Workcentral's established reputation and customer base."
  },
  {
    title: "Multiple Revenue Streams",
    description: "Generate income from various service offerings including virtual offices, private offices, and meeting spaces."
  },
  {
    title: "Growth Industry",
    description: "Enter the rapidly expanding flexible workspace market with growing demand."
  },
  {
    title: "Technology Platform",
    description: "Access our proprietary management system for seamless operations and customer service."
  }
];

const FranchiseBenefits: React.FC = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">
          Why Franchise With Workcentral?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>{benefit.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FranchiseBenefits;
