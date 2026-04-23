
import React from "react";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import LocationsSection from "./components/contact/LocationsSection";
import BookTourButton from "./components/contact/BookTourButton";

const LocationsPage = () => {
  return (
    <>
      <Helmet>
        <title>Our Locations | Workcentral</title>
        <meta 
          name="description" 
          content="Visit one of our Workcentral locations across Nigeria. Each location offers premium workspace solutions and business services." 
        />
      </Helmet>
      
      <div className="min-h-screen pt-16">
        <section className="relative py-20 bg-primary/5">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
              Our Locations
            </h1>
            <p className="text-xl text-center max-w-3xl mx-auto text-muted-foreground mb-12">
              Visit one of our premium workspace locations across Nigeria. Each location offers all Workcentral services with dedicated teams to assist you.
            </p>
            
            <div className="max-w-3xl mx-auto mb-8 text-center flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" asChild>
                <Link to="/book">Book a Space</Link>
              </Button>
              <BookTourButton />
            </div>
            
            <LocationsSection />
          </div>
        </section>
      </div>
    </>
  );
};

export default LocationsPage;
