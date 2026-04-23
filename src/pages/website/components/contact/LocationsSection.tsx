import React from "react";
import { MapPin, Phone, Mail, Clock, ExternalLink, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import BookTourButton from "./BookTourButton";
import { Link } from "react-router-dom";
import { getActiveLocations, type LocationInfo } from "@/config/locations";

const SERVICE_LABELS: Record<string, string> = {
  coworking: 'Coworking',
  private_offices: 'Private Offices',
  virtual_office: 'Virtual Office',
  meeting_rooms: 'Meeting Rooms',
  training_rooms: 'Training Rooms',
  business_setup: 'Business Setup',
};

const LocationCard: React.FC<{ location: LocationInfo }> = ({ location }) => {
  const whatsappLink = location.contact.whatsapp 
    ? `https://wa.me/${location.contact.whatsapp.replace(/\D/g, '')}?text=Hi! I'm interested in your ${location.name} location.`
    : null;

  return (
    <div className="bg-background rounded-xl border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Map Preview with Link */}
      <a 
        href={location.googleMapsUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block h-48 bg-muted relative group"
      >
        <iframe
          src={`https://maps.google.com/maps?q=${encodeURIComponent(location.address + ', ' + location.city)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`Map of ${location.name}`}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 shadow-lg">
            <ExternalLink className="h-3.5 w-3.5" />
            Open in Google Maps
          </span>
        </div>
      </a>
      
      <div className="p-6">
        <h3 className="text-xl font-bold mb-1">{location.name}</h3>
        <p className="text-sm text-muted-foreground mb-4">{location.city}</p>
        
        <div className="space-y-3 mb-5">
          <a 
            href={location.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 hover:text-primary transition-colors"
          >
            <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span className="text-sm">{location.address}</span>
          </a>
          
          {location.contact.phone && (
            <a 
              href={`tel:${location.contact.phone}`}
              className="flex items-center gap-3 hover:text-primary transition-colors"
            >
              <Phone className="h-4 w-4 text-primary shrink-0" />
              <span className="text-sm">{location.contact.phone}</span>
            </a>
          )}
          
          {location.contact.email && (
            <a 
              href={`mailto:${location.contact.email}`}
              className="flex items-center gap-3 hover:text-primary transition-colors"
            >
              <Mail className="h-4 w-4 text-primary shrink-0" />
              <span className="text-sm">{location.contact.email}</span>
            </a>
          )}
          
          {location.hours && (
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-primary shrink-0" />
              <span className="text-sm">{location.hours}</span>
            </div>
          )}
        </div>

        {/* Services Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {location.services.slice(0, 4).map((service) => (
            <span 
              key={service}
              className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full"
            >
              {SERVICE_LABELS[service] || service}
            </span>
          ))}
          {location.services.length > 4 && (
            <span className="text-xs text-muted-foreground px-2 py-0.5">
              +{location.services.length - 4} more
            </span>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Button size="sm" asChild className="flex-1">
            <Link to="/book">Book a Space</Link>
          </Button>
          {whatsappLink && (
            <Button size="sm" variant="outline" asChild className="flex-1">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4 mr-1.5" />
                WhatsApp
              </a>
            </Button>
          )}
          <BookTourButton locationId={location.id} variant="outline" className="flex-1 h-9 text-sm" />
        </div>
      </div>
    </div>
  );
};

const LocationsSection: React.FC = () => {
  const locations = getActiveLocations();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {locations.map((location) => (
        <LocationCard key={location.id} location={location} />
      ))}
    </div>
  );
};

export default LocationsSection;