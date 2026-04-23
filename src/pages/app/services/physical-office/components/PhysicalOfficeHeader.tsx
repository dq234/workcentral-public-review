
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from 'react-router-dom';
import { formatDate } from "../../../dashboard/utils";

interface PhysicalOfficeHeaderProps {
  officeBooking?: {
    type: string;
    location: string;
    start_date: string;
    status: string;
  };
  title?: string;
  description?: string;
}

const PhysicalOfficeHeader: React.FC<PhysicalOfficeHeaderProps> = ({ 
  officeBooking,
  title = "Physical Office",
  description = "Manage your office space booking"
}) => {
  const navigate = useNavigate();
  
  return (
    <>
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/dashboard?service=physical-office')}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      
      {officeBooking && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl">
                  {officeBooking.type} - {officeBooking.location}
                </CardTitle>
                <CardDescription>
                  Booked on {formatDate(officeBooking.start_date)}
                </CardDescription>
              </div>
              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                {officeBooking.status === 'active' ? 'Active' : officeBooking.status}
              </Badge>
            </div>
          </CardHeader>
        </Card>
      )}
    </>
  );
};

export default PhysicalOfficeHeader;
