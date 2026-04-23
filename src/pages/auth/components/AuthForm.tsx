
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { authSchema, type AuthFormData } from "../validation/authSchema";
import { EmailField } from "./EmailField";
import { PasswordField } from "./PasswordField";
import { RememberMeField } from "./RememberMeField";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { GoogleSignInButton } from "./GoogleSignInButton";
// GTM integration will be added later

interface AuthFormProps {
  isSignUp: boolean;
  onForgotPassword?: () => void;
  loading?: boolean;
  onSubmit: (email: string, password: string) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
}

export const AuthForm = ({ isSignUp, onForgotPassword, loading: externalLoading, onSubmit, onGoogleSignIn }: AuthFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  // GTM tracking will be added later
  
  // Use external loading state if provided, otherwise use internal state
  const loading = externalLoading !== undefined ? externalLoading : isSubmitting;

  const form = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const handleSubmit = async (data: AuthFormData) => {
    if (!externalLoading) setIsSubmitting(true);
    try {
      await onSubmit(data.email, data.password);
    } catch (error) {
      console.error("Auth error:", error);
    } finally {
      if (!externalLoading) setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await onGoogleSignIn();
    } catch (error) {
      throw error;
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <EmailField form={form} isSubmitting={loading} />
        <PasswordField 
          form={form} 
          isSubmitting={loading} 
          type={isSignUp ? "signup" : "login"}
        />
        {!isSignUp && <RememberMeField form={form} />}
        
        <div className="space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isSignUp ? "Creating Account..." : "Authenticating..."}
              </>
            ) : (
              isSignUp ? "Sign Up" : "Sign In"
            )}
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="border-t w-full border-gray-200"></div>
            <div className="bg-background px-2 text-xs text-muted-foreground">OR</div>
            <div className="border-t w-full border-gray-200"></div>
          </div>

          <GoogleSignInButton onClick={handleGoogleSignIn} />

          {!isSignUp && onForgotPassword && (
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
