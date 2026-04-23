
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './button';
import { supabase } from '@/integrations/supabase/client';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';

interface SignOutButtonProps {
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | null | undefined;
  size?: "default" | "sm" | "lg" | "icon" | null | undefined;
  showIcon?: boolean;
}

const SignOutButton = ({ 
  className = "", 
  variant = "outline",
  size = "default",
  showIcon = true
}: SignOutButtonProps) => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("You have been signed out");
      navigate('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error("Failed to sign out");
    }
  };

  return (
    <Button 
      onClick={handleSignOut} 
      variant={variant} 
      size={size}
      className={className}
    >
      {showIcon && <LogOut className="mr-2 h-4 w-4" />}
      Sign Out
    </Button>
  );
};

export default SignOutButton;
