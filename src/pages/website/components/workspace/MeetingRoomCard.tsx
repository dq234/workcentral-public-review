
import React, { useState } from 'react';
import { MeetingRoom } from "@/types/workspace";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Check, Wrench } from "lucide-react";
import { formatCurrency } from "@/services/workspaceService";
import { Link } from "react-router-dom";
import RoomGalleryPreview from '@/components/workspace/RoomGalleryPreview';
import RoomGalleryViewer from '@/components/workspace/RoomGalleryViewer';
import { getLocationById } from '@/data/locations';

interface MeetingRoomCardProps {
  room: MeetingRoom;
  showDetailsLink?: boolean;
}

const MeetingRoomCard = ({ room, showDetailsLink = true }: MeetingRoomCardProps) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  
  // Get location status from locations data
  const location = getLocationById(room.location_id);
  const isLocationUnderMaintenance = location?.status === 'maintenance';

  return (
    <>
      <Card className="overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
        <div className="relative">
          <RoomGalleryPreview
            images={room.images || []}
            roomName={room.room_name}
            onViewGallery={() => setIsGalleryOpen(true)}
            className="h-48"
            gallery={room.gallery}
          />
          {isLocationUnderMaintenance && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="text-sm">
                <Wrench className="h-4 w-4 mr-1" />
                Under Maintenance
              </Badge>
            </div>
          )}
        </div>
        
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">{room.room_name}</CardTitle>
              <Badge className="mr-2 mt-1">
                {room.room_type === 'meeting' ? 'Meeting Room' : 'Training Room'}
              </Badge>
            </div>
            <Badge variant={isLocationUnderMaintenance ? 'destructive' : room.status === 'available' ? 'default' : 'secondary'}>
              {isLocationUnderMaintenance ? 'Maintenance' : room.status === 'available' ? 'Available' : 'Maintenance'}
            </Badge>
          </div>
          <CardDescription className="flex items-center gap-1 mt-2">
            <MapPin className="h-4 w-4" />
            <span>{room.location_name}</span>
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pb-4 flex-grow">
          <div className="space-y-4">
            {room.description && <p className="text-muted-foreground text-sm">{room.description}</p>}
            
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>Capacity: {room.capacity} people</span>
            </div>
            
            <div className="space-y-2">
              <p className="font-medium text-sm">Amenities</p>
              <div className="grid grid-cols-1 gap-1">
                {room.amenities.slice(0, 4).map((amenity, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{amenity}</span>
                  </div>
                ))}
                {room.amenities.length > 4 && (
                  <span className="text-sm text-muted-foreground">+ {room.amenities.length - 4} more</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="flex flex-col space-y-3 pt-0 border-t p-4">
          <div className="w-full">
            <p className="text-xs text-muted-foreground">Per Hour</p>
            <p className="text-xl font-bold">{formatCurrency(room.hourly_rate)}</p>
          </div>
          
          {showDetailsLink && (
            <Button 
              asChild={!isLocationUnderMaintenance} 
              className="w-full" 
              disabled={isLocationUnderMaintenance}
            >
              {isLocationUnderMaintenance ? (
                <span>Under Maintenance</span>
              ) : (
                <Link to={`/office-solutions/rooms/${room.id}`}>
                  Book This Room
                </Link>
              )}
            </Button>
          )}
        </CardFooter>
      </Card>

      <RoomGalleryViewer
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        room={room}
      />
    </>
  );
};

export default MeetingRoomCard;
