
import React from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface GoogleSignInButtonProps {
  onClick?: () => Promise<void>;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({ onClick }) => {
  const { signInWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    
    try {
      if (onClick) {
        await onClick();
      } else {
        const { success, error } = await signInWithGoogle();
        
        if (!success && error) {
          throw new Error(error);
        }
      }
      
      // On success, the auth state will change and the user will be redirected by the useAuth hook
    } catch (error: any) {
      console.error("Google authentication error:", error.message);
      toast.error(error.message || "An error occurred during Google authentication");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      type="button" 
      variant="outline" 
      className="w-full flex items-center justify-center gap-2" 
      onClick={handleGoogleSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle">
          <circle cx="12" cy="12" r="10"/>
        </svg>
      )}
      Sign in with Google
    </Button>
  );
};
