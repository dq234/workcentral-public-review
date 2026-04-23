
import { useState, useEffect } from "react";
import { Navigate, useSearchParams, useLocation } from "react-router-dom";
import { CompanyForm } from "./components/CompanyForm";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { OnboardingWizard } from "../workspaces/onboarding/OnboardingWizard";
import { AuthSection } from "./components/AuthSection";
import { InviteHandler } from "./components/InviteHandler";
import { CompanyChecker } from "./components/CompanyChecker";
import { WelcomeSequence } from "./components/WelcomeSequence";

export const AuthPage = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showCompanyForm, setShowCompanyForm] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isCheckingCompany, setIsCheckingCompany] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [userJustSignedUp, setUserJustSignedUp] = useState(false);
  const [userSource, setUserSource] = useState<"direct" | "invite">("direct");
  const { user } = useAuth();
  useAuthRedirect(); // Initialize redirect handling
  const [searchParams] = useSearchParams();
  const location = useLocation();
  
  const inviteToken = searchParams.get("invite");
  const type = searchParams.get("type");
  const signup = searchParams.get("signup") === "true";
  const planId = searchParams.get("plan");
  const billingCycle = searchParams.get("billing");

  // Set user source based on invite token
  useEffect(() => {
    if (inviteToken) {
      setUserSource("invite");
    } else {
      setUserSource("direct");
    }
  }, [inviteToken]);

  // Set signup mode based on URL parameter
  useEffect(() => {
    if (signup) {
      setIsSignUp(true);
    }
  }, [signup]);

  useEffect(() => {
    if (type === "confirmation") {
      toast.success("Email verified successfully! Please sign in.");
    } else if (type === "reset") {
      toast.success("You can now set a new password.");
    }
  }, [type]);

  // Check if user just signed up to show welcome sequence
  useEffect(() => {
    if (user && userJustSignedUp) {
      setShowWelcome(true);
    }
  }, [user, userJustSignedUp]);

  const handleSignUpSuccess = () => {
    setUserJustSignedUp(true);
    
    // If there was a selected plan, store it in user metadata
    if (planId && user) {
      // Store the plan information in the user's profile
      supabase
        .from("profiles")
        .upsert({
          id: user.id,
          selected_plan: planId,
          billing_cycle: billingCycle,
          from_pricing_page: true
        })
        .then(({ error }) => {
          if (error) {
            console.error("Error storing plan information:", error);
          }
        });
    }
  };

  const handleCompanyCreated = async () => {
    setShowCompanyForm(false);
    
    // If this is a new signup, show welcome sequence first
    if (userJustSignedUp) {
      setShowWelcome(true);
    } else {
      setShowOnboarding(true);
    }
  };

  const handleWelcomeComplete = async (option: 'quick' | 'full' | 'skip') => {
    setShowWelcome(false);
    
    try {
      // Save the user's preference
      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({ 
            onboarding_type: option,
            welcome_completed: true 
          })
          .eq("id", user.id);
          
        if (error) {
          console.error("Error updating welcome status:", error);
          toast.error("Failed to save preferences");
        }
      }
      
      // Navigate based on selection
      if (option === 'skip') {
        // Skip onboarding - mark complete and redirect to stored destination
        if (user) {
          await supabase
            .from("profiles")
            .update({ onboarding_completed: true })
            .eq("id", user.id);
        }
        // Check for stored redirect (e.g., from course enrollment)
        const storedRedirect = sessionStorage.getItem('auth_redirect');
        if (storedRedirect && storedRedirect !== '/auth' && storedRedirect !== '/') {
          sessionStorage.removeItem('auth_redirect');
          window.location.href = storedRedirect;
          return;
        }
      } else {
        // Show appropriate onboarding flow
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error("Error updating welcome status:", error);
      toast.error("Failed to save preferences");
      // Default to showing onboarding
      setShowOnboarding(true);
    }
  };

  const handleOnboardingComplete = async () => {
    if (!user) return;

    try {
      await supabase
        .from("profiles")
        .update({ onboarding_completed: true })
        .eq("id", user.id);

      setShowOnboarding(false);
      
      // After onboarding, redirect to stored destination if available
      const storedRedirect = sessionStorage.getItem('auth_redirect');
      if (storedRedirect && storedRedirect !== '/auth' && storedRedirect !== '/') {
        sessionStorage.removeItem('auth_redirect');
        // Use setTimeout to ensure state update completes before navigation
        setTimeout(() => {
          window.location.href = storedRedirect;
        }, 100);
      }
    } catch (error) {
      console.error("Error updating onboarding status:", error);
      toast.error("Failed to complete onboarding");
    }
  };

  // Render loading state if checking company
  if (isCheckingCompany) {
    return <div>Loading...</div>;
  }

  // Handle navigation after all onboarding steps
  if (user && !showCompanyForm && !showOnboarding && !showWelcome && !isCheckingCompany) {
    // Check for stored redirect destination first (e.g., from course enrollment)
    const storedRedirect = sessionStorage.getItem('auth_redirect');
    if (storedRedirect && storedRedirect !== '/auth' && storedRedirect !== '/') {
      sessionStorage.removeItem('auth_redirect');
      return <Navigate to={storedRedirect} replace />;
    }
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <InviteHandler 
        inviteToken={inviteToken}
        onValidInvite={() => setIsSignUp(true)}
      />
      <CompanyChecker
        user={user}
        inviteToken={inviteToken}
        isCheckingCompany={isCheckingCompany}
        onCheckingStart={() => setIsCheckingCompany(true)}
        onCheckingComplete={() => setIsCheckingCompany(false)}
        onShowCompanyForm={() => setShowCompanyForm(true)}
        onShowOnboarding={() => setShowOnboarding(true)}
      />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-bizavest-blue/5 via-bizavest-cyan/5 to-bizavest-yellow/5 px-4">
        {showWelcome && (
          <WelcomeSequence onComplete={handleWelcomeComplete} />
        )}
        
        {showOnboarding ? (
          <OnboardingWizard 
            onComplete={handleOnboardingComplete} 
            userSource={userSource}
          />
        ) : (
          <div className="w-full max-w-md space-y-8">
            {showCompanyForm ? (
              <div className="bg-card rounded-lg shadow-sm border">
                <CompanyForm onSuccess={handleCompanyCreated} />
              </div>
            ) : (
              <AuthSection 
                isSignUp={isSignUp}
                onToggleSignUp={setIsSignUp}
                onSignUpSuccess={handleSignUpSuccess}
                planId={planId}
                billingCycle={billingCycle}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
};
