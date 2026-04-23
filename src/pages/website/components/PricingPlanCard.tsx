
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/useCurrency";

type PricingPlanProps = {
  name: string;
  price: number;
  description: string;
  features: string[];
  isPopular?: boolean;
};

const PricingPlanCard = ({ name, price, description, features, isPopular = false }: PricingPlanProps) => {
  const { formatPrice, isLoading, currencySymbol } = useCurrency();

  return (
    <div 
      className={`rounded-lg p-8 ${
        isPopular 
          ? 'bg-brand-black text-white ring-2 ring-brand-yellow shadow-xl relative' 
          : 'bg-background border'
      }`}
    >
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-yellow text-black px-4 py-1 rounded-full text-sm font-medium">
          Most Popular
        </div>
      )}
      <div className="text-2xl font-bold mb-2">{name}</div>
      <div className="mb-4">
        <p className="text-xs text-muted-foreground mb-1">Starting from</p>
        <span className="text-4xl font-bold">
          {isLoading ? `₦...` : formatPrice(price)}
        </span>
        <span className="text-muted-foreground">/month</span>
      </div>
      <p className="text-muted-foreground mb-6">{description}</p>
      <Button 
        className="w-full mb-8"
        variant={isPopular ? "default" : "outline"}
      >
        Get Started
      </Button>
      <ul className="space-y-3">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center">
            <Check className={`h-5 w-5 mr-2 ${
              isPopular ? 'text-brand-yellow' : 'text-primary'
            }`} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PricingPlanCard;
