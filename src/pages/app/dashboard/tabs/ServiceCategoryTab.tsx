
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from 'lucide-react';

interface ServiceCategoryTabProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  ctaText: string;
  ctaLink: string;
}

const ServiceCategoryTab: React.FC<ServiceCategoryTabProps> = ({
  title,
  icon,
  description,
  ctaText,
  ctaLink
}) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <Button onClick={() => navigate(ctaLink)}>
          {ctaText}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
      
      <Card className="border-2 border-dashed border-muted">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          {icon}
          <h3 className="text-xl font-semibold mt-4 mb-2">{title}</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            {description}
          </p>
          <Button onClick={() => navigate(ctaLink)} size="lg">
            {ctaText}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceCategoryTab;
