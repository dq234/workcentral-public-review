
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PaymentSummary from "./components/PaymentSummary";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const PaymentPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentCompleted, setPaymentCompleted] = React.useState(false);
  
  // Get payment details from location state
  const paymentDetails = location.state || {};
  
  // Handle payment completion
  const handlePaymentComplete = (paymentMethod: string) => {
    setPaymentCompleted(true);
    
    // Store payment method for verification
    localStorage.setItem('paymentMethod', paymentMethod);
    
    // For bank transfers, redirect to success page directly
    if (paymentMethod === 'bank_transfer') {
      navigate('/payment-success');
    }
    // For online payments, redirect is handled by the payment processor callback
  };

  // If no payment details, redirect back to virtual office page
  useEffect(() => {
    if (!location.state || !location.state.amount) {
      navigate('/virtual-office');
    }
  }, [location.state, navigate]);

  // Get current user email from supabase if possible
  const [userEmail, setUserEmail] = React.useState<string>("");
  
  useEffect(() => {
    const getUserEmail = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user?.email) {
          setUserEmail(data.session.user.email);
        }
      } catch (error) {
        console.error("Error fetching user email:", error);
      }
    };
    
    getUserEmail();
  }, []);

  // Format billing cycle display text
  const formatBillingCycle = (cycle: string) => {
    switch (cycle) {
      case 'quarterly':
        return 'Quarterly (3 months)';
      case 'yearly':
        return 'Yearly (12 months)';
      default:
        return 'Monthly';
    }
  };

  // Use email from paymentDetails if available, otherwise fallback to user email or default
  const customerEmail = paymentDetails.customerEmail || userEmail || 'customer@example.com';

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <Button 
        variant="ghost" 
        className="mb-6 flex items-center gap-2"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      
      <h1 className="text-3xl font-bold mb-2">Complete Your Purchase</h1>
      <p className="text-muted-foreground mb-8">
        You're one step away from setting up your virtual office.
      </p>
      
      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3">
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Payment Details</h2>
              <Separator className="mb-6" />
              
              <PaymentSummary 
                amount={paymentDetails.amount || 0}
                orderId={paymentDetails.orderId || `order-${Date.now()}`}
                orderDescription={paymentDetails.orderDescription || "Virtual Office Subscription"}
                customerName={paymentDetails.customerName || ""}
                customerEmail={customerEmail}
                billingCycle={paymentDetails.billingCycle || "monthly"}
                onComplete={handlePaymentComplete}
                isProcessing={paymentCompleted}
              />
            </CardContent>
          </Card>
        </div>
        
        <div className="md:col-span-2">
          <Card className="shadow-sm bg-gray-50">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              <Separator className="mb-6" />
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Plan:</span>
                  <span className="font-medium">{paymentDetails.orderDescription}</span>
                </div>
                
                {paymentDetails.customerName && (
                  <div className="flex justify-between">
                    <span>Business Name:</span>
                    <span className="font-medium">{paymentDetails.customerName}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span>Email:</span>
                  <span className="font-medium">{customerEmail}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Billing Cycle:</span>
                  <span className="font-medium">
                    {formatBillingCycle(paymentDetails.billingCycle || "monthly")}
                  </span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between font-bold">
                  <span>Total:</span>
                  <span>
                    {new Intl.NumberFormat('en-NG', {
                      style: 'currency',
                      currency: 'NGN',
                      minimumFractionDigits: 0
                    }).format(paymentDetails.amount || 0)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="mt-6 text-sm text-muted-foreground">
            <p>Need help? Contact our support team at support@workcentral.com</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
