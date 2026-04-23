
import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { GraduationCap, Users, Monitor, Mic, Projector, Coffee, ArrowRight, MapPin, Timer, CalendarCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { NetworkAwareImage } from "@/components/performance/NetworkAwareImage";
import trainingRoomHero from "@/assets/training-room-hero.jpg";
import { CheckCircle } from 'lucide-react';
import AvailabilityModal from '@/components/booking/AvailabilityModal';

const MeetingTrainingRoomsServicePage = () => {
  // SSOT: workspace_resources table, service_category='training-room'
  const trainingRooms = [
    {
      title: "The Startup Room",
      resourceId: "f63adfb6-38b1-4b31-80f2-4651e9c756ee",
      locationId: "alaka-estate",
      serviceCategory: "meeting-room" as const,
      capacity: "5–30 people",
      description: "Versatile space for workshops, team training, and interactive sessions with flexible seating layouts.",
      features: ["WiFi", "Air Conditioning", "Projector Ready", "Whiteboard", "Flexible Seating"],
      price: "₦30,000/hour",
      hourlyRate: 30000,
      location: "Alaka Estate"
    },
    {
      title: "The Knowledge Room",
      resourceId: "92feb3cc-9f91-4014-ab01-f108cfec1ef7",
      locationId: "alaka-estate",
      serviceCategory: "training-room" as const,
      capacity: "10–80 people",
      description: "Large-capacity room with advanced AV for corporate training, seminars, and large workshops.",
      features: ["Projector & Pull-down Screen", "Full AV Setup", "Flexible Seating", "Air Conditioning"],
      price: "₦40,000/hour",
      hourlyRate: 40000,
      location: "Alaka Estate"
    }
  ];

  const [availabilityRoom, setAvailabilityRoom] = useState<typeof trainingRooms[0] | null>(null);

  const features = [
    { name: "AV Equipment", icon: <Monitor className="h-5 w-5" /> },
    { name: "Sound System", icon: <Mic className="h-5 w-5" /> },
    { name: "Projectors", icon: <Projector className="h-5 w-5" /> },
    { name: "Catering Options", icon: <Coffee className="h-5 w-5" /> }
  ];

  return (
    <>
      <Helmet>
        <title>Training Rooms — Live Availability | WorkCentral</title>
        <meta name="description" content="Book training rooms at Alaka Estate for 5–80 people from ₦30,000/hour. Hourly to full-day sessions with live availability and professional AV equipment." />
        <meta name="keywords" content="training rooms Nigeria, workshop space Lagos, seminar venue, corporate training facility" />
        <link rel="canonical" href="https://workcentral.io/services/meeting-training-rooms" />
        <meta property="og:title" content="Training Rooms — Live Availability | WorkCentral" />
        <meta property="og:description" content="Book training rooms for 5–80 people from ₦30,000/hour with live availability." />
        <meta property="og:url" content="https://workcentral.io/services/meeting-training-rooms" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-b from-primary/10 to-background pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-20 md:pb-24 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <NetworkAwareImage
              src={trainingRoomHero}
              alt="Professional training room with modern learning facilities"
              className="w-full h-full object-cover opacity-20"
              priority={true}
              width={1920}
              height={1080}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background/80 to-background/95" />
          </div>
          
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="text-center max-w-5xl mx-auto animate-fade-in">
              <Badge className="mb-4" variant="secondary">Live Availability</Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight animate-fade-in" style={{ animationDelay: "200ms" }}>
                Training Rooms
                <span className="block text-primary mt-2 animate-fade-in" style={{ animationDelay: "400ms" }}>Book by the Hour or Full Day</span>
              </h1>
              
              <p className="text-lg sm:text-xl md:text-2xl mb-4 max-w-4xl mx-auto text-muted-foreground px-4 animate-fade-in" style={{ animationDelay: "600ms" }}>
                Training-ready rooms for workshops, seminars, and corporate sessions. Select your room, date, and duration — see availability instantly.
              </p>

              {/* Trust signals */}
              <div className="flex flex-wrap justify-center gap-3 mb-8 text-sm animate-fade-in" style={{ animationDelay: "800ms" }}>
                <div className="flex items-center gap-2 bg-card/80 rounded-full px-4 py-2 border">
                  <MapPin className="h-4 w-4 text-primary" />
                   <span>Alaka Estate</span>
                 </div>
                 <div className="flex items-center gap-2 bg-card/80 rounded-full px-4 py-2 border">
                   <Users className="h-4 w-4 text-primary" />
                   <span>5–80 people</span>
                </div>
                <div className="flex items-center gap-2 bg-card/80 rounded-full px-4 py-2 border">
                  <Timer className="h-4 w-4 text-primary" />
                  <span>Hourly to full-day</span>
                </div>
                <div className="flex items-center gap-2 bg-card/80 rounded-full px-4 py-2 border">
                  <CalendarCheck className="h-4 w-4 text-primary" />
                  <span>Instant booking</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4 mb-8 animate-fade-in" style={{ animationDelay: "1000ms" }}>
                <Button size="lg" asChild className="w-full sm:w-auto text-lg hover-scale">
                  <Link to="/book?service=training-room&source=services-training-rooms">
                    View Available Training Rooms <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg hover-scale" asChild>
                  <a href="https://wa.me/2349162157000?text=Hi%2C%20I%20need%20help%20planning%20a%20training%20session." target="_blank" rel="noopener noreferrer">
                    Plan a Multi-Day Training?
                  </a>
                </Button>
              </div>

              <p className="text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: "1200ms" }}>
                Pricing varies by room. From ₦30,000/hour. Half-day and full-day sessions supported.
              </p>
            </div>
          </div>
        </section>

        {/* Training Room Inventory */}
        <section className="py-20 animate-fade-in">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16 animate-fade-in">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Training-Ready Rooms</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Continuous bookings from 1 hour to full-day sessions, with availability calculated in real time.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {trainingRooms.map((room, index) => (
                <Card key={index} className="hover:shadow-lg transition-all duration-300 hover-scale animate-fade-in" style={{ animationDelay: `${(index + 1) * 200}ms` }}>
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <GraduationCap className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{room.title}</CardTitle>
                        <span className="text-sm text-muted-foreground">{room.capacity}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{room.location}</span>
                    </div>
                    <CardDescription className="text-base mt-2">
                      {room.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {room.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mb-4">
                      <span className="text-lg font-semibold text-primary">{room.price}</span>
                    </div>
                    <Button className="w-full hover-scale" onClick={() => setAvailabilityRoom(room)}>Check Availability</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-muted/30 animate-fade-in">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-3xl font-bold mb-4">Included in Every Room</h2>
              <p className="text-lg text-muted-foreground">Professional equipment for effective training sessions</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {features.map((feature, index) => (
                <div key={index} className="text-center animate-fade-in hover-scale" style={{ animationDelay: `${(index + 1) * 150}ms` }}>
                  <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4 shadow-md text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold">{feature.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground animate-fade-in">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4 animate-fade-in" style={{ animationDelay: "200ms" }}>Ready to Book?</h2>
            <p className="text-xl mb-8 opacity-90 animate-fade-in" style={{ animationDelay: "400ms" }}>
              2 training rooms at Alaka Estate. From ₦30,000/hour for 5–80 people.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: "600ms" }}>
              <Button size="lg" variant="secondary" className="hover-scale" asChild>
                <Link to="/book?service=training-room&source=services-training-rooms">View Available Rooms <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary hover-scale" asChild>
                <a href="https://wa.me/2349162157000?text=Hi%2C%20I%20need%20a%20custom%20quote%20for%20training%20rooms." target="_blank" rel="noopener noreferrer">
                  Get Custom Quote
                </a>
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Availability Modal */}
      {availabilityRoom && (
        <AvailabilityModal
          open={!!availabilityRoom}
          onOpenChange={(open) => !open && setAvailabilityRoom(null)}
          resourceId={availabilityRoom.resourceId}
          resourceName={availabilityRoom.title}
          locationId={availabilityRoom.locationId}
          serviceCategory={availabilityRoom.serviceCategory}
          hourlyRate={availabilityRoom.hourlyRate}
          source="services-training-rooms"
        />
      )}
    </>
  );
};

export default MeetingTrainingRoomsServicePage;
