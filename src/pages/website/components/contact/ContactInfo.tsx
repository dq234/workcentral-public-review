
import React from 'react';
import { Card } from "@/components/ui/card";
import { Mail, MapPin, Phone, Clock, MessageCircle } from 'lucide-react';

const ContactInfo: React.FC = () => {
  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4">Contact Information</h3>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <Mail className="h-5 w-5 text-primary mt-1" />
          <div>
            <p className="font-medium">Email</p>
            <a href="mailto:bookings@workcentral.ng" className="text-muted-foreground hover:text-primary">
              bookings@workcentral.ng
            </a>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <Phone className="h-5 w-5 text-primary mt-1" />
          <div>
            <p className="font-medium">Phone</p>
            <a href="tel:+2347043303377" className="text-muted-foreground hover:text-primary block">
              +234 704 330 3377
            </a>
            <a href="tel:+2342018880236" className="text-muted-foreground hover:text-primary">
              +234 201 888 0236
            </a>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <MessageCircle className="h-5 w-5 text-primary mt-1" />
          <div>
            <p className="font-medium">WhatsApp</p>
            <div className="text-muted-foreground space-y-1">
              <a href="https://wa.me/2347043303377" className="hover:text-primary block">
                +234 704 330 3377
              </a>
              <a href="https://wa.me/2349162157000" className="hover:text-primary block">
                +234 916 215 7000
              </a>
              <a href="https://wa.me/447404226790" className="hover:text-primary block">
                +44 740 422 6790
              </a>
            </div>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-primary mt-1" />
          <div>
            <p className="font-medium">Office</p>
            <address className="text-muted-foreground not-italic">
              Workcentral Headquarters<br />
              5 Alhaji Tokan St,<br />
              Alaka Estate, Surulere<br />
              Lagos, Nigeria
            </address>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-primary mt-1" />
          <div>
            <p className="font-medium">Business Hours</p>
            <p className="text-muted-foreground">
              Monday - Friday: 9am - 5pm<br />
              Saturday: 10am - 2pm<br />
              Sunday: Closed
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ContactInfo;
