
import React from 'react';
import { Users, MapPin } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "../../../../dashboard/utils";
import { useToast } from "@/components/ui/use-toast";
import PricingCard from './PricingCard';

interface OverviewTabProps {
  officeBooking: {
    type: string;
    location: string;
    start_date: string;
    end_date: string;
    capacity: number;
    amenities: string[];
  };
}

const OverviewTab: React.FC<OverviewTabProps> = ({ officeBooking }) => {
  const { toast } = useToast();
  
  // Mock function for extending lease
  const handleExtendLease = () => {
    toast({
      title: "Extension request submitted",
      description: "We'll contact you shortly to confirm the extension details."
    });
  };
  
  // Mock function for scheduling a visit
  const handleScheduleVisit = () => {
    toast({
      title: "Visit scheduled",
      description: "Your office visit has been scheduled. Check your email for details."
    });
  };

  // Handle pricing selection
  const handleSelectPricingOption = (period: string, amount: number) => {
    toast({
      title: `${period} plan selected`,
      description: `You've selected the ${period} plan for ₦${amount.toLocaleString()}.`
    });
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Office Details</CardTitle>
          <CardDescription>Information about your office space</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-4">Booking Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <p className="text-muted-foreground text-sm">Office Type</p>
                <p className="font-medium">{officeBooking.type}</p>
              </div>
              <div className="border rounded-lg p-4">
                <p className="text-muted-foreground text-sm">Start Date</p>
                <p className="font-medium">{formatDate(officeBooking.start_date)}</p>
              </div>
              <div className="border rounded-lg p-4">
                <p className="text-muted-foreground text-sm">End Date</p>
                <p className="font-medium">{formatDate(officeBooking.end_date)}</p>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-medium mb-4">Office Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Users className="h-5 w-5 mr-2 text-primary" />
                  <p className="font-medium">Capacity</p>
                </div>
                <p className="text-muted-foreground">
                  {officeBooking.capacity} people
                </p>
              </div>
              <div className="border rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <MapPin className="h-5 w-5 mr-2 text-primary" />
                  <p className="font-medium">Location</p>
                </div>
                <p className="text-muted-foreground">
                  {officeBooking.location}
                </p>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-medium mb-4">Amenities</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {officeBooking.amenities.map((amenity, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <p className="font-medium">{amenity}</p>
                </div>
              ))}
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-medium mb-4">Lease Renewal Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PricingCard
                title="Monthly"
                description="Flexible monthly commitment"
                features={[
                  "Month-to-month flexibility",
                  "All utilities included",
                  "24/7 access",
                  "Meeting room credits"
                ]}
                options={[
                  { period: "1 Month", amount: 500000 }
                ]}
                onSelectOption={handleSelectPricingOption}
              />
              
              <PricingCard
                title="Quarterly"
                description="Save with a 3-month commitment"
                features={[
                  "Quarterly commitment",
                  "All utilities included",
                  "24/7 access",
                  "Meeting room credits",
                  "10% discount on monthly rate"
                ]}
                options={[
                  { period: "3 Months", amount: 1350000, isMostPopular: true }
                ]}
                onSelectOption={handleSelectPricingOption}
              />
              
              <PricingCard
                title="Yearly"
                description="Maximum savings with annual lease"
                features={[
                  "Annual commitment",
                  "All utilities included",
                  "24/7 access",
                  "Meeting room credits",
                  "Priority maintenance",
                  "Free business address",
                  "15% discount on monthly rate"
                ]}
                options={[
                  { period: "12 Months", amount: 5100000 }
                ]}
                onSelectOption={handleSelectPricingOption}
              />
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleScheduleVisit}>
                Schedule a Visit
              </Button>
              <Button variant="outline" onClick={handleExtendLease}>
                Extend Lease
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewTab;
