
import React, { useState, useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin } from "lucide-react";
import { locationHubs } from "@/data/locations";
import { MeetingRoom } from "@/types/workspace";
import { MeetingRoomService } from "@/services/workspace/meeting-room/meetingRoomService";
import MeetingRoomTabContent from "./components/MeetingRoomTabContent";
import TrainingRoomTabContent from "./components/TrainingRoomTabContent";

const OfficeSolutionsPage = () => {
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);
  const [trainingRooms, setTrainingRooms] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        setLoading(true);
        
        // Load meeting rooms
        const meetingRoomsData = await MeetingRoomService.getMeetingRooms(
          'meeting', 
          selectedLocation === 'all' ? undefined : selectedLocation
        );
        setMeetingRooms(meetingRoomsData);

        // Load training rooms
        const trainingRoomsData = await MeetingRoomService.getMeetingRooms(
          'training', 
          selectedLocation === 'all' ? undefined : selectedLocation
        );
        setTrainingRooms(trainingRoomsData);

        console.log(`Loaded ${meetingRoomsData.length} meeting rooms and ${trainingRoomsData.length} training rooms`);
      } catch (error) {
        console.error('Error loading rooms:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRooms();
  }, [selectedLocation]);

  // Get available locations that have rooms
  const availableLocations = locationHubs.filter(location => 
    location.status === 'available' || location.status === 'coming-soon'
  );

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <Helmet>
        <title>Office Solutions - Meeting & Training Rooms | WorkCentral</title>
        <meta 
          name="description" 
          content="Book premium meeting rooms and training facilities across Lagos. Modern spaces with professional amenities for successful business meetings and training sessions." 
        />
        <meta 
          name="keywords" 
          content="meeting rooms Lagos, training rooms, conference facilities, office solutions, business meetings, corporate training" 
        />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Office Solutions
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Professional meeting and training rooms equipped with modern amenities 
            to support your business success across Lagos.
          </p>
        </div>

        {/* Location Filter */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <MapPin className="h-5 w-5 text-gray-500" />
              <div className="flex-1">
                <label htmlFor="location-select" className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Location
                </label>
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue placeholder="Select a location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {availableLocations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Room Tabs */}
        <Tabs defaultValue="meeting" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="meeting" className="text-lg py-3">
              Meeting Rooms ({meetingRooms.length})
            </TabsTrigger>
            <TabsTrigger value="training" className="text-lg py-3">
              Training Rooms ({trainingRooms.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="meeting">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <MeetingRoomTabContent rooms={meetingRooms} />
            )}
          </TabsContent>

          <TabsContent value="training">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <TrainingRoomTabContent rooms={trainingRooms} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default OfficeSolutionsPage;
