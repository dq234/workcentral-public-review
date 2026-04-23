
import React from "react";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const MonthlySubscriptionWarning: React.FC = () => {
  return (
    <Alert className="bg-amber-50 border-amber-200">
      <Info className="h-4 w-4 text-amber-600" />
      <AlertTitle className="text-amber-800">Monthly Subscription Notice</AlertTitle>
      <AlertDescription className="text-amber-700">
        Monthly subscriptions require a 3-month minimum commitment and are subject to our address usage monitoring system. We recommend yearly subscriptions for the best value and convenience.
      </AlertDescription>
    </Alert>
  );
};

export default MonthlySubscriptionWarning;
