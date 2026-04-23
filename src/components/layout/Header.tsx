
import React from 'react';
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { TourButton } from '@/components/tour/TourButton';
import { LogIn } from "lucide-react";

export interface HeaderProps {
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Header: React.FC<HeaderProps> = ({ 
  isMobileMenuOpen, 
  setIsMobileMenuOpen 
}) => {
  return (
    <header className="border-b p-4 bg-background">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          <img 
            src="/assets/images/workcentral-logo.png" 
            alt="WorkCentral Logo"
            className="h-4 w-auto object-contain"
          />
          <span className="font-bold text-xl">WorkCentral</span>
        </Link>
        
        <div className="flex items-center space-x-4">
          <TourButton />
          <Button variant="outline" asChild className="flex items-center gap-2">
            <Link to="/auth"><LogIn size={16} /> Sign In</Link>
          </Button>
          <Button asChild>
            <Link to="/auth?tab=signup">Sign Up</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
