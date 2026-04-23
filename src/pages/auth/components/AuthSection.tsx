
import React from "react";
import { LoginForm } from "@/components/auth/forms/LoginForm";
import { RegisterForm } from "@/components/auth/forms/RegisterForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AuthSectionProps {
  isSignUp: boolean;
  onToggleSignUp: (isSignUp: boolean) => void;
  onSignUpSuccess: () => void;
  planId?: string | null;
  billingCycle?: string | null;
}

export const AuthSection: React.FC<AuthSectionProps> = ({
  isSignUp,
  onToggleSignUp,
  onSignUpSuccess,
  planId,
  billingCycle,
}) => {
  const activeTab = isSignUp ? "register" : "login";

  const handleTabChange = (value: string) => {
    onToggleSignUp(value === "register");
  };

  const handleForgotPassword = () => {
    // Navigate to reset password page
    window.location.href = "/reset-password";
  };

  return (
    <div className="bg-card p-6 rounded-lg shadow-sm border">
      <h2 className="text-2xl font-bold text-center mb-6">
        {isSignUp ? "Create an Account" : "Welcome Back"}
      </h2>
      
      {planId && isSignUp && (
        <div className="mb-4 p-3 bg-muted/50 rounded-lg border">
          <p className="text-sm font-medium text-center mb-1">
            You're signing up for the <span className="text-primary font-bold capitalize">{planId}</span> plan
          </p>
          <p className="text-xs text-center text-muted-foreground">
            with <span className="font-medium capitalize">{billingCycle}</span> billing
          </p>
        </div>
      )}
      
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
        </TabsList>
        
        <TabsContent value="login">
          <LoginForm 
            onSuccess={onSignUpSuccess} 
            onForgotPassword={handleForgotPassword}
          />
        </TabsContent>
        
        <TabsContent value="register">
          <RegisterForm 
            onSuccess={onSignUpSuccess}
            planId={planId}
            billingCycle={billingCycle}
          />
        </TabsContent>
      </Tabs>
      
      <div className="mt-4 text-center text-sm">
        {isSignUp ? (
          <p>
            Already have an account?{" "}
            <button
              onClick={() => onToggleSignUp(false)}
              className="text-primary hover:underline font-medium"
            >
              Sign in
            </button>
          </p>
        ) : (
          <p>
            Don't have an account?{" "}
            <button
              onClick={() => onToggleSignUp(true)}
              className="text-primary hover:underline font-medium"
            >
              Sign up
            </button>
          </p>
        )}
      </div>
    </div>
  );
};
