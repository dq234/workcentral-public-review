
import React from 'react';
import { Link } from 'react-router-dom';
import { OfficeSpace, TrainingRoom } from '../types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, MapPin, Users, Star } from 'lucide-react';

interface WorkspaceCardProps {
  space: OfficeSpace | TrainingRoom;
  spaceType: 'office' | 'training';
  onBookNow: (space: OfficeSpace | TrainingRoom, spaceType: 'office' | 'training') => void;
  formatPrice: (price: number) => string;
}

const WorkspaceCard: React.FC<WorkspaceCardProps> = ({ space, spaceType, onBookNow, formatPrice }) => {
  // Function to determine if the space is an OfficeSpace
  const isOfficeSpace = (space: OfficeSpace | TrainingRoom): space is OfficeSpace => {
    return 'price' in space && 'monthly' in space.price;
  };

  // Function to determine if the space is a TrainingRoom
  const isTrainingRoom = (space: OfficeSpace | TrainingRoom): space is TrainingRoom => {
    return 'price' in space && 'hourly' in space.price;
  };

  return (
    <Card key={space.id} className="overflow-hidden transition-all hover:shadow-lg">
      <div className="aspect-video relative bg-muted">
        <img 
          src={space.imageUrl || "/placeholder.svg"} 
          alt={space.title}
          className="object-cover w-full h-full"
        />
        {!space.available && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive" className="text-lg px-4 py-2">
              {spaceType === 'office' ? 'Currently Occupied' : 'Unavailable'}
            </Badge>
          </div>
        )}
        {space.rating && (
          <div className="absolute top-2 right-2 bg-white rounded-full px-2 py-1 flex items-center shadow-md">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400 mr-1" />
            <span className="text-sm font-medium">{space.rating}</span>
          </div>
        )}
      </div>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{space.title}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {space.location}
            </CardDescription>
          </div>
          {space.available ? (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Available
            </Badge>
          ) : 'availableFrom' in space && space.availableFrom ? (
            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
              Available from {new Date(space.availableFrom).toLocaleDateString()}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-2 text-muted-foreground" />
            <span className="text-sm">{space.capacity}</span>
          </div>
          <div>
            {isOfficeSpace(space) && (
              <>
                <span className="text-xl font-bold">{formatPrice(space.price.monthly)}</span>
                <span className="text-sm text-muted-foreground ml-1">/month</span>
              </>
            )}
            {isTrainingRoom(space) && (
              <>
                <span className="text-xl font-bold">{formatPrice(space.price.fullDay)}</span>
                <span className="text-sm text-muted-foreground ml-1">/day</span>
              </>
            )}
          </div>
        </div>
        
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Key Features:</h4>
          <ul className="text-sm space-y-1">
            {space.features.slice(0, 4).map((feature, index) => (
              <li key={index} className="flex items-start">
                <Check className="h-4 w-4 text-primary mr-2 mt-0.5" />
                <span className="text-muted-foreground">{feature}</span>
              </li>
            ))}
            {space.features.length > 4 && (
              <li className="text-sm text-primary">+ {space.features.length - 4} more amenities</li>
            )}
          </ul>
        </div>

        <div className="pt-2 grid grid-cols-3 gap-2 text-center text-sm">
          {isOfficeSpace(space) && (
            <>
              <div className="border rounded-md p-2">
                <div className="font-medium">Monthly</div>
                <div>{formatPrice(space.price.monthly)}</div>
              </div>
              <div className="border rounded-md p-2">
                <div className="font-medium">Quarterly</div>
                <div>{formatPrice(space.price.quarterly)}</div>
              </div>
              <div className="border rounded-md p-2">
                <div className="font-medium">Yearly</div>
                <div>{formatPrice(space.price.yearly)}</div>
              </div>
            </>
          )}
          {isTrainingRoom(space) && (
            <>
              <div className="border rounded-md p-2">
                <div className="font-medium">Hourly</div>
                <div>{formatPrice(space.price.hourly)}</div>
              </div>
              <div className="border rounded-md p-2">
                <div className="font-medium">Half Day</div>
                <div>{formatPrice(space.price.halfDay)}</div>
              </div>
              <div className="border rounded-md p-2">
                <div className="font-medium">Full Day</div>
                <div>{formatPrice(space.price.fullDay)}</div>
              </div>
            </>
          )}
        </div>
      </CardContent>
      <CardFooter>
        {space.available ? (
          <Button className="w-full" onClick={() => onBookNow(space, spaceType)}>
            Book Now
          </Button>
        ) : (
          <Button variant="outline" className="w-full" asChild>
            <Link to="/contact">
              {spaceType === 'office' ? 'Join Waitlist' : 'Inquire About Availability'}
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default WorkspaceCard;
