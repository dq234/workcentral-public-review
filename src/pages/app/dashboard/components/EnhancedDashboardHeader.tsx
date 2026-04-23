
import React from 'react';
import { useAuth } from "@/hooks/useAuth";
import { Bell, Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SignOutButton from "@/components/ui/SignOutButton";

interface EnhancedDashboardHeaderProps {
  title: string;
  subtitle: string;
}

const EnhancedDashboardHeader: React.FC<EnhancedDashboardHeaderProps> = ({ 
  title, 
  subtitle 
}) => {
  const { user } = useAuth();
  const firstName = user?.user_metadata?.first_name || 'there';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight animate-fade-in">
            <span className="text-gradient-primary">Hello, {firstName}</span>
          </h2>
          <p className="text-muted-foreground animate-fade-in" style={{animationDelay: "0.1s"}}>
            {subtitle}
          </p>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto animate-fade-in" style={{animationDelay: "0.2s"}}>
          <div className="relative w-full sm:w-auto max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search services..."
              className="pl-9 w-full sm:w-[240px] bg-background/70 backdrop-blur-sm border-border/50 focus:border-primary/40 rounded-xl"
            />
          </div>
          
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </Button>
          
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>

          <SignOutButton variant="outline" size="sm" />
        </div>
      </div>
    </div>
  );
};

export default EnhancedDashboardHeader;
