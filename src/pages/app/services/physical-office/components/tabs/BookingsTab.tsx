
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

// Import components
import RoomBookingsList from './bookings/RoomBookingsList';
import CoworkingBookingsList from './bookings/CoworkingBookingsList';

const BookingsTab: React.FC = () => {
  const [bookingType, setBookingType] = useState<'room' | 'coworking'>('room');
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Your Bookings</h2>
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/office-solutions/rooms">
              <Plus className="h-4 w-4 mr-2" />
              Book Meeting Room
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/workspace-booking">
              <Plus className="h-4 w-4 mr-2" />
              Book Coworking Space
            </Link>
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="room" onValueChange={(value) => setBookingType(value as 'room' | 'coworking')}>
        <TabsList className="mb-4">
          <TabsTrigger value="room">Meeting & Training Rooms</TabsTrigger>
          <TabsTrigger value="coworking">Coworking Space</TabsTrigger>
        </TabsList>
        
        <TabsContent value="room">
          <RoomBookingsList />
        </TabsContent>
        
        <TabsContent value="coworking">
          <CoworkingBookingsList />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BookingsTab;
