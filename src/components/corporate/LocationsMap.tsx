import { MapPin, Phone, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LOCATIONS } from "@/config/locations";

export const LocationsMap = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Our Locations</h2>
        <p className="text-muted-foreground">
          Serving businesses across Nigeria with expansion to international markets
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LOCATIONS.map((location) => (
          <Card key={location.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{location.name}</CardTitle>
                </div>
                <Badge variant={location.status === 'full_operations' ? 'default' : 'outline'}>
                  {location.status === 'full_operations' ? 'Full Operations' : 'Skeletal'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Address</p>
                <p className="text-sm">{location.address}</p>
                <p className="text-sm">{location.city}, {location.country}</p>
              </div>

              {location.contact.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-primary" />
                  <span>{location.contact.phone}</span>
                </div>
              )}

              {location.contact.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>{location.contact.email}</span>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Services</p>
                <div className="flex flex-wrap gap-2">
                  {location.services.map((service) => (
                    <Badge key={service} variant="outline" className="text-xs">
                      {service.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
