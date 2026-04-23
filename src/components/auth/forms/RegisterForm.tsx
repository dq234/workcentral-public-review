
import React, { useState } from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { registrationSchema, type RegistrationFormData } from "@/pages/auth/validation/authSchema";
import { EmailField } from "@/pages/auth/components/EmailField";
import { PasswordField } from "@/pages/auth/components/PasswordField";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import { GoogleSignInButton } from "@/pages/auth/components/GoogleSignInButton";
import { toast } from "sonner";

interface RegisterFormProps {
  onSuccess?: () => void;
  planId?: string | null;
  billingCycle?: string | null;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ 
  onSuccess, 
  planId, 
  billingCycle 
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const handleSubmit = async (data: RegistrationFormData) => {
    console.log('RegisterForm: Starting registration process for:', data.email);
    setIsSubmitting(true);
    
    try {
      const metadata = {
        selectedPlan: planId,
        billingCycle: billingCycle,
      };

      const result = await signUp(data.email, data.password, metadata);
      console.log('RegisterForm: Sign up result:', result);
      
      if (result.success) {
        toast.success("Registration successful!", {
          description: "Please check your email for verification.",
        });
        if (onSuccess) {
          onSuccess();
        } else {
          redirectToDashboard();
        }
      } else {
        toast.error("Registration failed", {
          description: result.error || "Please try again.",
        });
      }
    } catch (error) {
      console.error("RegisterForm: Unexpected error:", error);
      toast.error("An unexpected error occurred", {
        description: "Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    console.log('RegisterForm: Starting Google sign in');
    try {
      const result = await signInWithGoogle();
      console.log('RegisterForm: Google sign in result:', result);
      
      if (result.success) {
        toast.success("Redirecting to Google...");
      }
    } catch (error) {
      console.error("RegisterForm: Google sign in error:", error);
      toast.error("Google sign in failed", {
        description: "Please try again later.",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <EmailField form={form} isSubmitting={isSubmitting} />
        <PasswordField 
          form={form} 
          isSubmitting={isSubmitting} 
          type="signup"
        />
        
        <div className="space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Sign Up"
            )}
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="border-t w-full border-gray-200"></div>
            <div className="bg-background px-2 text-xs text-muted-foreground">OR</div>
            <div className="border-t w-full border-gray-200"></div>
          </div>

          <GoogleSignInButton onClick={handleGoogleSignIn} />
        </div>
      </form>
    </Form>
  );
};
