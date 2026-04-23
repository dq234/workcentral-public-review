
import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { CheckCircle, Mail, Lock, Loader2 } from "lucide-react";
import { formatNgn } from "@/utils/money";

const ContinueAfterPayment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, session } = useAuth();
  const reference = searchParams.get("reference") || "";

  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [settingPassword, setSettingPassword] = useState(false);

  // If user is already logged in, redirect to dashboard
  useEffect(() => {
    if (user && session && !needsPassword) {
      navigate("/app/customer-dashboard", { replace: true });
    }
  }, [user, session, needsPassword, navigate]);

  // Fetch customer email from payment
  useEffect(() => {
    if (!reference) return;
    const fetchEmail = async () => {
      const { data } = await supabase.rpc("get_payment_by_reference", {
        p_reference: reference,
      });
      if (data && typeof data === "object" && "customer_email" in data) {
        setEmail((data as any).customer_email || "");
      }
    };
    fetchEmail();
  }, [reference]);

  const handleSendOtp = async () => {
    if (!email) {
      toast.error("No email found for this payment.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/app/customer-dashboard`,
        },
      });
      if (error) throw error;
      setOtpSent(true);
      toast.success(`Secure link sent to ${email}`);
    } catch (err: any) {
      console.error("OTP error:", err);
      toast.error(err.message || "Failed to send login link.");
    } finally {
      setLoading(false);
    }
  };

  const handleSetPassword = async () => {
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setSettingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Password set successfully!");
      setNeedsPassword(false);
      navigate("/app/customer-dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err.message || "Failed to set password.");
    } finally {
      setSettingPassword(false);
    }
  };

  // If user just logged in via OTP and needs to set password
  useEffect(() => {
    if (user && session) {
      // Check if user has no identities with password (new OTP user)
      const identities = (user as any).identities || [];
      const hasPassword = identities.some(
        (id: any) => id.provider === "email" && id.identity_data?.password_set
      );
      if (!hasPassword && identities.length <= 1) {
        setNeedsPassword(true);
      }
    }
  }, [user, session]);

  if (needsPassword) {
    return (
      <div className="container max-w-md mx-auto py-16 px-4">
        <Card className="p-8">
          <div className="text-center mb-6">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
            <h2 className="text-2xl font-bold">Welcome!</h2>
            <p className="text-muted-foreground mt-2">
              Set a password so you can log in easily next time.
            </p>
          </div>
          <div className="space-y-4">
            <div>
              <Label htmlFor="password">Create Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button
              onClick={handleSetPassword}
              disabled={settingPassword}
              className="w-full"
            >
              {settingPassword ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Setting...</>
              ) : (
                "Set Password & Continue"
              )}
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate("/app/customer-dashboard", { replace: true })}
              className="w-full"
            >
              Skip for now
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-md mx-auto py-16 px-4">
      <Card className="p-8">
        <div className="text-center mb-6">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
          <h2 className="text-2xl font-bold">Payment Received!</h2>
          <p className="text-muted-foreground mt-2">
            Continue to your dashboard to manage your bookings.
          </p>
        </div>

        {!otpSent ? (
          <div className="space-y-4">
            <div>
              <Label>Your email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="pl-10"
                  readOnly={!!email}
                />
              </div>
            </div>
            <Button
              onClick={handleSendOtp}
              disabled={loading || !email}
              className="w-full"
            >
              {loading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending...</>
              ) : (
                "Send Secure Login Link"
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              We'll send a secure link to your email to access your dashboard.
            </p>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <Mail className="h-12 w-12 text-primary mx-auto" />
            <p className="font-medium">Check your email!</p>
            <p className="text-sm text-muted-foreground">
              We sent a secure login link to <strong>{email}</strong>.
              Click the link to access your dashboard.
            </p>
            <Button variant="outline" onClick={handleSendOtp} disabled={loading}>
              Resend Link
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ContinueAfterPayment;
