
import React, { useState } from "react";
import { useSubscription } from '@/hooks/useSubscription';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PasswordResetData, passwordResetSchema } from "@/pages/auth/validation/passwordResetSchema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ShieldAlert, KeyRound, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { resetPassword } from "@/pages/auth/services/passwordResetService";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { checkUserPermission } from "@/pages/auth/services/passwordResetService";

const AdminPasswordReset = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [lastReset, setLastReset] = useState<string | null>(null);
  const { user } = useAuth();

  const form = useForm<PasswordResetData>({
    resolver: zodResolver(passwordResetSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  React.useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        try {
          const isUserAdmin = await checkUserPermission(user.id);
          setIsAdmin(isUserAdmin);
          if (!isUserAdmin) {
            setError("You do not have permission to access this tool.");
          }
        } catch (err) {
          console.error("Error checking admin status:", err);
          setError("Could not verify admin privileges.");
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setError("You must be logged in to use this tool.");
      }
    };

    checkAdminStatus();
  }, [user]);

  const onSubmit = async (data: PasswordResetData) => {
    if (isAdmin !== true) {
      toast.error("You do not have permission to reset passwords");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    try {
      // For admin users, we pass empty string as admin key since we already verified admin status
      const { data: resetData } = await resetPassword(data.email, data.password, "");
      
      console.log("Reset response:", resetData);

      toast.success("Password has been reset successfully", {
        description: `The password for ${data.email} has been updated.`,
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      });
      
      setLastReset(data.email);
      form.reset();
    } catch (error: any) {
      console.error("Password reset error:", error);
      
      // Set detailed error message
      setError(error.message || "Failed to reset password. Please try again.");
      
      // Handle specific error messages
      if (error.message?.includes("User not found")) {
        toast.error("User account not found", {
          description: "The email address you entered does not exist in our system.",
          icon: <AlertCircle className="h-5 w-5 text-red-500" />
        });
      } else {
        toast.error(error.message || "Failed to reset password", {
          description: "Please try again or contact support.",
          icon: <AlertCircle className="h-5 w-5 text-red-500" />
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAdmin === false) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Card className="border-destructive">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldAlert className="text-destructive h-6 w-6" />
              <CardTitle>Access Denied</CardTitle>
            </div>
            <CardDescription>
              You do not have sufficient permissions to access this tool.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl">
      <Card className="border-amber-200 shadow-sm">
        <CardHeader className="bg-amber-50 border-b border-amber-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-full">
              <KeyRound className="h-5 w-5 text-amber-700" />
            </div>
            <div>
              <CardTitle>Admin Password Reset Tool</CardTitle>
              <CardDescription>
                Reset a user's password directly without sending a reset email
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {lastReset && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertDescription className="text-green-800">
                Password was successfully reset for {lastReset}
              </AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User Email</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder="Enter user's email address"
                        disabled={isSubmitting}
                        className="border-amber-200 focus:border-amber-300"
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
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="Enter new password"
                        disabled={isSubmitting}
                        className="border-amber-200 focus:border-amber-300"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="Confirm new password"
                        disabled={isSubmitting}
                        className="border-amber-200 focus:border-amber-300"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  disabled={isSubmitting || isAdmin !== true}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Resetting Password...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPasswordReset;
