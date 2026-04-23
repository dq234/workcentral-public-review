
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface TermsAgreementProps {
  agreeToTerms: boolean;
  onChange: (checked: boolean) => void;
}

const TermsAgreement: React.FC<TermsAgreementProps> = ({
  agreeToTerms,
  onChange
}) => {
  return (
    <div className="flex items-start space-x-3">
      <Checkbox
        id="terms"
        checked={agreeToTerms}
        onCheckedChange={(checked) => onChange(checked === true)}
        required
      />
      <div className="space-y-1">
        <Label
          htmlFor="terms"
          className="font-medium cursor-pointer"
        >
          I agree to the Terms and Conditions
        </Label>
        <p className="text-sm text-muted-foreground">
          By subscribing, you agree to our{" "}
          <Popover>
            <PopoverTrigger asChild>
              <span className="underline cursor-pointer text-primary">
                terms and conditions
              </span>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4">
              <h4 className="font-semibold mb-2">Virtual Office Terms</h4>
              <ul className="text-sm space-y-2">
                <li>• Minimum commitment periods apply (12 months for yearly, 3 months for monthly plans)</li>
                <li>• Address usage is monitored for billing compliance</li>
                <li>• Mail forwarding fees may apply depending on your plan</li>
                <li>• Meeting room hours must be booked in advance</li>
                <li>• Services are subject to fair usage policies</li>
              </ul>
            </PopoverContent>
          </Popover>
          {" "}and acknowledge our address monitoring system for billing purposes.
        </p>
      </div>
    </div>
  );
};

export default TermsAgreement;
