import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MeetingRoom } from '@/types/workspace';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileMeetingRoomCard } from './MobileMeetingRoomCard';
import RoomGalleryPreview from '@/components/workspace/RoomGalleryPreview';
import RoomGalleryViewer from '@/components/workspace/RoomGalleryViewer';

interface MeetingRoomTabContentProps {
  rooms: MeetingRoom[];
}

const MeetingRoomTabContent: React.FC<MeetingRoomTabContentProps> = ({ rooms }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [galleryRoom, setGalleryRoom] = useState<MeetingRoom | null>(null);

  const handleBookingClick = (roomId: string) => {
    console.log("Booking room with ID:", roomId);
    if (user) {
      navigate(`/book/${roomId}`);
    } else {
      toast.info("Please sign in to book a room");
      navigate('/auth', { state: { from: `/book/${roomId}` } });
    }
  };

  if (!rooms || rooms.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-medium mb-2">No Meeting Rooms Available</h3>
        <p className="text-muted-foreground">
          No meeting rooms are currently available at this location.
        </p>
      </div>
    );
  }

  if (isMobile) {
    return (
      <>
        <div className="px-4">
          {rooms.map((room) => (
            <MobileMeetingRoomCard
              key={room.id}
              room={room}
              onBookingClick={handleBookingClick}
              onViewGallery={() => setGalleryRoom(room)}
            />
          ))}
        </div>
        {galleryRoom && (
          <RoomGalleryViewer
            isOpen={!!galleryRoom}
            onClose={() => setGalleryRoom(null)}
            room={galleryRoom}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room.id} className="bg-card rounded-lg overflow-hidden shadow-md flex flex-col">
            <RoomGalleryPreview
              images={room.images || []}
              roomName={room.room_name}
              onViewGallery={() => setGalleryRoom(room)}
              className="h-48"
              gallery={room.gallery}
            />
            
            <div className="p-4 flex-grow">
              <h3 className="font-semibold text-lg mb-2">{room.room_name}</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{room.location_name}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="w-4 h-4 mr-2" />
                  <span>Capacity: {room.capacity} persons</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>₦{room.hourly_rate?.toLocaleString()} per hour</span>
                </div>
              </div>
              
              <div className="mt-auto">
                <div className="text-sm mb-4">
                  <span className="font-medium">Features:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {room.features?.slice(0, 3).map((feature, index) => (
                      <span key={index} className="bg-muted text-xs px-2 py-1 rounded">
                        {feature}
                      </span>
                    ))}
                    {room.features && room.features.length > 3 && (
                      <span className="bg-muted text-xs px-2 py-1 rounded">
                        +{room.features.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                
                <Button 
                  variant="default" 
                  className="w-full"
                  onClick={() => handleBookingClick(room.id)}
                  disabled={room.status !== 'available'}
                >
                  {room.status === 'available' ? 'Book This Room' : 'Currently Unavailable'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {galleryRoom && (
        <RoomGalleryViewer
          isOpen={!!galleryRoom}
          onClose={() => setGalleryRoom(null)}
          room={galleryRoom}
        />
      )}
    </>
  );
};

export default MeetingRoomTabContent;
