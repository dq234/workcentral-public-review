
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Users, 
  Clock, 
  Wifi, 
  Coffee, 
  Car, 
  Monitor,
  Phone,
  Printer,
  Star,
  ArrowRight
} from "lucide-react";
import { UnifiedBookingForm } from "@/components/booking/UnifiedBookingForm";
import { ServiceType } from "@/types/booking";

// Mock data for workspace types
const workspaceTypes = [
  {
    id: "coworking",
    type: "coworking-space" as ServiceType,
    title: "Coworking Spaces",
    description: "Flexible workspace for individuals and teams",
    features: ["Hot desks", "Dedicated desks", "24/7 access", "Community events"],
    pricing: "From ₦5,000/day",
    image: "/api/placeholder/400/300",
    locations: 8
  },
  {
    id: "meeting-rooms",
    type: "meeting-room" as ServiceType,
    title: "Meeting Rooms",
    description: "Professional meeting spaces for teams",
    features: ["Video conferencing", "Whiteboard", "Projector", "Catering available"],
    pricing: "From ₦8,000/hour",
    image: "/api/placeholder/400/300",
    locations: 12
  },
  {
    id: "private-offices",
    type: "office-suite" as ServiceType,
    title: "Private Offices",
    description: "Dedicated office space for your team",
    features: ["Furnished", "Private entrance", "Storage", "Reception services"],
    pricing: "From ₦150,000/month",
    image: "/api/placeholder/400/300",
    locations: 5
  }
];

// Mock data for featured locations
const featuredLocations = [
  {
    id: "alaka-estate",
    name: "Alaka Estate Hub (HQ)",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos",
    rating: 4.9,
    amenities: ["Wifi", "Coffee", "Parking", "Conference rooms"],
    workspaceTypes: ["Coworking", "Meeting Rooms", "Private Offices"]
  },
  {
    id: "ogunlana-drive",
    name: "Ogunlana Drive Hub",
    address: "8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere, Lagos",
    rating: 4.8,
    amenities: ["Wifi", "Coffee", "Parking", "Phone booths"],
    workspaceTypes: ["Coworking", "Meeting Rooms", "Private Offices"]
  },
  {
    id: "ilupeju",
    name: "Ilupeju Hub",
    address: "9B Tinubu Road, Ilupeju, Lagos",
    rating: 4.7,
    amenities: ["Wifi", "Coffee", "Parking"],
    workspaceTypes: ["Coworking", "Meeting Rooms"]
  }
];

const WorkspaceBooking = () => {
  const [searchParams] = useSearchParams();
  const [selectedWorkspace, setSelectedWorkspace] = useState<ServiceType | null>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  
  // Get initial service type from URL params
  const serviceParam = searchParams.get('service');
  const initialServiceType = serviceParam as ServiceType;

  const handleWorkspaceSelect = (workspaceType: ServiceType) => {
    setSelectedWorkspace(workspaceType);
    setShowBookingForm(true);
  };

  const handleBookingComplete = (bookingId: string) => {
    setShowBookingForm(false);
    setSelectedWorkspace(null);
  };

  if (showBookingForm && selectedWorkspace) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto py-8 px-4">
          <div className="max-w-4xl mx-auto">
            <Button 
              variant="outline" 
              onClick={() => setShowBookingForm(false)}
              className="mb-6"
            >
              ← Back to Workspace Selection
            </Button>
            
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Book Your {selectedWorkspace.replace('-', ' ')}</h1>
              <p className="text-muted-foreground">
                Complete your booking in a few simple steps
              </p>
            </div>
            
            <UnifiedBookingForm
              initialServiceType={selectedWorkspace}
              onBookingCreate={handleBookingComplete}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Find Your Perfect Workspace</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover premium workspace solutions across Lagos. From hot desks to private offices, 
            we have the perfect space for your business needs.
          </p>
        </div>

        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
            <TabsTrigger value="browse">Browse Workspaces</TabsTrigger>
            <TabsTrigger value="locations">Our Locations</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-8">
            {/* Workspace Types Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workspaceTypes.map((workspace) => (
                <Card key={workspace.id} className="hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-muted rounded-t-lg flex items-center justify-center">
                    <Monitor className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">{workspace.title}</CardTitle>
                      <Badge variant="secondary">{workspace.locations} locations</Badge>
                    </div>
                    <p className="text-muted-foreground">{workspace.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {workspace.features.map((feature, index) => (
                        <div key={index} className="flex items-center text-sm">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2" />
                          {feature}
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between pt-4">
                      <span className="text-lg font-semibold text-primary">
                        {workspace.pricing}
                      </span>
                      <Button 
                        onClick={() => handleWorkspaceSelect(workspace.type)}
                        className="group"
                      >
                        Book Now
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
              <Card className="text-center p-6">
                <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">25+</div>
                <div className="text-sm text-muted-foreground">Locations</div>
              </Card>
              <Card className="text-center p-6">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">500+</div>
                <div className="text-sm text-muted-foreground">Happy Members</div>
              </Card>
              <Card className="text-center p-6">
                <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">24/7</div>
                <div className="text-sm text-muted-foreground">Access</div>
              </Card>
              <Card className="text-center p-6">
                <Star className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">4.8</div>
                <div className="text-sm text-muted-foreground">Avg Rating</div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="locations" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredLocations.map((location) => (
                <Card key={location.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{location.name}</CardTitle>
                        <div className="flex items-center mt-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium ml-1">{location.rating}</span>
                        </div>
                      </div>
                      <MapPin className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">{location.address}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Available Workspaces</h4>
                      <div className="flex flex-wrap gap-1">
                        {location.workspaceTypes.map((type) => (
                          <Badge key={type} variant="outline" className="text-xs">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium mb-2">Amenities</h4>
                      <div className="flex items-center gap-3">
                        {location.amenities.includes("Wifi") && <Wifi className="h-4 w-4" />}
                        {location.amenities.includes("Coffee") && <Coffee className="h-4 w-4" />}
                        {location.amenities.includes("Parking") && <Car className="h-4 w-4" />}
                        {location.amenities.includes("Phone booths") && <Phone className="h-4 w-4" />}
                        {location.amenities.includes("Conference rooms") && <Monitor className="h-4 w-4" />}
                        {location.amenities.includes("Game room") && <Users className="h-4 w-4" />}
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full">
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default WorkspaceBooking;
