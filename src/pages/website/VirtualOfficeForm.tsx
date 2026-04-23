
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import PlanSelection from '@/components/virtual-office/PlanSelection';
import BillingCycleSelector from '@/components/virtual-office/BillingCycleSelector';
import ContactInformation from '@/components/virtual-office/ContactInformation';
import AddOnSelection from '@/components/virtual-office/AddOnSelection';
import OrderSummary from '@/components/virtual-office/OrderSummary';
import TermsAgreement from '@/components/virtual-office/TermsAgreement';
import MonthlySubscriptionWarning from '@/components/virtual-office/MonthlySubscriptionWarning';
import { 
  VirtualOfficeFormData, 
  VirtualOfficeFormProps 
} from '@/components/virtual-office/types';
import { 
  virtualOfficePlans, 
  virtualOfficeAddOns 
} from '@/components/virtual-office/constants';

const VirtualOfficeForm: React.FC<VirtualOfficeFormProps> = ({
  onSubmit,
  isSubmitting = false
}) => {
  const [selectedPlan, setSelectedPlan] = useState("standard");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [contactInfo, setContactInfo] = useState({
    name: "",
    email: "",
    phone: "",
    company: ""
  });
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const handlePlanSelection = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleBillingCycleChange = (cycle: "monthly" | "yearly") => {
    setBillingCycle(cycle);
  };

  const handleContactInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setContactInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleAddOnToggle = (addonId: string) => {
    setSelectedAddOns(prev => 
      prev.includes(addonId) 
        ? prev.filter(id => id !== addonId) 
        : [...prev, addonId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!contactInfo.name || !contactInfo.email || !contactInfo.phone || !contactInfo.company) {
      toast.error("Please fill in all contact information fields");
      return;
    }
    
    if (!agreeToTerms) {
      toast.error("You must agree to the terms and conditions");
      return;
    }
    
    // Prepare form data
    const formData: VirtualOfficeFormData = {
      planType: selectedPlan,
      billingCycle: billingCycle,
      addOns: selectedAddOns,
      contactInfo: {
        firstName: contactInfo.name.split(' ')[0],
        lastName: contactInfo.name.split(' ').slice(1).join(' '),
        email: contactInfo.email,
        phone: contactInfo.phone,
        company: contactInfo.company
      },
      termsAgreed: agreeToTerms
    };
    
    // Submit the form
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-2xl font-semibold mb-6">Select Your Plan</h2>
          <PlanSelection 
            plans={virtualOfficePlans}
            selectedPlan={selectedPlan}
            billingCycle={billingCycle}
            onPlanChange={handlePlanSelection}
          />
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-2xl font-semibold mb-6">Billing Options</h2>
          <BillingCycleSelector 
            value={billingCycle}
            onValueChange={handleBillingCycleChange}
          />
          
          {billingCycle === "monthly" && (
            <div className="mt-4">
              <MonthlySubscriptionWarning />
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <AddOnSelection 
            addOns={virtualOfficeAddOns}
            selectedAddOns={selectedAddOns}
            onAddOnToggle={handleAddOnToggle}
          />
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <ContactInformation 
            contactInfo={contactInfo}
            onChange={handleContactInfoChange}
          />
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <OrderSummary 
            selectedPlan={selectedPlan}
            billingCycle={billingCycle}
            selectedAddOns={selectedAddOns}
            plans={virtualOfficePlans}
          />
          
          <div className="mt-6">
            <TermsAgreement 
              agreeToTerms={agreeToTerms}
              onChange={setAgreeToTerms}
            />
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Processing..." : "Continue to Payment"}
        </Button>
      </div>
    </form>
  );
};

export default VirtualOfficeForm;
