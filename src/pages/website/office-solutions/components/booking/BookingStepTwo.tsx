
import React from 'react';
import { FileText } from 'lucide-react';
import { BookingInfo } from '../../types';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface BookingStepTwoProps {
  bookingInfo: BookingInfo;
  handleBookingInfoChange: (field: keyof BookingInfo, value: string | boolean) => void;
  openContractModal: () => void;
}

const BookingStepTwo: React.FC<BookingStepTwoProps> = ({
  bookingInfo,
  handleBookingInfoChange,
  openContractModal
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name *</Label>
        <Input 
          id="name" 
          value={bookingInfo.name} 
          onChange={(e) => handleBookingInfoChange('name', e.target.value)} 
          placeholder="Enter your full name"
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="email">Email Address *</Label>
        <Input 
          id="email" 
          type="email"
          value={bookingInfo.email} 
          onChange={(e) => handleBookingInfoChange('email', e.target.value)} 
          placeholder="your@email.com"
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number *</Label>
        <Input 
          id="phone" 
          value={bookingInfo.phone} 
          onChange={(e) => handleBookingInfoChange('phone', e.target.value)} 
          placeholder="Enter your phone number"
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="company">Company Name *</Label>
        <Input 
          id="company" 
          value={bookingInfo.company} 
          onChange={(e) => handleBookingInfoChange('company', e.target.value)} 
          placeholder="Enter your company name"
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="address">Business Address *</Label>
        <Input 
          id="address" 
          value={bookingInfo.address} 
          onChange={(e) => handleBookingInfoChange('address', e.target.value)} 
          placeholder="Enter your business address"
          required
        />
      </div>
      
      {bookingInfo.spaceType === 'office' && (
        <>
          <div className="space-y-2">
            <Label htmlFor="rep">Company Representative *</Label>
            <Input 
              id="rep" 
              value={bookingInfo.companyRepresentative} 
              onChange={(e) => handleBookingInfoChange('companyRepresentative', e.target.value)} 
              placeholder="Enter name of company representative"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="designation">Designation *</Label>
            <Input 
              id="designation" 
              value={bookingInfo.companyDesignation} 
              onChange={(e) => handleBookingInfoChange('companyDesignation', e.target.value)} 
              placeholder="Enter your role/designation"
              required
            />
          </div>
        </>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="notes">Additional Notes</Label>
        <textarea 
          id="notes"
          value={bookingInfo.additionalNotes} 
          onChange={(e) => handleBookingInfoChange('additionalNotes', e.target.value)} 
          placeholder="Any special requirements or information"
          className="w-full min-h-[100px] p-3 border rounded-md"
        />
      </div>
      
      {/* Agreement checkbox */}
      <div className="flex items-start space-x-2 pt-2">
        <Checkbox 
          id="terms" 
          checked={bookingInfo.agreementAccepted}
          onCheckedChange={(checked) => handleBookingInfoChange('agreementAccepted', Boolean(checked))}
        />
        <div className="grid gap-1.5 leading-none">
          <label
            htmlFor="terms"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I accept the terms and conditions
          </label>
          <p className="text-sm text-muted-foreground">
            By checking this box, you agree to our{" "}
            <Button variant="link" className="h-auto p-0 text-primary" onClick={(e) => {
              e.preventDefault();
              window.open('/terms', '_blank');
            }}>
              Terms of Service
            </Button>{" "}
            and{" "}
            <Button variant="link" className="h-auto p-0 text-primary" onClick={(e) => {
              e.preventDefault();
              window.open('/privacy', '_blank');
            }}>
              Privacy Policy
            </Button>
          </p>
        </div>
      </div>
      
      {/* Service Agreement Link for Office Spaces */}
      {bookingInfo.spaceType === 'office' && (
        <div className="border border-primary/20 bg-primary/5 rounded-lg p-4 mt-4">
          <div className="flex items-center">
            <FileText className="h-5 w-5 text-primary mr-2" />
            <h3 className="font-medium">Service Agreement Required</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-2 mb-3">
            For office spaces, you need to review and sign our Service Agreement before proceeding.
          </p>
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={openContractModal}
            disabled={!bookingInfo.company || !bookingInfo.address}
          >
            {bookingInfo.contractSigned ? "View Signed Agreement" : "Review & Sign Agreement"}
          </Button>
          {(!bookingInfo.company || !bookingInfo.address) && (
            <p className="text-xs text-orange-600 mt-2">
              * Fill out company name and address above first
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingStepTwo;
