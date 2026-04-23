/**
 * Bizavest SSO Sign-In Button
 * 
 * Renders "Continue with Bizavest" button for SSO authentication
 */

import React from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, ExternalLink } from 'lucide-react';
import { useBizavestSSO } from '@/hooks/auth/useBizavestSSO';

interface BizavestSignInButtonProps {
  className?: string;
  variant?: 'default' | 'outline' | 'secondary';
}

export const BizavestSignInButton: React.FC<BizavestSignInButtonProps> = ({
  className = '',
  variant = 'outline'
}) => {
  const { signInWithBizavest, isLoading } = useBizavestSSO();

  const handleClick = async () => {
    await signInWithBizavest();
  };

  return (
    <Button
      type="button"
      variant={variant}
      onClick={handleClick}
      disabled={isLoading}
      className={`w-full flex items-center justify-center gap-2 border-bizavest-blue hover:bg-bizavest-blue/10 ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Connecting to Bizavest...</span>
        </>
      ) : (
        <>
          <svg 
            className="h-5 w-5" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Bizavest logo placeholder - stylized "B" */}
            <rect x="4" y="4" width="16" height="16" rx="4" className="fill-bizavest-blue" />
            <path 
              d="M8 7h4c1.5 0 2.5 0.8 2.5 2s-0.8 2-2 2h-4.5v-4zm0 5h5c1.5 0 2.5 0.8 2.5 2s-1 2-2.5 2h-5v-4z" 
              className="fill-white"
            />
          </svg>
          <span>Continue with Bizavest</span>
          <ExternalLink className="h-3 w-3 opacity-50" />
        </>
      )}
    </Button>
  );
};

export default BizavestSignInButton;
