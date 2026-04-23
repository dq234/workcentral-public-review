
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface PricingOption {
  period: string;
  amount: number;
  isMostPopular?: boolean;
}

interface PricingCardProps {
  title: string;
  description?: string;
  features: string[];
  options: PricingOption[];
  onSelectOption: (period: string, amount: number) => void;
  className?: string;
}

const PricingCard: React.FC<PricingCardProps> = ({
  title,
  description,
  features,
  options,
  onSelectOption,
  className
}) => {
  return (
    <Card className={`flex flex-col h-full ${className}`}>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex-grow">
        <ul className="space-y-2 mb-6">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <Check className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="flex flex-col space-y-3 pt-0">
        {options.map((option, index) => (
          <div key={index} className="w-full relative">
            {option.isMostPopular && (
              <div className="absolute -top-3 left-0 right-0 flex justify-center">
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">
                  Most Popular
                </span>
              </div>
            )}
            <Button 
              onClick={() => onSelectOption(option.period, option.amount)}
              variant={option.isMostPopular ? "default" : "outline"}
              className="w-full justify-between"
            >
              <span>{option.period}</span>
              <span>₦{option.amount.toLocaleString()}</span>
            </Button>
          </div>
        ))}
      </CardFooter>
    </Card>
  );
};

export default PricingCard;
