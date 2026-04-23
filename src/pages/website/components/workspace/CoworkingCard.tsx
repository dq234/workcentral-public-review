
import { CoworkingSpace } from "@/types/workspace";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Check, Info, Wrench } from "lucide-react";
import { formatCurrency } from "@/services/workspaceService";
import { Link } from "react-router-dom";
import { getLocationById } from '@/data/locations';

interface CoworkingCardProps {
  coworking: CoworkingSpace;
  showDetailsLink?: boolean;
}

const CoworkingCard = ({ coworking, showDetailsLink = true }: CoworkingCardProps) => {
  // Get location status from locations data
  const location = getLocationById(coworking.location_id);
  const isLocationUnderMaintenance = location?.status === 'maintenance';
  const isAvailable = coworking.status === 'available' && !isLocationUnderMaintenance;

  // Get available pricing options
  const getPricingOptions = () => {
    const options = [];
    if (coworking.hourly_rate) options.push({ label: 'Hourly', rate: coworking.hourly_rate });
    if (coworking.daily_rate) options.push({ label: 'Daily', rate: coworking.daily_rate });
    if (coworking.weekly_rate) options.push({ label: 'Weekly', rate: coworking.weekly_rate });
    if (coworking.monthly_rate) options.push({ label: 'Monthly', rate: coworking.monthly_rate });
    return options;
  };

  const pricingOptions = getPricingOptions();

  return (
    <Card className="overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl">{coworking.location_name}</CardTitle>
          <Badge variant={isLocationUnderMaintenance ? 'destructive' : coworking.status === 'available' ? 'default' : 'secondary'}>
            {isLocationUnderMaintenance ? (
              <>
                <Wrench className="h-3 w-3 mr-1" />
                Maintenance
              </>
            ) : (
              coworking.status === 'available' ? 'Available' : 
              coworking.status === 'full' ? 'Expanding' : 'Maintenance'
            )}
          </Badge>
        </div>
        <CardDescription className="flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          <span>{coworking.location_id.replace('lagos-', '').replace('portharcourt-', 'PH ').replace('-', ' ')}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-4 flex-grow">
        <div className="space-y-4">
          {coworking.description && <p className="text-muted-foreground text-sm">{coworking.description}</p>}
          
          {coworking.operating_hours && (
            <div className="flex items-start gap-2 text-sm">
              <Clock className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="font-medium">Operating Hours</p>
                <p className="text-muted-foreground">{coworking.operating_hours}</p>
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <p className="font-medium text-sm">Amenities</p>
            <div className="grid grid-cols-1 gap-1">
              {coworking.amenities.slice(0, 4).map((amenity, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span className="text-sm">{amenity}</span>
                </div>
              ))}
              {coworking.amenities.length > 4 && (
                <span className="text-sm text-muted-foreground">+ {coworking.amenities.length - 4} more</span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col space-y-3 pt-0 border-t p-4">
        <div className="grid grid-cols-2 gap-2 w-full">
          {pricingOptions.map((option, index) => (
            <div key={index}>
              <p className="text-xs text-muted-foreground">{option.label}</p>
              <p className="font-medium">{formatCurrency(option.rate)}</p>
            </div>
          ))}
        </div>
        
        {showDetailsLink && (
          <Button 
            asChild={isAvailable} 
            className="w-full" 
            disabled={!isAvailable}
          >
            {isAvailable ? (
              <Link to={`/office-solutions/coworking/${coworking.id}`}>
                View Details
              </Link>
            ) : (
              <span>{coworking.status === 'full' ? 'Expanding' : 'Under Maintenance'}</span>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default CoworkingCard;
