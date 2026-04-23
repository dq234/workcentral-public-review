
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { LucideIcon, PlusCircle } from "lucide-react";

interface ServicePlaceholderProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  ctaText: string;
  ctaLink: string;
}

const ServicePlaceholder: React.FC<ServicePlaceholderProps> = ({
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
        <h2 className="text-2xl font-bold">{title}</h2>
        <Button onClick={() => navigate(ctaLink)}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Explore Services
        </Button>
      </div>
      
      <div className="border rounded-lg p-6 bg-muted/20 text-center py-10">
        {icon}
        <h3 className="text-lg font-medium my-3">No {title} Yet</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">{description}</p>
        <Button onClick={() => navigate(ctaLink)}>
          {ctaText}
        </Button>
      </div>
    </div>
  );
};

export default ServicePlaceholder;
