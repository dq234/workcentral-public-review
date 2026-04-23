
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Square, Users, Check, Wrench } from 'lucide-react';
import { OfficeSuite } from '@/types/workspace';
import { formatCurrency } from '@/services/workspaceService';
import { getLocationById } from '@/data/locations';

export interface OfficeSuiteCardProps {
  suite: OfficeSuite;
  onView: (suite: OfficeSuite) => void;
  onBook: (suite: OfficeSuite) => void;
}

const OfficeSuiteCard: React.FC<OfficeSuiteCardProps> = ({ suite, onView, onBook }) => {
  // Get location status from locations data
  const location = getLocationById(suite.location_id);
  const isLocationUnderMaintenance = location?.status === 'maintenance';
  const isAvailable = suite.status === 'available' && !isLocationUnderMaintenance;

  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className="relative h-48 bg-muted">
        {suite.images && suite.images.length > 0 ? (
          <img 
            src={suite.images[0]} 
            alt={`Office Suite ${suite.suite_number}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <Square className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        <Badge 
          className={`absolute top-2 right-2 ${
            isLocationUnderMaintenance
              ? 'bg-red-500' 
              : suite.status === 'available' 
              ? 'bg-green-500' 
              : suite.status === 'maintenance' 
                ? 'bg-yellow-500' 
                : 'bg-red-500'
          }`}
        >
          {isLocationUnderMaintenance ? (
            <>
              <Wrench className="h-3 w-3 mr-1" />
              Maintenance
            </>
          ) : (
            suite.status === 'available' ? 'Available' : 
            suite.status === 'maintenance' ? 'Maintenance' : 'Occupied'
          )}
        </Badge>
      </div>
      
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">
          {suite.location_name} - Suite {suite.suite_number}
        </CardTitle>
        <CardDescription className="flex items-center gap-1">
          <Square className="h-4 w-4" /> {suite.size_sqft} sq ft
          <span className="mx-1">•</span>
          <Users className="h-4 w-4" /> Up to {suite.capacity} people
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground mb-4">
          {suite.description.length > 100 
            ? `${suite.description.substring(0, 100)}...` 
            : suite.description}
        </p>
        
        {suite.amenities && suite.amenities.length > 0 && (
          <div className="space-y-1 mt-2">
            <p className="text-sm font-medium">Key Amenities:</p>
            <ul className="text-sm">
              {suite.amenities.slice(0, 3).map((amenity, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-green-500 mt-0.5" />
                  <span>{amenity}</span>
                </li>
              ))}
              {suite.amenities.length > 3 && (
                <li className="text-sm text-muted-foreground">
                  +{suite.amenities.length - 3} more amenities
                </li>
              )}
            </ul>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="border-t pt-4 flex-shrink-0">
        <div className="w-full space-y-3">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">Monthly from</div>
            <div className="text-lg font-bold">
              {formatCurrency(suite.price_monthly)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => onView(suite)}>
              View Details
            </Button>
            <Button 
              onClick={() => onBook(suite)}
              disabled={!isAvailable}
            >
              {isLocationUnderMaintenance ? 'Under Maintenance' : 'Book Now'}
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};

export default OfficeSuiteCard;
