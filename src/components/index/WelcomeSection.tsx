
import React from 'react';
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User } from "@supabase/supabase-js";
import { ArrowRight, UserPlus } from "lucide-react";

interface WelcomeSectionProps {
  user: User | null;
  workspaceName: string | undefined;
}

const WelcomeSection = ({ user, workspaceName }: WelcomeSectionProps) => {
  const navigate = useNavigate();
  
  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="text-3xl font-bold tracking-tight dark:text-white">
        Welcome to {workspaceName || "WorkCentral"}
      </h1>
      <p className="text-muted-foreground dark:text-gray-400 max-w-3xl">
        Transform your business with our comprehensive suite of enterprise solutions. 
        Leverage AI-powered insights and streamline your operations across all departments.
      </p>
      
      {!user && (
        <div className="flex flex-col sm:flex-row gap-4 mt-6 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <Button 
            size="lg"
            onClick={() => navigate("/auth")}
            className="group relative overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 transform px-8 py-3 rounded-lg font-semibold"
          >
            <span className="relative z-10 flex items-center gap-2">
              Sign In
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Button>
          <Button 
            size="lg"
            variant="outline" 
            onClick={() => navigate("/auth?tab=register")}
            className="group relative overflow-hidden border-2 border-primary/20 hover:border-primary/40 bg-background hover:bg-primary/5 text-foreground shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 transform px-8 py-3 rounded-lg font-semibold dark:border-gray-600 dark:hover:border-primary dark:hover:bg-primary/10"
          >
            <span className="relative z-10 flex items-center gap-2">
              <UserPlus className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
              Create Account
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default WelcomeSection;
