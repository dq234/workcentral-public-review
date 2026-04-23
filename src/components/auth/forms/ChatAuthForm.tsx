
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, AlertCircle } from "lucide-react";
import { useAuthActions } from "@/hooks/auth/useAuthActions";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Define the form schema for chat auth (simplified version)
const chatAuthSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type ChatAuthFormData = z.infer<typeof chatAuthSchema>;

interface ChatAuthFormProps {
  onSuccess: () => void;
}

export const ChatAuthForm: React.FC<ChatAuthFormProps> = ({ onSuccess }) => {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string>("");
  const { signIn } = useAuthActions();
  
  // Setup form with react-hook-form
  const form = useForm<ChatAuthFormData>({
    resolver: zodResolver(chatAuthSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: ChatAuthFormData) => {
    console.log('ChatAuthForm: Starting sign in process');
    setIsLoading(true);
    setError("");
    
    try {
      const result = await signIn(values.email, values.password);
      
      if (result.success) {
        console.log('ChatAuthForm: Sign in successful');
        onSuccess();
      } else {
        console.error('ChatAuthForm: Sign in failed:', result.error);
        setError(result.error || "Authentication failed");
      }
    } catch (error: any) {
      console.error("ChatAuthForm: Authentication error:", error.message);
      setError(error.message || "An error occurred during authentication");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground text-center">
        Please sign in to continue with chat support
      </p>
      
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="••••••••"
                    type="password"
                    autoComplete="current-password"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging in...
              </>
            ) : (
              "Log in to Chat"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
};
