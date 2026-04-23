
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Check } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';

interface DigitalToolCardProps {
  tool: {
    id: string;
    name: string;
    description: string;
    price: number;
    icon: React.ReactNode;
    features: string[];
    popular: boolean;
  };
  onSubscribe: (toolId: string, toolName: string) => void;
}

const DigitalToolCard: React.FC<DigitalToolCardProps> = ({ tool, onSubscribe }) => {
  const { formatPrice, isLoading, currencySymbol } = useCurrency();

  return (
    <Card 
      key={tool.id} 
      className={`overflow-hidden transition-all duration-300 hover:shadow-md hover:translate-y-[-2px] ${
        tool.popular ? 'border-brand-yellow ring-1 ring-brand-yellow' : ''
      }`}
    >
      {tool.popular && (
        <div className="bg-gradient-to-r from-brand-yellow to-amber-400 text-black text-xs font-semibold px-3 py-1 absolute right-0 top-4 rounded-l-md shadow-sm">
          Popular Choice
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex items-center mb-3">
          <div className="p-2 rounded-md bg-muted/70 mr-3">
            {tool.icon}
          </div>
          <div>
            <CardTitle className="text-lg font-semibold">{tool.name}</CardTitle>
            <CardDescription className="text-muted-foreground">{tool.description}</CardDescription>
          </div>
        </div>
        <Badge variant="outline" className="w-fit bg-primary/5 font-medium">
          {isLoading ? `${currencySymbol}...` : formatPrice(tool.price)}/month
        </Badge>
      </CardHeader>
      <CardContent>
        <h4 className="text-sm font-medium mb-2">Features:</h4>
        <ul className="space-y-2">
          {tool.features.map((feature, index) => (
            <li key={index} className="text-sm text-muted-foreground flex items-start">
              <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <Separator />
      <CardFooter className="pt-4">
        <Button 
          className="w-full transition-all duration-200 font-medium shadow-sm"
          onClick={() => onSubscribe(tool.id, tool.name)}
        >
          Subscribe Now
        </Button>
      </CardFooter>
    </Card>
  );
};

export default DigitalToolCard;
