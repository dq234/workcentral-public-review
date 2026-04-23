
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const ContactSection = () => {
  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-12 text-center">Get In Touch</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <MapPin className="h-5 w-5 text-primary mr-3" />
                <h3 className="text-xl font-semibold">Visit Us</h3>
              </div>
              <p className="text-muted-foreground mb-2">
                #5, Alhaji Tokan St, Alaka Estate
              </p>
              <p className="text-muted-foreground mb-2">
                #8, Ayinde Giwa St, Off Ogunlana Drive
              </p>
              <p className="text-muted-foreground mb-2">
                #9B, Tinubu St, Ilupeju
              </p>
              <p className="text-muted-foreground">
                Lagos, Nigeria
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <Mail className="h-5 w-5 text-primary mr-3" />
                <h3 className="text-xl font-semibold">Email Us</h3>
              </div>
              <p className="text-muted-foreground mb-2">
                <a href="mailto:info@workcentral.ng" className="hover:text-primary transition-colors">
                  info@workcentral.ng
                </a>
              </p>
              <p className="text-muted-foreground">
                <a href="mailto:Bookings@workcentral.ng" className="hover:text-primary transition-colors">
                  Bookings@workcentral.ng
                </a>
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <Phone className="h-5 w-5 text-primary mr-3" />
                <h3 className="text-xl font-semibold">Call Us</h3>
              </div>
              <p className="text-muted-foreground mb-2">
                <a href="tel:+2347043303377" className="hover:text-primary transition-colors">
                  +234 704 330 3377
                </a>
              </p>
              <p className="text-muted-foreground mb-2">
                <a href="tel:+2342018880236" className="hover:text-primary transition-colors">
                  +234 201 888 0236
                </a>
              </p>
              <p className="text-muted-foreground">
                <a href="tel:+2349162157000" className="hover:text-primary transition-colors">
                  +234 916 215 7000
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
        
        <div className="mt-12 text-center">
          <Button size="lg" asChild>
            <Link to="/contact">
              Contact Us
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
