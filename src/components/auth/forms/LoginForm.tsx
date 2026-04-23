
import React, { useState } from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { loginSchema, type LoginFormData } from "@/pages/auth/validation/authSchema";
import { EmailField } from "@/pages/auth/components/EmailField";
import { PasswordField } from "@/pages/auth/components/PasswordField";
import { RememberMeField } from "@/pages/auth/components/RememberMeField";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import { GoogleSignInButton } from "@/pages/auth/components/GoogleSignInButton";
import { BizavestSignInButton } from "@/pages/auth/components/BizavestSignInButton";
import { toast } from "sonner";

interface LoginFormProps {
  onSuccess?: () => void;
  onForgotPassword?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, onForgotPassword }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signInWithGoogle } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const handleSubmit = async (data: LoginFormData) => {
    console.log('LoginForm: Starting login process for:', data.email);
    setIsSubmitting(true);
    
    try {
      const result = await signIn(data.email, data.password);
      console.log('LoginForm: Sign in result:', result);
      
      if (result.success) {
        toast.success("Welcome back!", {
          description: "You have been signed in successfully.",
        });
        // Use role-based routing instead of generic onSuccess
        redirectToDashboard();
      } else {
        toast.error("Sign in failed", {
          description: result.error || "Please check your credentials and try again.",
        });
      }
    } catch (error) {
      console.error("LoginForm: Unexpected error:", error);
      toast.error("An unexpected error occurred", {
        description: "Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    console.log('LoginForm: Starting Google sign in');
    try {
      const result = await signInWithGoogle();
      console.log('LoginForm: Google sign in result:', result);
      
      if (result.success) {
        toast.success("Redirecting to Google...");
      }
    } catch (error) {
      console.error("LoginForm: Google sign in error:", error);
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
          type="login"
        />
        <RememberMeField form={form} />
        
        <div className="space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="border-t w-full border-gray-200"></div>
            <div className="bg-background px-2 text-xs text-muted-foreground">OR</div>
            <div className="border-t w-full border-gray-200"></div>
          </div>

          {/* Bizavest SSO - Primary identity provider */}
          <BizavestSignInButton />

          <GoogleSignInButton onClick={handleGoogleSignIn} />

          {onForgotPassword && (
            <div className="text-center">
              <Button
                type="button"
                variant="link"
                className="text-sm text-muted-foreground hover:text-primary"
                onClick={onForgotPassword}
              >
                Forgot password?
              </Button>
            </div>
          )}
        </div>
      </form>
    </Form>
  );
};
